/**
 * Company concept cards.
 *
 * A concept card is one governed definition of a company term: what it means,
 * what else it is called (and when), where its facts live and who owns it.
 * This module is the card contract, strict validation, name keys and the
 * stable card hash. It has no storage and grants no access: scope and policy
 * gates run as they do without cards.
 *
 * Validation is deterministic: a card with no evidence or no owner is
 * refused, and the same card always hashes to the same value.
 */
import { createHash } from "node:crypto";
import type { MemoryLabelSnapshot } from "./memory-policy.js";

export const CONCEPT_STATUSES = ["draft", "certified", "needs_review", "deprecated", "rejected", "superseded"] as const;
export type ConceptStatus = (typeof CONCEPT_STATUSES)[number];

/** Upper-ontology types a company concept may take, plus `term`. */
export const CONCEPT_TYPES = [
  "term", "metric", "person", "organization", "team", "agent", "skill", "tool", "project",
  "system", "process", "document", "place", "event",
] as const;
export type ConceptType = (typeof CONCEPT_TYPES)[number];

export const CONCEPT_NAME_KINDS = ["canonical", "alias", "former"] as const;
export type ConceptNameKind = (typeof CONCEPT_NAME_KINDS)[number];

export interface ConceptName {
  name: string;
  kind: ConceptNameKind;
  /** ISO date the name came into use; optional. */
  validFrom?: string;
  /** ISO date the name stopped being used; required for `former`. */
  validUntil?: string;
}

export const CONCEPT_EVIDENCE_TYPES = ["message", "knowledge", "fact", "document", "repository", "concept"] as const;
export type ConceptEvidenceType = (typeof CONCEPT_EVIDENCE_TYPES)[number];

export interface ConceptEvidence {
  recordType: ConceptEvidenceType;
  recordId: string;
  /** A short excerpt the definition was drawn from. Removed on erasure. */
  excerpt?: string;
  label?: MemoryLabelSnapshot;
}

export const CONCEPT_LINK_TYPES = ["part_of", "has_part", "depends_on", "replaces", "replaced_by", "related_to", "measured_by", "owned_by"] as const;
export type ConceptLinkType = (typeof CONCEPT_LINK_TYPES)[number];

export interface ConceptLink {
  type: ConceptLinkType;
  /** Target concept id in the same tenant. */
  to: string;
}

export type ConceptProvenanceTag = "EXTRACTED" | "INFERRED" | "AMBIGUOUS";

export interface ConceptCard {
  /** Stable slug id, lower-case: `[a-z][a-z0-9-]*`. */
  id: string;
  name: string;
  type: ConceptType;
  /** One or two sentences. */
  definition: string;
  names: ConceptName[];
  /** Where the facts live: a system, a link or a memory scope. */
  location?: string;
  /** For a measure: how it is calculated. */
  calculation?: string;
  owner: string;
  evidence: ConceptEvidence[];
  provenance: ConceptProvenanceTag;
  validFrom?: string;
  validUntil?: string;
  links: ConceptLink[];
}

export const CONCEPT_ID = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;
/** Ids a host application reserves for fixed route segments; a card may not use them. */
export const RESERVED_CONCEPT_IDS: ReadonlySet<string> = new Set([
  "agent", "answers", "coverage", "draft", "export", "health", "import", "proposals", "reconcile", "seed",
]);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:T[0-9:.]+Z)?$/;
const MAX_DEFINITION = 600;
const MAX_NAMES = 24;
const MAX_EVIDENCE = 50;

/** Fold a name for lookup: NFKC, lower case, punctuation to spaces, single spaces. */
export function conceptNameKey(name: string): string {
  return name.normalize("NFKC").toLocaleLowerCase()
    .replace(/[`'"’‘“”()[\]{}<>,;:!?]/g, " ")
    .replace(/[\s_/]+/g, " ")
    .replace(/^[.\-\s]+|[.\-\s]+$/g, "")
    .trim();
}

export function conceptSlug(name: string): string {
  const slug = conceptNameKey(name).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const safe = /^[a-z]/.test(slug) ? slug : `c-${slug}`;
  return safe.slice(0, 64).replace(/-+$/, "") || "concept";
}

function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, entry]) => `${JSON.stringify(key)}:${stable(entry)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

export function stableJson(value: unknown): string {
  return stable(value);
}

export function conceptCardHash(card: ConceptCard): string {
  return `sha256:${createHash("sha256").update(stable(card), "utf8").digest("hex")}`;
}

function text(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.normalize("NFKC").replace(/\s+/g, " ").trim();
  return cleaned || undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export interface CardValidation {
  ok: boolean;
  card: ConceptCard | null;
  problems: string[];
}

/**
 * Validate and normalise an untrusted card. The canonical name is always in
 * `names` as kind `canonical`; names are de-duplicated by lookup key and kept
 * in a stable order so equal cards hash equally.
 */
export function validateConceptCard(input: unknown): CardValidation {
  const problems: string[] = [];
  if (!isRecord(input)) return { ok: false, card: null, problems: ["card must be an object"] };
  const name = text(input.name);
  if (!name) problems.push("name is required");
  const id = text(input.id) ?? (name ? conceptSlug(name) : undefined);
  if (!id || !CONCEPT_ID.test(id) || id.length > 64) problems.push("id must be a lower-case slug of at most 64 characters");
  else if (RESERVED_CONCEPT_IDS.has(id)) problems.push(`id ${id} is reserved; choose another id`);
  const type = text(input.type) ?? "term";
  if (!(CONCEPT_TYPES as readonly string[]).includes(type)) problems.push(`type must be one of ${CONCEPT_TYPES.join(", ")}`);
  const definition = text(input.definition);
  if (!definition) problems.push("definition is required");
  else if (definition.length > MAX_DEFINITION) problems.push(`definition is longer than ${MAX_DEFINITION} characters`);
  const owner = text(input.owner);
  if (!owner) problems.push("owner is required");
  const provenance = text(input.provenance) ?? "INFERRED";
  if (!["EXTRACTED", "INFERRED", "AMBIGUOUS"].includes(provenance)) problems.push("provenance must be EXTRACTED, INFERRED or AMBIGUOUS");

  const names: ConceptName[] = [];
  const seenNames = new Set<string>();
  const rawNames = Array.isArray(input.names) ? input.names : [];
  if (rawNames.length > MAX_NAMES) problems.push(`at most ${MAX_NAMES} names`);
  const pushName = (entry: ConceptName) => {
    const key = conceptNameKey(entry.name);
    if (!key || seenNames.has(key)) return;
    seenNames.add(key);
    names.push(entry);
  };
  if (name) pushName({ name, kind: "canonical" });
  for (const raw of rawNames.slice(0, MAX_NAMES)) {
    if (!isRecord(raw)) { problems.push("each name must be an object"); continue; }
    const value = text(raw.name);
    const kind = text(raw.kind) ?? "alias";
    if (!value) { problems.push("a name entry has no name"); continue; }
    if (!(CONCEPT_NAME_KINDS as readonly string[]).includes(kind)) { problems.push(`name ${value}: kind must be canonical, alias or former`); continue; }
    if (kind === "canonical" && name && conceptNameKey(value) !== conceptNameKey(name)) {
      problems.push(`name ${value}: only the card name may be canonical`);
      continue;
    }
    const validFrom = text(raw.validFrom);
    const validUntil = text(raw.validUntil);
    if (validFrom && !ISO_DATE.test(validFrom)) problems.push(`name ${value}: validFrom must be an ISO date`);
    if (validUntil && !ISO_DATE.test(validUntil)) problems.push(`name ${value}: validUntil must be an ISO date`);
    if (kind === "former" && !validUntil) problems.push(`name ${value}: a former name needs validUntil`);
    pushName({ name: value, kind: kind as ConceptName["kind"], ...(validFrom ? { validFrom } : {}), ...(validUntil ? { validUntil } : {}) });
  }

  const evidence: ConceptEvidence[] = [];
  const rawEvidence = Array.isArray(input.evidence) ? input.evidence : [];
  if (rawEvidence.length === 0) problems.push("at least one evidence record is required");
  if (rawEvidence.length > MAX_EVIDENCE) problems.push(`at most ${MAX_EVIDENCE} evidence records`);
  const seenEvidence = new Set<string>();
  for (const raw of rawEvidence.slice(0, MAX_EVIDENCE)) {
    if (!isRecord(raw)) { problems.push("each evidence record must be an object"); continue; }
    const recordType = text(raw.recordType);
    const recordId = text(raw.recordId);
    if (!recordType || !(CONCEPT_EVIDENCE_TYPES as readonly string[]).includes(recordType) || !recordId) {
      problems.push("evidence needs a recordType and a recordId");
      continue;
    }
    const key = `${recordType}:${recordId}`;
    if (seenEvidence.has(key)) continue;
    seenEvidence.add(key);
    const excerpt = text(raw.excerpt);
    evidence.push({
      recordType: recordType as ConceptEvidence["recordType"], recordId,
      ...(excerpt ? { excerpt: excerpt.slice(0, 400) } : {}),
      ...(isRecord(raw.label) ? { label: raw.label as ConceptEvidence["label"] } : {}),
    });
  }
  evidence.sort((a, b) => `${a.recordType}:${a.recordId}`.localeCompare(`${b.recordType}:${b.recordId}`));

  const links: ConceptLink[] = [];
  const seenLinks = new Set<string>();
  for (const raw of Array.isArray(input.links) ? input.links : []) {
    if (!isRecord(raw)) continue;
    const linkType = text(raw.type);
    const to = text(raw.to);
    if (!linkType || !(CONCEPT_LINK_TYPES as readonly string[]).includes(linkType) || !to || !CONCEPT_ID.test(to)) {
      problems.push("a link needs a known type and a target concept id");
      continue;
    }
    if (to === id) { problems.push("a concept cannot link to itself"); continue; }
    const key = `${linkType}:${to}`;
    if (seenLinks.has(key)) continue;
    seenLinks.add(key);
    links.push({ type: linkType as ConceptLink["type"], to });
  }
  links.sort((a, b) => `${a.type}:${a.to}`.localeCompare(`${b.type}:${b.to}`));

  const validFrom = text(input.validFrom);
  const validUntil = text(input.validUntil);
  if (validFrom && !ISO_DATE.test(validFrom)) problems.push("validFrom must be an ISO date");
  if (validUntil && !ISO_DATE.test(validUntil)) problems.push("validUntil must be an ISO date");
  if (validFrom && validUntil && validFrom > validUntil) problems.push("validFrom is after validUntil");
  const location = text(input.location);
  const calculation = text(input.calculation);

  if (problems.length > 0) return { ok: false, card: null, problems };
  const card: ConceptCard = {
    id: id!, name: name!, type: type as ConceptCard["type"], definition: definition!, names, owner: owner!, evidence,
    provenance: provenance as ConceptCard["provenance"], links,
    ...(location ? { location } : {}), ...(calculation ? { calculation } : {}),
    ...(validFrom ? { validFrom } : {}), ...(validUntil ? { validUntil } : {}),
  };
  return { ok: true, card, problems: [] };
}

/** True when the name is in use at `asOf` (ISO date or timestamp). */
export function nameInUse(entry: ConceptName, asOf: string): boolean {
  const day = asOf.slice(0, 10);
  if (entry.validFrom && entry.validFrom.slice(0, 10) > day) return false;
  if (entry.validUntil && entry.validUntil.slice(0, 10) < day) return false;
  return true;
}
