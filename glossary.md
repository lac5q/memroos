# Memroos glossary

Source: https://memroos.com/docs/glossary

93 terms. Staged copy for agents and for the public repo. Not published.

## Protocols

### A2A (Agent-to-Agent)

The agent interoperability protocol Memroos brokers: agent cards, JSON-RPC endpoints, task lifecycle routes, streaming task updates, and outbound delegation.

Use A2A when a framework can publish or consume an agent card and task lifecycle. Use the REST shim when it cannot yet.

See also: Agent card, REST shim, Task lifecycle, SSE

Link: https://memroos.com/docs/glossary#a2a

## Agents

### Agent

An accountable actor — human or automated — that can be registered, credentialed, given work, and held to an audit trail.

Accountability is the operative word: an unregistered process is not an agent in Memroos terms, because nothing it does can be attributed.

See also: Agent registry, Agent credential, Agent card

Link: https://memroos.com/docs/glossary#agent

### Agent card

A machine-readable description of an agent — its identity, capabilities, and endpoints — published at a well-known URL so other systems can discover and call it.

Memroos treats incoming agent cards as untrusted input and validates URL policy, payload size, required fields, and registration authorization before accepting one.

See also: A2A, Agent registry, Fail-closed

Link: https://memroos.com/docs/glossary#agent-card

### Agent Context Bus

A durable inbox and reply surface for registered agents, with acknowledgements, bounded waits, and context-sync receipts.

Delegated access across the bus is fail-closed: absent an explicit policy allowing it, the request is refused rather than permitted.

See also: Fail-closed, Delegation, Agent

Link: https://memroos.com/docs/glossary#agent-context-bus

### Agent credential

Also called: bearer key, agent key

A per-agent bearer token minted by the registry, required on agent write and reporting endpoints.

See also: Agent registry, Operator API key, Audit trail

Link: https://memroos.com/docs/glossary#agent-credential

## Core

### Agent harness

Also called: harness

The runtime that actually executes an agent: the CLI, framework, or service that holds the model loop and calls tools.

See also: Harness layer, Memroos

Link: https://memroos.com/docs/glossary#agent-harness

## Agents

### Agent registry

The single canonical roster of every agent in a workspace, covering local, REST, UI, and A2A agents.

Registry writes are gated: outside local loopback they require an operator key, and each registered agent gets its own bearer credential rather than sharing one.

See also: Agent, Agent credential, Operator API key

Link: https://memroos.com/docs/glossary#agent-registry

## Governance

### APO (Agent Performance Optimizer)

A self-learning loop that analyzes agent failures and usage patterns on a schedule, then proposes specific edits to skill files for an operator to review.

APO proposes; it does not apply. Approved proposals are queued for a worker CLI to implement, and both accepted and dismissed proposals are kept for audit history.

See also: Proposal, SEAL, Self-learning loop, Progressive capability

Link: https://memroos.com/docs/glossary#apo

## Core

### Ask Memmy

The in-app assistant that answers questions about your workspace from retained memory, knowledge, and the product guide, and links to the sections behind each answer.

See also: Product guide, Recall

Link: https://memroos.com/docs/glossary#ask-memmy

## Governance

### Audit trail

Also called: audit lineage

The immutable decision history of a workspace: every agent action, self-learning proposal, evaluation run, and operator decision.

See also: Evidence loop, Erasure tombstone, Provenance

Link: https://memroos.com/docs/glossary#audit-trail

## Knowledge

### Belief stage

How settled a claim is, from unverified through certified to retired. It is what separates something an agent read once from something the company stands behind.

See also: Claim, Certification

Link: https://memroos.com/docs/glossary#belief-stage

### Certification

A person&#x27;s explicit approval that a concept definition is correct, which promotes it from draft to authoritative.

Concepts can also be rejected or merged, and coverage can be checked for gaps.

See also: Concept, Belief stage, Operator

Link: https://memroos.com/docs/glossary#certification

## Orchestration

### Checkpoint

A saved point in a long-running agent run that makes pause, inspect, edit, resume, retry, and rollback possible.

See also: Rollback, Replay, HIL

Link: https://memroos.com/docs/glossary#checkpoint

## Knowledge

### Claim

A statement about the world that may carry a belief stage, rather than being treated as settled fact.

See also: Belief stage, Concept, Decision record

Link: https://memroos.com/docs/glossary#claim

### Collection

A configured folder of knowledge files that Memroos indexes and reports health for, such as meeting recordings or project documents.

See also: Knowledge file, Stale collection, Thin collection, Freshness window

Link: https://memroos.com/docs/glossary#collection

### Concept

Also called: concept card

A definition of what your company means by a particular term, with its aliases, owner, and the evidence the definition was drawn from.

See also: Certification, Claim, Entity

Link: https://memroos.com/docs/glossary#concept

## Protocols

### Connector plane

The scheduling and credential layer that handles third-party integrations, keeping provider tokens out of agent code.

Integration configuration references credentials by name rather than embedding their values, and rejects inline secrets.

See also: Integration, Fail-closed

Link: https://memroos.com/docs/glossary#connector-plane

## Memory

### Consolidated insight

A memory derived by combining several earlier records into a single higher-level statement, counted separately from raw memories.

See also: Memory entry, Self-learning loop

Link: https://memroos.com/docs/glossary#consolidated-insight

## Core

### Context pack

The permission-aware bundle of memories and sources assembled for an agent before it starts work, so the run begins with relevant material instead of rediscovering it.

A context pack helps a run start well; it does not certify the result. Review what was attached before sending work, and compare the answer against the sources it cites afterwards. An empty pack is not evidence that your company knows nothing about the topic — check source health first.

See also: Retrieval, Recall, Source readiness, Dispatch

Link: https://memroos.com/docs/glossary#context-pack

## Knowledge

### Decision record

An explicit recorded choice with its rationale and the scope it applies to.

Decision records are among the highest-value things to retain: they are the context new agents most often lack and most expensively rediscover.

See also: Claim, Memory entry, Audit trail

Link: https://memroos.com/docs/glossary#decision-record

## Orchestration

### Delegation

Handing a task from one agent to another, including outbound delegation to an external A2A agent.

Delegated access is fail-closed: without a policy that permits it, the handoff is refused.

See also: A2A, Fail-closed, Agent Context Bus

Link: https://memroos.com/docs/glossary#delegation

### Direct chat

A dispatch mode that sends a prompt to one selected agent.

See also: Dispatch, Group room

Link: https://memroos.com/docs/glossary#direct-chat

### Dispatch

Sending work to agents with context attached — by direct chat, a group room round, or delegation to a local, REST, or A2A agent.

Learn more Dispatch

See also: Direct chat, Group room, Engagement, Context pack

Link: https://memroos.com/docs/glossary#dispatch

## Governance

### Drift guard

A guardrail that halts promotion when evaluation agreement falls below its threshold, stopping a quality regression from shipping automatically.

See also: Eval, Scoring weight, Self-learning loop

Link: https://memroos.com/docs/glossary#drift-guard

### DSAR (Data Subject Access Request)

A request from a person to see or delete the data a workspace holds about them, supported by compliance export and erasure paths.

See also: Erasure tombstone, Privacy label

Link: https://memroos.com/docs/glossary#dsar

## Memory

### Embedding

The numeric vector representation of a piece of text that makes semantic similarity search possible.

Embeddings are what vector memory stores and compares; they are not human-readable.

See also: Vector memory

Link: https://memroos.com/docs/glossary#embedding

## Orchestration

### Engagement

A queued or pushed unit of dispatched work, tracked so its delivery and outcome stay inspectable.

See also: Dispatch, Task lifecycle

Link: https://memroos.com/docs/glossary#engagement

## Knowledge

### Entity

A governed resource with an immutable identity — a person, organization, team, agent, project, task, event, or source.

Entities and their permitted relationships come from the workspace&#x27;s upper ontology, which keeps naming consistent across memory tiers and the graph.

See also: Relationship path, Graph memory, Concept

Link: https://memroos.com/docs/glossary#entity

## Memory

### Episodic memory

The tier for event-shaped records where timestamp and provenance matter most: operational events, reports, and audit-like memory writes.

Stored in the workspace&#x27;s own SQLite database rather than an external memory service.

See also: Memory tier, Provenance, Audit trail

Link: https://memroos.com/docs/glossary#episodic-memory

### Erasure tombstone

A durable marker that a specific record was erased, naming the erased entity without retaining its content.

A tombstone is what lets an audit trail stay honest after a deletion: the history shows that something was removed rather than quietly losing the row.

See also: DSAR, Audit trail, Privacy label

Link: https://memroos.com/docs/glossary#erasure-tombstone

## Orchestration

### Escalation

An item in the human review queue, with an SLA countdown and an operator resolution flow.

See also: HIL, Operator

Link: https://memroos.com/docs/glossary#escalation

## Governance

### Eval (Evaluation run)

A scored test of agent or memory behaviour, run against defined scorers and weights so changes in quality are measured rather than guessed.

Learn more Evals

See also: Drift guard, Scoring weight, L3, Recall quality eval

Link: https://memroos.com/docs/glossary#eval

### Evidence loop

The chain connecting an agent&#x27;s output back to the memories it consumed, sources it read, tools it ran, checks it passed, and risks it left open.

The point of the loop is that a result can be defended later. An answer with no evidence chain is an assertion, however confident it sounds.

See also: Provenance, Audit trail, Replay

Link: https://memroos.com/docs/glossary#evidence-loop

### Fail-closed

Refusing an operation when policy is missing, unreadable, or ambiguous, rather than allowing it by default.

The alternative — fail-open — turns a configuration gap into silent unrestricted access, which is exactly the failure mode governance exists to prevent.

See also: Governance gate, Delegation, Agent Context Bus

Link: https://memroos.com/docs/glossary#fail-closed

## Knowledge

### Freshness window

The period within which a source is considered current. Outside it, the source is reported as stale and results drawn from it should be marked as such.

See also: Stale collection, Source readiness

Link: https://memroos.com/docs/glossary#freshness-window

## Governance

### Governance gate

An enforced checkpoint where a sensitive operation requires authorization before it proceeds — registry writes, memory reads, destructive actions, and self-learning approvals.

Learn more Governance model

See also: Operator API key, Fail-closed, HIL

Link: https://memroos.com/docs/glossary#governance-gate

## Memory

### Graph memory

The tier for relationships between entities — people, agents, repositories, tasks, services, and their dependencies.

Use graph memory when the question is how things connect rather than what was said. Backed by mem0 with Neo4j.

See also: Memory tier, Relationship path, Entity

Link: https://memroos.com/docs/glossary#graph-memory

## Orchestration

### Group room

Also called: standup

A dispatch mode that asks several selected agents for a standup or conference round, each reporting progress against a stated goal.

See also: Dispatch, Direct chat

Link: https://memroos.com/docs/glossary#group-room

## Core

### Harness layer

Also called: control plane

The shared layer around your agent harnesses that holds memory, permissions, dispatch, evaluations, and audit — the parts that should outlive any one framework choice.

See also: Agent harness, Governance gate

Link: https://memroos.com/docs/glossary#harness-layer

## Agents

### Heartbeat

A periodic liveness report from an agent, letting the workspace show which agents are actually running.

See also: REST shim, NOC

Link: https://memroos.com/docs/glossary#heartbeat

## Orchestration

### HIL (Human-in-the-loop)

A deliberate pause where an agent run stops and waits for a person to inspect, edit, approve, or reject before continuing.

Memroos lets operators edit paused HIL state rather than only approving or killing a run, so a nearly-right run can be corrected instead of restarted.

See also: Escalation, Checkpoint, Governance gate

Link: https://memroos.com/docs/glossary#hil

## Protocols

### Integration

A connected third-party service — mail, calendar, chat, ticketing, or documents — that Memroos ingests from or acts through.

See also: Connector plane, Collection

Link: https://memroos.com/docs/glossary#integration

## Knowledge

### Knowledge file

A source document in a configured collection — the original material agents read, as opposed to a memory derived from it.

Memroos keeps source knowledge and retained memory separate on purpose. Knowledge files are counted from collections; memory entries live in the memory tiers.

See also: Collection, Memory entry, Source

Link: https://memroos.com/docs/glossary#knowledge-file

## Governance

### L3

The business-outcome scoring layer of an evaluation run, above the lower layers that score mechanical correctness.

When L3 scorers are unavailable, the score reports as not-applicable rather than zero — a missing measurement is not the same as a bad outcome, and conflating them would make the trend line lie.

See also: Eval, Scoring weight

Link: https://memroos.com/docs/glossary#l3

## Protocols

### MCP (Model Context Protocol)

The protocol Memroos exposes memory, knowledge, and skills through, so an agent reaches one governed context surface instead of wiring direct tool access per agent.

Learn more MCP

See also: Tool catalog, Tool, A2A

Link: https://memroos.com/docs/glossary#mcp

## Memory

### Memory detail

The workspace setting that controls how selective automatic memory saving is — how much of ordinary activity is retained without being asked for.

See also: Memory entry, Privacy label

Link: https://memroos.com/docs/glossary#memory-detail

### Memory entry

Also called: memory record

A retained, governed record of something that happened or was learned — a decision, an outcome, a fact, or an event — stored so later agent runs can recall it.

See also: Memory tier, Knowledge file, Episodic memory

Link: https://memroos.com/docs/glossary#memory-entry

### Memory health

The operational read on whether memory is being written, consumed, and kept current — including undigested work and per-category counts.

Counts are split by source-backed category: vector memories, ingested messages, consolidated insights, episodic writes, graph facts, and knowledge files.

See also: Undigested work, NOC

Link: https://memroos.com/docs/glossary#memory-health

### Memory tier

Also called: tier

Which backend a memory is written to and recalled from. Memroos has three: vector, graph, and episodic.

See also: Vector memory, Graph memory, Episodic memory, Tier routing

Link: https://memroos.com/docs/glossary#memory-tier

## Core

### Memroos

A company-owned memory and governance layer for agent harnesses. It keeps context, permissions, dispatch, evaluations, and proof outside any single model vendor or agent framework.

Memroos does not replace the agent frameworks you already run. It sits beside them and owns the parts you do not want duplicated per framework or locked to a vendor. Package names, filesystem paths, and environment variables use the lowercase `memroos` identifier; the product name is Memroos.

See also: Agent harness, Harness layer, Operator

Link: https://memroos.com/docs/glossary#memroos

## Operations

### Model utility

How much useful work a given model is producing relative to what it costs, used to decide where to route work.

See also: Token ledger, NOC

Link: https://memroos.com/docs/glossary#model-utility

### NOC (Network Operations Center)

The operations console — the first screen — showing memory consumption, undigested work, agent workload, model utility, governance state, savings, and waste together.

See also: Memory health, Model utility, Token ledger

Link: https://memroos.com/docs/glossary#noc

## Core

### Operator

The human accountable for a Memroos workspace. Operators approve registry writes, resolve escalations, certify concepts, and accept or dismiss self-learning proposals.

Operator authority is enforced by credentials, not convention: sensitive routes require an operator key, and memory reads are gated because they can expose sensitive context.

See also: Operator API key, Governance gate, Escalation

Link: https://memroos.com/docs/glossary#operator

## Governance

### Operator API key

The workspace-level credential required for operator-authority routes, including registry writes from outside local loopback and memory reads.

Distinct from a per-agent credential: an operator key carries human authority, an agent credential carries one agent&#x27;s identity.

See also: Agent credential, Governance gate, Operator

Link: https://memroos.com/docs/glossary#operator-api-key

## Agents

### Playbook

A durable, governed sequence of work assembled from skills, used for repeated multi-step operations.

See also: Skill, Skill promotion

Link: https://memroos.com/docs/glossary#playbook

## Memory

### Privacy label

The sensitivity classification attached to a stored record, used alongside retention and prune-safety metadata to decide what may be kept, moved, or deleted.

See also: Prune safety, Erasure tombstone, DSAR

Link: https://memroos.com/docs/glossary#privacy-label

## Core

### Product guide

The in-app help set that describes the running version of the app. Ask Memmy cites these same guides when it answers a how-to question.

The product guide documents the app you are signed in to, including which features your role and connected services actually expose. These public docs describe the product generally.

See also: Ask Memmy

Link: https://memroos.com/docs/glossary#product-guide

### Progressive capability

An optional specialized system that Memroos can catalog, report on, and recommend without making it a required dependency of every install.

Capabilities are declared in configuration and surfaced in the tool catalog so agents can load them on demand. GitNexus (code graph and impact analysis) and Agent Lightning/APO (human-gated self-learning) are the currently bundled examples.

See also: APO, Tool catalog

Link: https://memroos.com/docs/glossary#progressive-capability

## Governance

### Proposal

A specific suggested change to a skill file, generated from observed failures or usage patterns, awaiting operator review.

Pending proposals await a decision; archived proposals have been accepted or dismissed and are retained so you can trace which optimizations were applied and when.

See also: APO, SEAL, Skill promotion

Link: https://memroos.com/docs/glossary#proposal

## Core

### Provenance

The immutable record of where a piece of information came from and what evidence binds it there.

Provenance is why an answer can be re-checked later. It is the difference between an agent asserting something and an agent showing you the source it read.

See also: Evidence loop, Source, Audit trail

Link: https://memroos.com/docs/glossary#provenance

## Memory

### Prune safety

Whether a local store can be safely reduced or cleared, recorded per store along with permanence, size, retention, and cloud target.

See also: Privacy label

Link: https://memroos.com/docs/glossary#prune-safety

### Read path

The route a recall request takes across the memory tiers, including the authorization checks that run before any content is returned.

Memory reads require operator authorization because recall can surface sensitive context that the requester may not be entitled to.

See also: Recall, Retrieval, Governance gate

Link: https://memroos.com/docs/glossary#read-path

### Recall

Retrieving relevant memory for a question or task. Memroos searches vector, graph, and episodic memory together and labels each result with its tier.

See also: Retrieval, Memory tier, Retrieval journey

Link: https://memroos.com/docs/glossary#recall

## Governance

### Recall quality eval

An evaluation aimed specifically at whether retrieval surfaced the right memory for a question.

See also: Eval, Retrieval journey, Recall

Link: https://memroos.com/docs/glossary#recall-quality-eval

## Knowledge

### Relationship path

A governed multi-hop connection between entities in the graph, such as the chain from a person to a team to a project.

See also: Entity, Graph memory

Link: https://memroos.com/docs/glossary#relationship-path

## Orchestration

### Replay

Re-running a recorded agent run from its captured inputs to see how it reached its result.

See also: Rollback, Checkpoint, Evidence loop

Link: https://memroos.com/docs/glossary#replay

## Protocols

### REST shim

The simpler REST surface for agents that do not speak A2A yet, covering heartbeats, memory writes, skill outcomes, and registry visibility.

The shim is an on-ramp, not a lesser tier: register over REST now, upgrade to A2A when the framework supports it, without re-registering the agent.

See also: A2A, Heartbeat, Agent registry

Link: https://memroos.com/docs/glossary#rest-shim

## Memory

### Retrieval

The broader process of gathering memory and source material and assembling it into a context pack for a run.

Learn more Retrieval and context packs

See also: Context pack, Recall, Retrieval journey

Link: https://memroos.com/docs/glossary#retrieval

### Retrieval journey

The per-result explanation of why each candidate memory was used, withheld, or never selected for a context pack.

This is the debugging surface for recall quality. When an agent misses context you expected it to have, the journey shows whether the memory was absent, filtered, or ranked out.

See also: Retrieval, Recall, Recall quality eval

Link: https://memroos.com/docs/glossary#retrieval-journey

## Orchestration

### Rollback

Reverting a multi-hop agent run to an earlier checkpoint, with the operator decision recorded in the audit trail.

See also: Checkpoint, Replay, Audit trail

Link: https://memroos.com/docs/glossary#rollback

## Governance

### Scoring weight

How much a given scorer contributes to an evaluation&#x27;s overall result, configured per layer.

See also: Eval, L3

Link: https://memroos.com/docs/glossary#scoring-weight

### SEAL

The self-improvement proposal queue, its approval controls, and its audit trail — where proposed changes to agent behaviour wait for a human decision.

See also: APO, Proposal, Self-learning loop

Link: https://memroos.com/docs/glossary#seal-loop

### Self-learning loop

The overall cycle in which Memroos observes outcomes, proposes improvements, and — only after human approval — promotes them into durable skills.

The human gate is the design, not a limitation of it.

See also: APO, SEAL, Drift guard, Skill promotion

Link: https://memroos.com/docs/glossary#self-learning-loop

## Operations

### Service degradation

A reported state where an optional backing service is unavailable while the workspace keeps running on what remains.

Optional services degrade rather than fail the app: core console flows continue when a vector store, graph store, or voice service is absent. The header reports how many are degraded.

See also: Memory tier, Progressive capability

Link: https://memroos.com/docs/glossary#service-degradation

## Agents

### Skill

A reusable, governed procedure an agent can execute — a repeatable piece of work promoted into something durable rather than re-improvised each time.

Learn more Skills

See also: Skill contract, Skill promotion, Playbook, Tool

Link: https://memroos.com/docs/glossary#skill

### Skill contract

Also called: SKILL.md

The declared interface of a skill — its contract fields — tracked in the governed registry so the same skill behaves consistently across harnesses.

See also: Skill, Skill promotion

Link: https://memroos.com/docs/glossary#skill-contract

### Skill promotion

The workflow that takes a discovered or repeated procedure through review, edit, and approval into a governed skill.

Promotion is operator-gated; discovery alone does not make a skill available.

See also: Skill, Governance gate, Self-learning loop

Link: https://memroos.com/docs/glossary#skill-promotion

## Knowledge

### Source

A durable origin artifact such as a document, transcript, or recording that claims and memories can be traced back to.

See also: Provenance, Knowledge file, Evidence loop

Link: https://memroos.com/docs/glossary#source

### Source readiness

Whether a source is actually usable: reported healthy, holding documents where expected, inside its freshness window, and attached to the collection it needs.

A visible record does not always mean searchable content. A meeting row can exist before its transcript finishes processing. If a source is incomplete, wait or ask its owner to repair it rather than reconstructing it from a nearby summary.

See also: Freshness window, Context pack, Knowledge file

Link: https://memroos.com/docs/glossary#source-readiness

## Protocols

### SSE (Server-Sent Events)

The streaming transport used to push task updates to a client as a run progresses, instead of requiring repeated polling.

See also: Task lifecycle, A2A

Link: https://memroos.com/docs/glossary#sse

## Knowledge

### Stale collection

A collection not updated in 30 or more days, measured by the most recent file modification time sampled across its files.

Staleness is a warning about confidence, not a failure. Say so explicitly when a run depended on a stale source.

See also: Collection, Freshness window, Source readiness

Link: https://memroos.com/docs/glossary#stale-collection

## Orchestration

### Task lifecycle

The defined states a dispatched task moves through, with streaming updates so a long-running run can be watched rather than polled blindly.

See also: A2A, SSE, Engagement

Link: https://memroos.com/docs/glossary#task-lifecycle

## Knowledge

### Thin collection

A collection with fewer than ten files — often too sparse to answer questions reliably.

A useful target is 50 or more files per collection for dependable retrieval.

See also: Collection, Stale collection

Link: https://memroos.com/docs/glossary#thin-collection

## Memory

### Tier routing

The decision about which memory tier a write lands in. An agent can set it explicitly with a `tier` field, or let Memroos infer it from the payload.

Rules of thumb: `vector` for facts to be recalled by meaning, `graph` for relationships between things, `episodic` for events where time and origin are the point.

See also: Memory tier, Write path

Link: https://memroos.com/docs/glossary#tier-routing

## Operations

### Token ledger

The record of observed model token usage — input, output, and cache reads — across models in a window.

Cost figures derived from the ledger are estimates built on editable rate assumptions, not billed invoices. Treat them as a planning signal.

See also: Model utility, NOC

Link: https://memroos.com/docs/glossary#token-ledger

## Agents

### Tool

An invocable capability, API, or MCP surface an agent can call to do something outside the model.

See also: Tool catalog, MCP, Skill

Link: https://memroos.com/docs/glossary#tool

### Tool catalog

The progressive discovery surface listing which tools, workspaces, and skills can be loaded on demand instead of being pushed into every agent&#x27;s startup context.

Loading on demand is a context-budget decision: definitions that sit unused in a prompt still cost tokens on every call.

See also: Tool, Progressive capability, MCP

Link: https://memroos.com/docs/glossary#tool-catalog

## Memory

### Undigested work

Captured material that has not yet been processed into retrievable memory, so it exists in the workspace but cannot be recalled yet.

See also: Memory health, Freshness window

Link: https://memroos.com/docs/glossary#undigested-work

### Vector memory

Also called: semantic memory

The tier for facts that should be found by meaning rather than exact wording. Best for semantic recall, similar past situations, and fuzzy knowledge.

See also: Memory tier, Embedding, Recall

Link: https://memroos.com/docs/glossary#vector-memory

## Knowledge

### Wiki

The workspace&#x27;s human-readable digested pages, distinct from both raw knowledge files and machine memory entries.

See also: Knowledge file, Concept

Link: https://memroos.com/docs/glossary#wiki

## Orchestration

### Workflow map

Also called: flow

The visual map of how agents, memory, skills, dispatch paths, and infrastructure connect in a workspace.

See also: Dispatch, Agent registry

Link: https://memroos.com/docs/glossary#workflow-map

## Core

### Workspace

One Memroos installation and the team, agents, memory, knowledge, and audit history scoped to it.

See also: Operator, Memory entry

Link: https://memroos.com/docs/glossary#workspace

## Memory

### Write path

The sequence a memory write follows: the agent authenticates, Memroos resolves the tier, the tier&#x27;s backend stores the content, and the write is recorded for audit.

Every write is attributed to the agent credential that made it, which is what makes later audit and erasure possible.

See also: Tier routing, Agent credential, Audit trail

Link: https://memroos.com/docs/glossary#write-path
