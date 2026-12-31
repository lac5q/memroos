import { createHash } from "node:crypto";
import { z } from "zod";

/**
 * Versioned company question set format.
 * The format only: no questions.
 *
 * A question-set file is frozen once cut.
 * A new version only adds questions or retires old ones (the retired question
 * stays in the file), so scores can be compared across versions on the ids
 * both versions still ask.
 */
export const QUESTION_KINDS = [
  "definition", "other_name", "where_it_lives", "how_calculated", "current_value", "never_stored", "disagreement",
] as const;
export type QuestionKind = (typeof QUESTION_KINDS)[number];

export const QUESTION_SPLITS = ["development", "test"] as const;
export type QuestionSplit = (typeof QUESTION_SPLITS)[number];

export const QUESTION_SOURCES = ["seed", "operator-export", "mixed"] as const;

/** Fixed rule: first byte of sha256(id) even -> development, odd -> test. */
export function splitFor(id: string): QuestionSplit {
  const first = createHash("sha256").update(id).digest()[0];
  return first % 2 === 0 ? "development" : "test";
}

const slug = z.string().regex(/^[a-z0-9][a-z0-9._-]*$/, "id must be a lowercase slug");
const timestamp = z.string().datetime();

export const companyQuestionSchema = z.object({
  id: slug,
  kind: z.enum(QUESTION_KINDS),
  question: z.string().min(1),
  expected_answer: z.string().min(1).nullable(),
  expected_markers: z.array(z.string().min(1)),
  concepts: z.array(z.string().min(1)),
  split: z.enum(QUESTION_SPLITS),
  added_reason: z.string().min(1),
  retired: z.object({ at: timestamp, reason: z.string().min(1) }).strict().optional(),
}).strict().superRefine((q, ctx) => {
  if (q.kind === "never_stored") {
    if (q.expected_answer !== null) ctx.addIssue({ code: "custom", path: ["expected_answer"], message: "never_stored questions must have a null expected_answer" });
    if (q.expected_markers.length > 0) ctx.addIssue({ code: "custom", path: ["expected_markers"], message: "never_stored questions must have no expected_markers" });
  } else if (q.expected_answer === null) {
    ctx.addIssue({ code: "custom", path: ["expected_answer"], message: "only never_stored questions may have a null expected_answer" });
  }
});

export type CompanyQuestion = z.infer<typeof companyQuestionSchema>;

export const questionSetSchema = z.object({
  version: z.number().int().positive(),
  source: z.enum(QUESTION_SOURCES),
  created_at: timestamp,
  parent_version: z.number().int().positive().nullable(),
  content_hash: z.string().regex(/^sha256:[0-9a-f]{64}$/),
  questions: z.array(companyQuestionSchema).min(1),
}).strict();

export type QuestionSet = z.infer<typeof questionSetSchema>;

/** Key-sorted JSON with undefined members dropped; the question-set hash depends on these exact bytes. */
function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    return `{${Object.keys(record).sort().filter((k) => record[k] !== undefined)
      .map((k) => `${JSON.stringify(k)}:${canonicalJson(record[k])}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export function hashQuestions(questions: CompanyQuestion[]): string {
  return `sha256:${createHash("sha256").update(canonicalJson(questions)).digest("hex")}`;
}

/** Throws a clear error when the set is malformed, repeats an id, has a wrong split or a stale hash. */
export function validateQuestionSet(raw: unknown): QuestionSet {
  const parsed = questionSetSchema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(`question set is invalid: ${parsed.error.issues.map((i) => `${i.path.join(".") || "set"}: ${i.message}`).join("; ")}`);
  }
  const set = parsed.data;
  const seen = new Set<string>();
  for (const q of set.questions) {
    if (seen.has(q.id)) throw new Error(`question set is invalid: duplicate question id "${q.id}"`);
    seen.add(q.id);
    const expected = splitFor(q.id);
    if (q.split !== expected) {
      throw new Error(`question set is invalid: question "${q.id}" is in split "${q.split}" but the fixed rule puts it in "${expected}"`);
    }
  }
  if (set.parent_version !== null && set.parent_version >= set.version) {
    throw new Error("question set is invalid: parent_version must be lower than version");
  }
  const actual = hashQuestions(set.questions);
  if (actual !== set.content_hash) {
    throw new Error(`question set content hash mismatch: file says ${set.content_hash}, questions hash to ${actual}`);
  }
  return set;
}

export type NewQuestion = Omit<CompanyQuestion, "split" | "retired">;

export interface CutOptions {
  reason: string;
  now: Date;
  /** Questions to retire: id -> reason. They stay in the file with a `retired` object. */
  retire?: Record<string, string>;
  source?: QuestionSet["source"];
}

/** Add-only cut of the next version. Never drops or edits an existing question. */
export function cutNextVersion(previous: QuestionSet, additions: NewQuestion[], options: CutOptions): QuestionSet {
  if (!options.reason.trim()) throw new Error("cutNextVersion needs a reason");
  const existing = new Map(previous.questions.map((q) => [q.id, q]));
  const retire = options.retire ?? {};
  const at = options.now.toISOString();

  for (const [id, why] of Object.entries(retire)) {
    const q = existing.get(id);
    if (!q) throw new Error(`cannot retire unknown question "${id}"`);
    if (q.retired) throw new Error(`question "${id}" is already retired`);
    if (!why.trim()) throw new Error(`retiring "${id}" needs a reason`);
  }
  const added: CompanyQuestion[] = [];
  for (const add of additions) {
    if (existing.has(add.id) || added.some((a) => a.id === add.id)) {
      throw new Error(`cannot add "${add.id}": a question with that id already exists (questions are never edited)`);
    }
    added.push(companyQuestionSchema.parse({ ...add, split: splitFor(add.id) }));
  }
  const carried = previous.questions.map((q) => (retire[q.id] ? { ...q, retired: { at, reason: retire[q.id] } } : q));
  const questions = [...carried, ...added];
  return {
    version: previous.version + 1,
    source: options.source ?? previous.source,
    created_at: at,
    parent_version: previous.version,
    content_hash: hashQuestions(questions),
    questions,
  };
}

export const activeQuestions = (set: QuestionSet): CompanyQuestion[] => set.questions.filter((q) => !q.retired);

/** Ids asked and not retired in both sets; cross-version scores are compared only on these. */
export function sharedQuestionIds(a: QuestionSet, b: QuestionSet): string[] {
  const inB = new Set(activeQuestions(b).map((q) => q.id));
  return activeQuestions(a).map((q) => q.id).filter((id) => inB.has(id));
}

export interface QuestionSetSummary {
  version: number;
  totalActive: number;
  retired: number;
  byKind: Record<QuestionKind, number>;
  bySplit: Record<QuestionSplit, number>;
}

export function summarizeQuestionSet(set: QuestionSet): QuestionSetSummary {
  const byKind = Object.fromEntries(QUESTION_KINDS.map((k) => [k, 0])) as Record<QuestionKind, number>;
  const bySplit = Object.fromEntries(QUESTION_SPLITS.map((s) => [s, 0])) as Record<QuestionSplit, number>;
  const active = activeQuestions(set);
  for (const q of active) { byKind[q.kind]++; bySplit[q.split]++; }
  return { version: set.version, totalActive: active.length, retired: set.questions.length - active.length, byKind, bySplit };
}
