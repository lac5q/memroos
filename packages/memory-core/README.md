# @memroos/memory-core

Deterministic memory primitives from Memroos. The API is at 0.x and may change.

- evidence request/result binding and the open local baseline ranker;
- offline retrieval-query planning and content-token extraction;
- the ranking-model identity schema (which model produced a ranking);
- canonical key-sorted SHA-256 request hashing;
- pure memory-label decisions and complete engine-scope checks and hashes;
- company concept cards: the card format and strict validation, name matching,
  the question-set format, coverage arithmetic and search under other names.

It is not a full memory server. It has no learner, remote provider, network, storage,
evaluation corpus, or storage-backed authorization service. Policy decisions
are pure helpers and do not replace authenticated identity, tenant and source
admission, resolved memberships, lifecycle checks, or required audit.
Request and evidence hashes bind inputs and revisions; they do not authorize
access to evidence.

Hash and ranking behavior can depend on the runtime locale. Callers that need
reproducible results should pin and document the runtime locale alongside
their inputs and package version.

Import the package root or one of its explicit subpaths:

```ts
import { planRetrievalQuery, rankEvidenceBaseline } from "@memroos/memory-core";
import { hashEngineRequest } from "@memroos/memory-core/hash";
import { authorizeMemoryUse } from "@memroos/memory-core/memory-policy";
import { hashMemoryEngineScope } from "@memroos/memory-core/memory-scope";
import { validateConceptCard } from "@memroos/memory-core/concept-card";
```

## Concept cards

A concept card is one checked definition of a company term. `validateConceptCard`
takes untrusted input and returns either a normalized card or the list of what is
wrong with it. It refuses a card that has no owner or no evidence.

```ts
import { conceptCardHash, validateConceptCard } from "@memroos/memory-core/concept-card";
import { parseDefinitionQuestion } from "@memroos/memory-core/concept-rules";

const result = validateConceptCard({
  name: "Active account",
  type: "metric",
  definition: "An account with at least one paid order in the last 90 days.",
  names: [{ name: "Live customer", kind: "former", validUntil: "2026-01-31" }],
  owner: "finance",
  evidence: [{ recordType: "document", recordId: "metrics-handbook" }],
});
if (!result.ok || !result.card) throw new Error(result.problems.join("; "));

console.log(result.card.id); // "active-account"
console.log(conceptCardHash(result.card)); // the same card always gives the same hash
console.log(parseDefinitionQuestion("What does active account mean?"));
// { term: "active account", intent: "definition" }
```

The package checks and compares cards. Storing them, and deciding who may see
one, is up to your application.

## Commands

```bash
npm run build
npm run typecheck
npm test
npm run check:build
```

Rebuild after editing package source. The build records source/output hashes,
cleans old output, serializes concurrent builds and reuses unchanged output.
After a crashed build, remove `.build-lock` before retrying.

The build-state file checks development freshness; it does not prove artifact
authenticity. The library itself has no build-time filesystem requirement when
installed as compiled JavaScript.

License: the MemroOS Source Available License 1.1 (`LICENSE`).
