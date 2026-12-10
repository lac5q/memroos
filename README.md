# Memroos core

Deterministic building blocks for agent memory, from Memroos:

- **`@memroos/memory-core`**: memory policy and scope checks, a local baseline
  evidence ranker, retrieval-query planning, canonical request hashing, and the
  schema that names which ranking model produced a ranking.
- **`@memroos/memory-contracts`**: the wire contract for Memroos's OpenAI memory
  tools (`get_profile`, `search`, `fetch`, `create_memory`, `update_memory`): their
  scopes, error codes, limits and JSON schemas, with no dependencies.

These are libraries, not a memory server. They have no storage, network access,
learner or authentication of their own: policy decisions are pure functions
that a caller combines with its own identity, tenancy and audit checks.

## Use

Node 22 or later.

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
