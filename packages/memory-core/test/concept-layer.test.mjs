import assert from "node:assert/strict";
import { test } from "node:test";

import {
  CONCEPT_STATUSES, conceptCardHash, conceptNameKey, conceptSlug, nameInUse, validateConceptCard,
} from "@memroos/memory-core/concept-card";
import {
  activeQuestions, cutNextVersion, hashQuestions, sharedQuestionIds, splitFor, summarizeQuestionSet, validateQuestionSet,
} from "@memroos/memory-core/concept-question-set";
import {
  MAX_EXPANSION_ROWS, MAX_EXPANSION_SEARCHES, MAX_EXPANSION_TERMS, coverageShare, expansionTermsFor, oldestAgeDays,
  parseDefinitionQuestion, questionConceptCoverage, searchWithExpansion,
} from "@memroos/memory-core/concept-rules";
import * as root from "@memroos/memory-core";

// Synthetic fixtures only: no company content belongs in the open core.
const card = {
  name: "Widget Score",
  definition: "A made-up measure used only in these tests.",
  owner: "test-owner",
  type: "metric",
  names: [{ name: "WS", kind: "alias" }, { name: "Old Widget Index", kind: "former", validUntil: "2025-01-01" }],
  evidence: [{ recordType: "message", recordId: "m-2" }, { recordType: "message", recordId: "m-1" }],
};

test("card validation normalises, orders and refuses what it must", () => {
  const result = validateConceptCard(card);
  assert.equal(result.ok, true);
  assert.equal(result.card.id, "widget-score");
  assert.deepEqual(result.card.names.map((n) => n.kind), ["canonical", "alias", "former"]);
  assert.deepEqual(result.card.evidence.map((e) => e.recordId), ["m-1", "m-2"]);
  const reordered = validateConceptCard({ ...card, evidence: [...card.evidence].reverse() });
  assert.equal(conceptCardHash(reordered.card), conceptCardHash(result.card));
  assert.match(conceptCardHash(result.card), /^sha256:[0-9a-f]{64}$/);

  const refused = validateConceptCard({ name: "X", definition: "d" });
  assert.equal(refused.ok, false);
  assert.ok(refused.problems.includes("owner is required"));
  assert.ok(refused.problems.includes("at least one evidence record is required"));
  assert.equal(validateConceptCard({ ...card, id: "coverage" }).ok, false, "reserved ids are refused");
  assert.equal(validateConceptCard({ ...card, names: [{ name: "Gone", kind: "former" }] }).ok, false, "a former name needs validUntil");
  assert.deepEqual([...CONCEPT_STATUSES], ["draft", "certified", "needs_review", "deprecated", "rejected", "superseded"]);
});

test("name keys, slugs and name validity", () => {
  assert.equal(conceptNameKey("  The “Widget”  Score! "), "the widget score");
  assert.equal(conceptSlug("42 Things"), "c-42-things");
  assert.equal(nameInUse({ name: "Old", kind: "former", validUntil: "2025-01-01" }, "2025-06-01"), false);
  assert.equal(nameInUse({ name: "New", kind: "alias", validFrom: "2025-01-01" }, "2025-06-01T00:00:00Z"), true);
});

function questionSet(questions) {
  return { version: 1, source: "seed", created_at: "2026-01-01T00:00:00.000Z", parent_version: null,
    content_hash: hashQuestions(questions), questions };
}
const q = (id, kind = "definition") => ({
  id, kind, question: `Synthetic question ${id}?`,
  expected_answer: kind === "never_stored" ? null : "synthetic", expected_markers: kind === "never_stored" ? [] : ["synthetic"],
  concepts: [], split: splitFor(id), added_reason: "test",
});

test("question sets validate hash, split and ids, and cut add-only", () => {
  const set = validateQuestionSet(questionSet([q("q-a"), q("q-b", "never_stored")]));
  assert.equal(summarizeQuestionSet(set).totalActive, 2);
  assert.throws(() => validateQuestionSet({ ...set, content_hash: `sha256:${"0".repeat(64)}` }), /hash mismatch/);
  assert.throws(() => validateQuestionSet(questionSet([q("q-a"), q("q-a")])), /duplicate/);
  assert.throws(() => validateQuestionSet(questionSet([{ ...q("q-a"), split: splitFor("q-a") === "test" ? "development" : "test" }])), /fixed rule/);
  const { split: _split, ...fresh } = q("q-c");
  const next = cutNextVersion(set, [fresh], { reason: "more", now: new Date("2026-02-01T00:00:00Z"), retire: { "q-b": "stale" } });
  assert.equal(next.version, 2);
  assert.equal(next.parent_version, 1);
  assert.equal(validateQuestionSet(next).questions.length, 3, "retired questions stay in the file");
  assert.deepEqual(activeQuestions(next).map((x) => x.id), ["q-a", "q-c"]);
  assert.deepEqual(sharedQuestionIds(set, next), ["q-a"]);
  assert.throws(() => cutNextVersion(set, [fresh], { reason: " ", now: new Date() }), /needs a reason/);
});

test("coverage arithmetic", () => {
  assert.equal(coverageShare(1, 3), 0.3333);
  assert.equal(coverageShare(1, 0), 0);
  assert.deepEqual(questionConceptCoverage([" b ", "a", "a", ""], new Set(["a"]), new Set()), {
    total: 2, withCard: 1, certified: 0, shareWithCard: 0.5, shareCertified: 0, missing: ["b"],
  });
  assert.equal(oldestAgeDays(["2026-01-01T00:00:00Z", "not a date", "2026-01-05T00:00:00Z"], new Date("2026-01-11T00:00:00Z")), 10);
  assert.equal(oldestAgeDays([], new Date()), null);
});

test("expansion terms skip names the question already has and stay bounded", () => {
  assert.deepEqual(expansionTermsFor("How is the Widget Score trending?", [["Widget Score", "WS", "ws", "Old Widget Index"]]),
    ["WS", "Old Widget Index"]);
  const many = Array.from({ length: 10 }, (_, i) => `Name ${i}`);
  assert.equal(expansionTermsFor("q", [many]).length, MAX_EXPANSION_TERMS);
});

test("searchWithExpansion merges by id, bounds extra searches and survives failures", async () => {
  const calls = [];
  const search = async (context) => {
    calls.push(context.request.query);
    if (context.request.query === "boom") throw new Error("expansion failed");
    return Array.from({ length: 30 }, (_, i) => ({ id: `${context.request.query}-${i}` })).concat([{ id: "shared" }]);
  };
  const out = await searchWithExpansion(search, { request: { query: "base" } }, ["boom", "extra", "never"]);
  assert.deepEqual(calls, ["base", "boom", "extra"].slice(0, 1 + MAX_EXPANSION_SEARCHES));
  // "boom" fails and adds nothing; "extra" adds at most MAX_EXPANSION_ROWS; "never" is past the bound.
  assert.equal(out.length, 31 + MAX_EXPANSION_ROWS);
  assert.equal(out.filter((row) => row.id === "shared").length, 1, "merged by id, first copy wins");
  assert.equal(out.some((row) => row.id.startsWith("never-")), false);
  const deadline = Object.assign(new Error("late"), { name: "RecallDeadlineError" });
  await assert.rejects(searchWithExpansion(async (c) => { if (c.request.query !== "base") throw deadline; return []; },
    { request: { query: "base" } }, ["x"]), /late/);
});

test("definition questions", () => {
  assert.deepEqual(parseDefinitionQuestion("What is the Widget Score?"), { term: "Widget Score", intent: "definition" });
  assert.deepEqual(parseDefinitionQuestion("where does WS live"), { term: "WS", intent: "location" });
  assert.deepEqual(parseDefinitionQuestion("How is WS calculated?"), { term: "WS", intent: "calculation" });
  assert.equal(parseDefinitionQuestion("Ship it tomorrow"), null);
});

test("the package root re-exports the concept modules", () => {
  assert.equal(root.validateConceptCard, validateConceptCard);
  assert.equal(root.validateQuestionSet, validateQuestionSet);
  assert.equal(root.expansionTermsFor, expansionTermsFor);
});
