# Changelog

Both packages share one version number. While it starts with 0, a release may
change the API; changes that can break your code are marked **Breaking**.

## 0.2.0

### Biggest changes

- **License 1.1: apps for your own users are allowed.** Under 1.0, a
  hosted product that gave your customers memory features needed a commercial
  license. Under 1.1, an
  eligible small company may build this software into a product for its own
  customers or end users, including one where each person sees and edits their
  own memories. Offering it to other companies as a memory service or API still
  needs a commercial license, and the company-size limits are unchanged. Copies
  already published under 1.0 keep that license.
- **Company concept cards** in `@memroos/memory-core`. Agents often guess at
  what a company's own words mean. A concept card holds one definition of a term
  with its other names, former names and when they stopped being used, an owner,
  and the evidence behind it. A card with no owner or no evidence is refused,
  and equal cards always give the same hash.

### Added

- `@memroos/memory-core/concept-card`: the card format, `validateConceptCard`,
  name matching and the card hash.
- `@memroos/memory-core/concept-question-set`: a versioned format for questions
  that test whether an agent knows your terms. Old questions are never edited,
  so scores stay comparable between versions.
- `@memroos/memory-core/concept-rules`: how much of a question set your cards
  cover, searching under a term's other names, and spotting questions that ask
  for a definition.

### Known issue

- zod 3.25.76, which `@memroos/memory-core` uses, has a public advisory
  ([GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)): a
  very large list of invalid items can use up memory while it is checked. This
  was also true of 0.1.0. Limit the size of untrusted lists before you validate
  them.

### Unchanged

- `@memroos/memory-contracts` has no code change. Its version moves with the
  license.
- Everything exported in 0.1.0 is still exported, with the same behavior.

## 0.1.0

First public release: memory policy and scope checks, the baseline evidence
ranker, retrieval-query planning, request hashing, the ranking-model identity
schema, and the OpenAI memory tool contract.
