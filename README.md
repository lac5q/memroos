# Memroos core

Deterministic building blocks for agent memory, from Memroos:

- **`@memroos/memory-core`**: memory policy and scope checks, a local baseline
  evidence ranker, retrieval-query planning, company concept cards, canonical
  request hashing, and the schema that names which ranking model produced a
  ranking.
- **`@memroos/memory-contracts`**: the wire contract for Memroos's OpenAI memory
  tools (`get_profile`, `search`, `fetch`, `create_memory`, `update_memory`): their
  scopes, error codes, limits and JSON schemas, with no dependencies.

These are libraries, not a memory server. They have no storage, network access,
learner or authentication of their own: policy decisions are pure functions
that a caller combines with its own identity, tenancy and audit checks. The
Memroos server and console are not in this repository; to run those, see
[memroos.com](https://memroos.com).

## What's new in 0.2.0

- **You can build it into an app for your own users.** License 1.1 lets an
  eligible small company ship this software inside a product for its customers,
  including one where each person sees and edits their own memories.
- **Company concept cards.** One checked definition per company term: what it
  means, its other and former names, who owns it, and the evidence behind it.

The full list is in [CHANGELOG.md](CHANGELOG.md).

## Use

Node 22 or later. The packages are not on npm; build them from this repository.

```bash
npm ci
npm run build
npm test
```

Each package's README lists its exports and commands.

See the [Memroos glossary](glossary.md).

## License

The MemroOS Source Available License 1.1 (`LICENSE`). In short:

- an eligible small company may use, change and self-host this software for its
  own internal work;
- it may also build it into an app for its own customers or end users,
  including one where each person sees and edits their own memories;
- offering it to other companies as a hosted memory service or API for them to
  build on needs a separate commercial license;
- so does use by a larger company (100 or more people, or US$1M or more in
  yearly revenue).

The `LICENSE` file is the authoritative text; this summary is not.
Third-party components and their licenses are listed in
`THIRD_PARTY_NOTICES.md`.
