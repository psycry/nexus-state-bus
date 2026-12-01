<!-- GENERATED FROM graph/*.yaml BY engine/ncg_compiler.py — DO NOT EDIT BY HAND -->
# LSA Runtime Binding Profile

*Profile v1.5 — Concrete System Blueprint, Stack Scaffolding, Wire-Token Enum Registry, & Navigable Context Graph (NCG) Bindings (Conforming to LSA v5.3.3 / LSM v1.3)*

- **Canonical Google Doc (LSA Runtime Binding Profile v1.5):** https://docs.google.com/document/d/1ennvP6iytno5SzIsV7lQ2Z0qOJ6eTPlL0lOUjShteWA/edit
- **Living Systems Architecture (LSA) Specification (v5.3.3):** https://docs.google.com/document/d/1bvQEN_YN7degVN4cM-bNTQA0U1rctXinjHyB70mBKgE/edit
- **Living Systems Methodology (LSM) (v1.3):** https://docs.google.com/document/d/1OoDgFW-cU2QOBXqrQd3cceFP4zGa3GtC1qaDdQ12RmQ/edit
- **Nexus State Bus Master Ledger:** https://docs.google.com/document/d/1WHt9j9CvMB2kSUgJRuQPahVKM0rFwT-7VwKTXkK5DOs/edit
- **Machine-Traversable NCG Nodes:** [`../graph/`](../graph/) (`engine.ncg_nodes` + `engine.ncg_edges` on `THE-HIVE`)

---

## 1. Adjacency-Ordered LSA v5.3.3 Runtime Binding Matrix (`LSA-INV-01` .. `LSA-INV-09`)

| Module | LSA Invariant(s) | Scope | Tier Lock | Token Est |
| :--- | :--- | :--- | :--- | ---: |
| `MOD-01` | `LSA-INV-03` | `shared/wire_enums` | `TIER_2` | `212` |
| `MOD-02` | `LSA-INV-01,LSA-INV-04` | `shared/boundary_contracts` | `TIER_1` | `221` |
| `MOD-03` | `LSA-INV-02` | `shared/sovereignty` | `TIER_2` | `158` |
| `MOD-04` | `LSA-INV-03` | `shared/contracts` | `TIER_1` | `288` |
| `MOD-05` | `LSA-INV-03` | `nexus_state_bus/scanner` | `TIER_1` | `240` |
| `MOD-06` | `LSA-INV-05` | `shared/instructions` | `TIER_1` | `212` |
| `MOD-07` | `LSA-INV-06,LSA-INV-07` | `engine/audit_contracts` | `TIER_1` | `161` |
| `MOD-08` | `LSA-INV-08` | `phronarch/venue_cutover` | `TIER_2` | `185` |
| `MOD-09` | `LSA-INV-09` | `agent_smith/mcp` | `TIER_1` | `171` |

---

## 2. On-Demand Signposted NCG Modules (`[MOD-01]` – `[MOD-09]`)

### `[MOD-01]` Canonical Enum & Wire-Token Registry (`LSA-INV-03` | `scope: shared/wire_enums` | `212` tokens)

- Prefix every ledger item, note, commit, and SQL write with [OPERATOR_PSYCRY], [ANTIGRAVITY_IDE], [AGY_A1], [AGY_MOBILE], [AGENT_SMITH], or [GEMINI_CLOUD].
- Restrict task lifecycle states to READY_FOR_EXECUTION, IN_PROGRESS, PENDING_REVIEW, AUDIT_PROVIDER_UNAVAILABLE, PARTIALLY_STAGED, QUEUED, BLOCKED, DONE, DONE_IN_60D_SHADOW_BURN_IN, and [PHASE_A_DONE].
- Bind STOP_BARRIER strictly to === CYCLE_CUT === and CYCLE_TRIGGER strictly to [NEXT_AUTONOMOUS_CYCLE].
- Stage unsequenced cloud intake with PLACEMENT: NEXT_BURST or PLACEMENT: BACKLOG, T-NEXT / T-NEXT-<n> placeholders, and trailing [EOF_READY].
- Bind Doc checkpoint lock states to UNLOCKED and LOCKED_BY: <AGENT_ID> | epoch: <N> | expires_at: <RFC3339_UTC> with 90s crash TTL.
- Append 3-part VERIFY_PROVENANCE ((a) SHA | (b) Verify | (c) Rollback) before marking any task DONE or PENDING_REVIEW.
- **1-Hop Signposts:** `SEQUENCED_BY -> MOD-05` (Deterministic Inbox drainer & line-by-line directive cursor) | `REQUIRES_MUTEX -> MOD-04` (THE-HIVE single-authority lease & revision-fenced Doc gate)

### `[MOD-02]` Boundary Contracts, Stack Ports, & In-Function Shaping (`LSA-INV-01,LSA-INV-04` | `scope: shared/boundary_contracts` | `221` tokens)

- Enforce explicit typed schemas and active runtime bounds checks on every HTTP API, SQLite/PostgreSQL table, Rust MCP tool, and UI state port.
- Keep production services (phronarch, agent_smith, hive) 100% deterministic with zero live runtime dependency on cloud LLM availability.
- Shape new internal logic via disposable in-function probes and strip temporary scaffolding once boundary contracts stabilize.
- Write un-mirrored inline preconditions, finite-number checks, and explicit error returns without brittle 1:1 branch-mirror unit tests.
- Never emit synthetic or mock fallback data in production paths; surface explicit degraded-state telemetry when feeds degrade.
- **Attached Node-Scoped Heuristics (`LSA-INV-05`):**
  - Use 8-day paginated 15Min bar lookbacks on Alpaca so post-holiday Monday 09:30 ET opens retain >=40 RTH bars.
  - Anchor Crypto available cash and total equity strictly on SQLite getTradeStats plus computeCryptoCashLedger.
- **1-Hop Signposts:** `AUDITED_BY -> MOD-07` (Clean-context 4-Vector cross-model semantic audit & quarantine) | `BOUNDED_BY -> MOD-03` (Sovereignty tiers, Always-Free caps, & out-of-band secrets)

### `[MOD-03]` Sovereignty Tiers, Mobile Gate, & Out-of-Band Secrets (`LSA-INV-02` | `scope: shared/sovereignty` | `158` tokens)

- Prioritize operator-assigned directives strictly ahead of autonomous spare-cycle R&D.
- Stay strictly within OCI Always-Free ceilings (4 OCPUs, 24 GB RAM on THE-HIVE) and run deterministic checks before LLM calls.
- Restrict [AGY_MOBILE] (alias [AGY_THIN]) strictly to read-only telemetry, log triage, and PENDING_REVIEW tickets.
- Store API keys, TOTP recovery codes, and tokens exclusively in out-of-band local .env vaults on THE-HIVE; [UNBLOCKED] clears Keep human gates.
- Ring-fence Strategic Mandate, Core Guardrails, GEMINI.md/SOUL.md Immutable Cores, and LSM/LSA/Profile specs under Tier-2 [OPERATOR_PSYCRY] / [GEMINI_CLOUD] lock.
- **1-Hop Signposts:** `GOVERNS_SCOPE -> MOD-06` (SHA-pinned Immutable Core vs. Tier-1 Heuristic Layer) | `GOVERNS_SCOPE -> MOD-08` (Tier-2 live capital cutover & shadow burn-in readiness gates)

### `[MOD-04]` Lease Authority, Revision-Fenced Checkpoints, & Deploy Mutex (`LSA-INV-03` | `scope: shared/contracts` | `288` tokens)

- Bind all execution leases and monotonic task sequences exclusively to engine.lsa_leases on THE-HIVE, failing closed if unreachable.
- Acquire 30-minute atomic CAS leases keyed by task_id and module_scope, renewing per phase ([PHASE_A_DONE]).
- Hold Master Ledger [LOCK_STATUS] only for 2-3s per-task checkpoints (90s TTL) bound to Google Docs writeControl.requiredRevisionId.
- Halt Master Ledger writes immediately and alert [OPERATOR_PSYCRY] whenever an unexpired rival LOCKED_BY token is present.
- Name SQL migrations with UTC timestamps (YYYYMMDDHHMMSS_desc.sql), tag writes with <AGENT_ID>, and verify schema columns before unlock.
- Serialize container rebuilds and restarts behind atomic lease:deploy:<service> gated on <75% RAM and <80% disk utilization.
- On port-blocked networks, reach THE-HIVE (158.101.108.156, /root/phronarch, /opt/agent_smith) via the-hive-cf SSH or scripts/oci_run.py --cf-tunnel over HTTPS 443.
- **Attached Node-Scoped Heuristics (`LSA-INV-05`):**
  - Execute multi-line Google Doc replaceAllText edits via gdocs mutate replace and single-line edits via gdocs mutate sed.
  - Extract Google Doc body text from tabs[0].documentTab.body.content when readonly read --json omits top-level body.
- **1-Hop Signposts:** `USES_ENUM -> MOD-01` (Canonical LOCKED_BY, UNLOCKED, & VERIFY_PROVENANCE tokens) | `SEQUENCED_BY -> MOD-05` (Step-0 Inbox drain, horizon cut pop, & <20k archive rotation)

### `[MOD-05]` Lock-Free Inbox Intake, Deterministic Line Scanner, & Archive Rotation (`LSA-INV-03` | `scope: nexus_state_bus/scanner` | `240` tokens)

- Route 100% of [GEMINI_CLOUD] tasks as flat plain-text inbox-YYYYMMDD-HHMMSS-<slug> Google Docs in Nexus State Bus Inbox with zero cloud T-xxx minting.
- Ignore Inbox files lacking [EOF_READY] or modified <15s ago, deduplicate by SHA-256 on THE-HIVE, and archive consumed files.
- Mint max(lsa_leases_seq, [LAST_ISSUED_TASK_ID], doc_max_id) + 1 and rewrite leading T-NEXT-<n> plus DEPENDS_ON: T-NEXT-<n> links atomically.
- Scan directive queues line-by-line in microseconds via compiled Rust/Go state cursors (zero local Qwen or per-line LLM calls) halting at === CYCLE_CUT ===.
- Halt autonomous loops after 2 consecutive zero-delta cycles and rotate full backups to Nexus State Bus Archives whenever Master Ledger exceeds 20,000 chars.
- **Attached Node-Scoped Heuristics (`LSA-INV-05`):**
  - Unescape Markdown backslash tokens before validating [EOF_READY] and PLACEMENT headers on cloud Inbox drop-files.
  - Rewrite leading T-NEXT-<n> and DEPENDS_ON: T-NEXT-<n> links atomically without mutating descriptive prose examples.
- **1-Hop Signposts:** `USES_ENUM -> MOD-01` (PLACEMENT, T-NEXT, [EOF_READY], & === CYCLE_CUT === wire literals) | `IMPLEMENTS -> MOD-09` (Assembles single-task micro-bundles with 1-hop NCG context slices)

### `[MOD-06]` Zero-Entropy Self-Evolving Instructions & Living-Doc Cascade (`LSA-INV-05` | `scope: shared/instructions` | `212` tokens)

- Verify SHA-256 byte integrity of Tier-2 Ring-Fenced GEMINI.md, SOUL.md, and AGENTS.md Immutable Core manifests before any instruction mutation.
- Attach learned Tier-1 runtime heuristics directly to boundary-scoped NCG nodes rather than accumulating monolithic global prompt text.
- Enforce <=300 tokens and <=8 atomic clauses per node, requiring merge-or-prune net-neutral or negative token deltas once warm.
- Pass every candidate heuristic diff through a clean-context 4-Vector cross-model meta-audit and auto-revert on burst regression.
- On model version shifts, serve cached or JIT fallback paths in the active Blue slot while compiling, auditing, and validating the Green slot before atomic pointer flip.
- Mirror canonical Gemini Cloud skills (nexus-state-bus, lsa-spec-ledger-sync) and workstation bootstrap playbooks under psycry/nexus-state-bus/.
- **1-Hop Signposts:** `BOUNDED_BY -> MOD-03` (Tier-2 Sovereign Ring-Fence over Immutable Core & LSM/LSA specs) | `AUDITED_BY -> MOD-07` (Clean-context 4-Vector cross-model meta-audit) | `ATTACHED_HEURISTIC -> MOD-09` (Node-scoped ncg_evolve persistence in engine.ncg_nodes)

### `[MOD-07]` Fault Quarantine & 4-Vector Cross-Model Audit (`LSA-INV-06,LSA-INV-07` | `scope: engine/audit_contracts` | `161` tokens)

- Separate intrinsic code or DB regressions (tripping circuit breakers with hysteresis) from malformed external payloads routed to dead-letter quarantine sinks.
- Run deterministic compiler, schema, and zero-mock static checks before spending any auditor model tokens.
- Audit every candidate diff in a clean context window across 4 semantic vectors: (1) Boundary/Persistence, (2) Concurrency/Ordering, (3) Silent Degradation/Mock/Sovereignty, (4) Resource/Loop Starvation.
- Enforce distinct model-family separation (Claude <-> Gemini or qwen <-> deepseek within <75% RAM / <80% disk), failing closed to PENDING_REVIEW / AUDIT_PROVIDER_UNAVAILABLE.
- **1-Hop Signposts:** `IMPLEMENTS -> MOD-02` (Validates boundary contracts & zero-mock shaping invariants) | `GOVERNS_SCOPE -> MOD-08` (Gates candidate promotion into shadow burn-in & live routing)

### `[MOD-08]` Shadow Burn-In, Venue Cadence, & Live Promotion Gates (`LSA-INV-08` | `scope: phronarch/venue_cutover` | `185` tokens)

- Mirror live market and catalyst streams into paper/observer sinks ($100 Alpaca PA3EWBDW6 & $100 Crypto OBSERVER) while locking Coinbase L1 to COINBASE_EXECUTION_ENABLED=false once Kraken Pro activates.
- Keep LIVE_TRADING_ENABLED=true and ALPACA_PAPER=false Tier-2 locked until T-092 fill-realism is DONE, >=5 trading days and >=30 TREND+CHOP trades resolve, and net-of-fee markouts/expectancy are positive.
- Restrict gated -2x inverse intraday ETFs (SBIT, ETHD) to 10:00-11:30 ET and 14:00-15:30 ET regular sessions with 15:45 ET hard flatten, T+1 settled cash, fractionable shares, and <=25 bps spread.
- Enforce deterministic client_order_id / 31-bit userref idempotency keys and pre-order available-cash conservation on every broker port.
- **1-Hop Signposts:** `BOUNDED_BY -> MOD-03` (Tier-2 [OPERATOR_PSYCRY] sovereign cutover & out-of-band .env keys) | `REQUIRES_MUTEX -> MOD-04` (Single-flight lease:deploy:phronarch container deploy mutex) | `AUDITED_BY -> MOD-07` (4-Vector cross-model audit & poison-pill feed quarantine)

### `[MOD-09]` Modular Context Locality, Navigable Context Graph (NCG), & MCP Tools (`LSA-INV-09` | `scope: agent_smith/mcp` | `171` tokens)

- Store modular deployment rules in engine.ncg_nodes (768-dim pgvector HNSW) and engine.ncg_edges on THE-HIVE synchronized deterministically with psycry/nexus-state-bus/graph/*.yaml.
- Cap every CONTEXT_NODE payload at <=300 tokens of single-predicate atomic clauses and return 1-hop adjacent_nodes signposts without pre-loading neighbor bodies.
- Restrict SIGNPOST_EDGE types strictly to IMPLEMENTS, USES_ENUM, SEQUENCED_BY, REQUIRES_MUTEX, BOUNDED_BY, AUDITED_BY, GOVERNS_SCOPE, and ATTACHED_HEURISTIC.
- Expose deterministic native Rust MCP tools ncg_enter(scope_or_query), ncg_hop(node_id, edge_types?), and ncg_evolve(node_id, patch, mode='merge_or_prune') with zero local Qwen calls.
- **1-Hop Signposts:** `SEQUENCED_BY -> MOD-05` (Feeds 1-hop context slices into compiled single-task micro-bundles) | `ATTACHED_HEURISTIC -> MOD-06` (Enforces LSA-INV-05 merge-or-prune zero-entropy node evolution)
