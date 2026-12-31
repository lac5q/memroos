/**
 * Concept coverage arithmetic and grounding expansion rules.
 *
 * Pure functions over plain data. Resolving which concepts a caller may see
 * is the storage layer's job and happens before these run: nothing here
 * grants access, and a concept the caller may not see must never be passed in.
 */
import { conceptNameKey, type ConceptStatus } from "./concept-card.js";

// ------------------------------------------------------------------ coverage

/** Statuses whose latest version counts as having a card. */
export const COVERING_CONCEPT_STATUSES: readonly ConceptStatus[] = ["draft", "certified", "needs_review"];

/** part / whole to four decimal places; 0 when there is nothing to divide. */
export function coverageShare(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.round((part / whole) * 10000) / 10000;
}

export interface QuestionConceptCoverage {
  total: number;
  withCard: number;
  certified: number;
  shareWithCard: number;
  shareCertified: number;
  missing: string[];
}

/** How many of the concept ids a question set uses have a card, and a certified one. */
export function questionConceptCoverage(questionConcepts: readonly string[],
  covering: ReadonlySet<string>, certified: ReadonlySet<string>): QuestionConceptCoverage {
  const ids = [...new Set(questionConcepts.map((id) => id.trim()).filter(Boolean))].sort();
  const withCard = ids.filter((id) => covering.has(id));
  const certifiedIds = ids.filter((id) => certified.has(id));
  return {
    total: ids.length, withCard: withCard.length, certified: certifiedIds.length,
    shareWithCard: coverageShare(withCard.length, ids.length), shareCertified: coverageShare(certifiedIds.length, ids.length),
    missing: ids.filter((id) => !covering.has(id)),
  };
}

/** Whole days from the oldest parseable timestamp to `now`; null when there is none. */
export function oldestAgeDays(timestamps: readonly string[], now: Date): number | null {
  const oldest = timestamps.reduce<number | null>((min, value) => {
    const created = Date.parse(value);
    return Number.isNaN(created) ? min : min === null ? created : Math.min(min, created);
  }, null);
  return oldest === null ? null : Math.max(0, Math.floor((now.getTime() - oldest) / 86_400_000));
}

// ----------------------------------------------------------------- expansion

export const MAX_EXPANSION_TERMS = 6;
export const MAX_EXPANSION_SEARCHES = 2;
export const MAX_EXPANSION_ROWS = 25;

/** True when the folded question contains the name as whole words. */
export function questionContainsName(questionKey: string, name: string): boolean {
  const key = conceptNameKey(name);
  return key.length > 0 && ` ${questionKey} `.includes(` ${key} `);
}

/**
 * Other names to search for: every name of each resolved concept that the
 * question does not already contain, de-duplicated by name key, in order, at
 * most MAX_EXPANSION_TERMS.
 */
export function expansionTermsFor(question: string, namesPerConcept: readonly (readonly string[])[]): string[] {
  const questionKey = conceptNameKey(question);
  const terms: string[] = [];
  const seen = new Set<string>();
  for (const names of namesPerConcept) {
    for (const name of names) {
      const key = conceptNameKey(name);
      if (!key || seen.has(key) || questionContainsName(questionKey, name)) continue;
      seen.add(key);
      terms.push(name);
    }
  }
  return terms.slice(0, MAX_EXPANSION_TERMS);
}

/**
 * Run a search once as asked, then once more for each expansion term, and merge
 * by candidate id (the first copy wins). Each term goes through the arm's own
 * query handling, so punctuation in a name cannot break a keyword query. With
 * no terms this is exactly `search(context)`.
 */
export function searchWithExpansion<C extends { request: { query: string } }, R extends { id: string }>(
  search: (context: C) => Promise<R[]>,
  context: C,
  expansionTerms: readonly string[],
): Promise<R[]> {
  if (expansionTerms.length === 0) return search(context);
  return (async () => {
    const merged = await search(context);
    const seen = new Set(merged.map((candidate) => candidate.id));
    const out = [...merged];
    // Bounded: at most MAX_EXPANSION_SEARCHES extra keyword searches and
    // MAX_EXPANSION_ROWS rows taken from each, so grounding cannot multiply the
    // per-candidate policy and truth checks downstream.
    for (const term of expansionTerms.slice(0, MAX_EXPANSION_SEARCHES)) {
      let extra: R[] = [];
      try { extra = await search({ ...context, request: { ...context.request, query: term } }); }
      catch (error) {
        // The original search already succeeded; an expansion failure must not undo it.
        if (error instanceof Error && error.name.includes("Deadline")) throw error;
        continue;
      }
      for (const candidate of extra.slice(0, MAX_EXPANSION_ROWS)) {
        if (seen.has(candidate.id)) continue;
        seen.add(candidate.id);
        out.push(candidate);
      }
    }
    return out;
  })();
}

// --------------------------------------------------------------- definitions

export type DefinitionIntent = "definition" | "location" | "calculation";

const ARTICLE = /^(?:the|our|my|a|an)\s+/i;

/** Conservative patterns only. Returns the term a question asks about, or null. */
export function parseDefinitionQuestion(question: string): { term: string; intent: DefinitionIntent } | null {
  const q = question.normalize("NFKC").trim().replace(/[?.!\s]+$/g, "").replace(/\s+/g, " ");
  const clean = (value: string) => value.replace(ARTICLE, "").replace(/^["'`]+|["'`]+$/g, "").trim();
  const patterns: Array<[RegExp, DefinitionIntent]> = [
    [/^what(?:'s|s| is| are)\s+(.+)$/i, "definition"],
    [/^what does\s+(.+?)\s+(?:mean|stand for)$/i, "definition"],
    [/^what do we mean by\s+(.+)$/i, "definition"],
    [/^(?:define|definition of)\s+(.+)$/i, "definition"],
    [/^where does\s+(.+?)\s+(?:live|reside)$/i, "location"],
    [/^where (?:is|are)\s+(.+?)\s+(?:stored|kept|found)$/i, "location"],
    [/^where (?:is|are)\s+(.+)$/i, "location"],
    [/^how (?:is|are)\s+(.+?)\s+(?:calculated|computed|measured|derived)$/i, "calculation"],
  ];
  for (const [pattern, intent] of patterns) {
    const match = pattern.exec(q);
    if (!match) continue;
    const term = clean(match[1]);
    if (term) return { term, intent };
  }
  return null;
}
