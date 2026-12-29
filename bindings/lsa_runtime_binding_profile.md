<!-- GENERATED FROM graph/*.yaml BY engine/ncg_compiler.py — DO NOT EDIT BY HAND -->
# LSA Runtime Binding Profile

*Profile v2.7 — Concrete System Blueprint, Stack Scaffolding, Wire-Token Enum Registry, Conditional Boundary-Doc Parity, Modular Custom Policy Overrides, & Navigable Context Graph (NCG) Bindings (Conforming to LSA v5.3.3 / LSM v1.3)*

- **Canonical Google Doc (LSA Runtime Binding Profile v2.7):** https://docs.google.com/document/d/1ennvP6iytno5SzIsV7lQ2Z0qOJ6eTPlL0lOUjShteWA/edit
- **Living Systems Architecture (LSA) Specification (v5.3.3):** https://docs.google.com/document/d/1bvQEN_YN7degVN4cM-bNTQA0U1rctXinjHyB70mBKgE/edit
- **Living Systems Methodology (LSM) (v1.3):** https://docs.google.com/document/d/1OoDgFW-cU2QOBXqrQd3cceFP4zGa3GtC1qaDdQ12RmQ/edit
- **LSM & LSA Documents Folder (Full Manuscript + Book Roadmap + LSM / LSA / LSM-LSA Runtime Binding / Commercial Strategy & GTM):** https://drive.google.com/drive/folders/1vYonpIa_An-D_rYQVrS8HRWV56A8evrT
- **Phronarch Root Folder (Drive):** https://drive.google.com/drive/folders/1trij1I7eEO8susYDhhr3aGqxqXlm37Y_
- **Nexus State Bus & Ledgers Folder (`/Phronarch/Nexus State Bus & Ledgers` — Ledger + Inbox + Archives):** https://drive.google.com/drive/folders/1dwXJi-2oZeacoFszeLb8mr_3CDh3YIqE
- **Nexus State Bus Master Ledger:** https://docs.google.com/document/d/1WHt9j9CvMB2kSUgJRuQPahVKM0rFwT-7VwKTXkK5DOs/edit
- **Machine-Traversable NCG Nodes:** [`../graph/`](../graph/) (`engine.ncg_nodes` + `engine.ncg_edges` on `THE-HIVE`)

---

## 1. Adjacency-Ordered LSA v5.3.3 Runtime Binding Matrix (`LSA-INV-01` .. `LSA-INV-09`)

| Module | LSA Invariant(s) | Scope | Tier Lock | Token Est |
| :--- | :--- | :--- | :--- | ---: |
| `MOD-01` | `LSA-INV-03` | `shared/wire_enums` | `TIER_2` | `247` |
| `MOD-02` | `LSA-INV-01,LSA-INV-04` | `shared/boundary_contracts` | `TIER_1` | `291` |
| `MOD-03` | `LSA-INV-02` | `shared/sovereignty` | `TIER_2` | `234` |
| `MOD-04` | `LSA-INV-03` | `shared/contracts` | `TIER_1` | `256` |
| `MOD-05` | `LSA-INV-03` | `nexus_state_bus/scanner` | `TIER_1` | `284` |
| `MOD-06` | `LSA-INV-05` | `shared/instructions` | `TIER_1` | `200` |
| `MOD-07` | `LSA-INV-06,LSA-INV-07` | `engine/audit_contracts` | `TIER_1` | `232` |
| `MOD-08` | `LSA-INV-08` | `phronarch/venue_cutover` | `TIER_2` | `185` |
| `MOD-09` | `LSA-INV-09` | `agent_smith/mcp` | `TIER_1` | `171` |
| `persona/voice-calibration` | `LSA-INV-05,LSA-INV-09` | `persona/voice-calibration` | `TIER_1` | `140` |

---

## 2. On-Demand Signposted NCG Modules (`[MOD-01]` – `[MOD-09]`)

### `[MOD-01]` Canonical Enum & Wire-Token Registry (`LSA-INV-03` | `scope: shared/wire_enums` | `247` tokens)

- Prefix every ledger item, note, commit, and SQL write with [OPERATOR_PSYCRY], [ANTIGRAVITY_IDE], [AGY_A1], [AGY_MOBILE], [AGENT_SMITH], or [GEMINI_CLOUD].
- Restrict task lifecycle states strictly to READY_FOR_EXECUTION, IN_PROGRESS, PENDING_REVIEW, AUDIT_PROVIDER_UNAVAILABLE, BLOCKED, and DONE.
- Bind STOP_BARRIER strictly to === CYCLE_CUT === (defaulting to EOF when un-cut).
- Stage unsequenced cloud intake with PLACEMENT: BACKLOG (default, below === CYCLE_CUT ===; Active Ledger Run is frozen once === CYCLE_CUT === is set), T-NEXT / T-NEXT-<n> placeholders, and trailing [EOF_READY].
- Bind Doc checkpoint lock states to UNLOCKED and LOCKED_BY: <AGENT_ID> | epoch: <N> | expires_at: <RFC3339_UTC> with 90s crash TTL.
- Bind PREFLIGHT_GATE to universal repo-agnostic [PREFLIGHT_GATE] (zero-sweep <=2-file read cap + 3-line Scope/Model/Risk pause) before any task execution.
- Append 3-part VERIFY_PROVENANCE ((a) SHA | (b) Verify | (c) Rollback) before marking any task DONE or PENDING_REVIEW.
- **1-Hop Signposts:** `SEQUENCED_BY -> MOD-05` (Deterministic Inbox drainer & line-by-line directive cursor) | `REQUIRES_MUTEX -> MOD-04` (THE-HIVE single-authority lease & revision-fenced Doc gate)

### `[MOD-02]` Boundary Contracts, Stack Ports, Modular Adoption, & In-Function Shaping (`LSA-INV-01,LSA-INV-04` | `scope: shared/boundary_contracts` | `291` tokens)

- Enforce explicit typed schemas and active runtime bounds checks on every HTTP API, SQLite/PostgreSQL table, Rust MCP tool, and UI state port.
- Keep production services (phronarch, agent_smith, hive) 100% deterministic with zero live runtime dependency on cloud LLM availability.
- Shape new internal logic via disposable in-function probes and strip temporary scaffolding once boundary contracts stabilize.
- Write inline preconditions, finite-number checks, and explicit error returns, omitting brittle 1:1 branch-mirror unit tests by default unless binding_settings.md enables custom unit-test, coverage, PR-review, or SLA/Definition-of-Done overrides.
- Allow modular partial subsystem adoption and project-scoped methodology overrides in binding_settings.md without mutating portable binding.md, LSM v1.3, or LSA v5.3.3.
- Never emit synthetic or mock fallback data in production paths; surface explicit degraded-state telemetry when feeds degrade.
- **Attached Node-Scoped Heuristics (`LSA-INV-05`):**
  - Use 8-day paginated 15Min bar lookbacks on Alpaca so post-holiday Monday 09:30 ET opens retain >=40 RTH bars.
  - Anchor Crypto available cash and total equity strictly on SQLite getTradeStats plus computeCryptoCashLedger.
- **1-Hop Signposts:** `AUDITED_BY -> MOD-07` (Conditional boundary-doc parity, quarantine, & 4-Vector cross-model audit) | `BOUNDED_BY -> MOD-03` (Sovereignty tiers, Always-Free caps, & out-of-band secrets)

### `[MOD-03]` Sovereignty Tiers, Pre-Flight Model & Risk Gate, Mobile Gate, & Out-of-Band Secrets (`LSA-INV-02` | `scope: shared/sovereignty` | `234` tokens)

- Prioritize operator-assigned directives strictly ahead of autonomous spare-cycle R&D.
- Enforce universal repo-agnostic [PREFLIGHT_GATE] on every task and run (including pasted prompts): cap reads at <=2 files, resolve active provider models dynamically (no static IDs), emit 3-line Scope/Model/Risk, and pause on ANY model/effort mismatch (incl. downgrades on simple tasks) or Risk Tier-1/2.
- Stay strictly within OCI Always-Free ceilings (4 OCPUs, 24 GB RAM on THE-HIVE) and run deterministic checks before LLM calls.
- Restrict [AGY_MOBILE] (alias [AGY_THIN]) strictly to read-only telemetry, log triage, and PENDING_REVIEW tickets.
- Store API keys, TOTP recovery codes, and tokens exclusively in out-of-band local .env vaults on THE-HIVE; [UNBLOCKED] clears Keep human gates.
- Ring-fence Strategic Mandate, Core Guardrails, GEMINI.md/SOUL.md Immutable Cores, and LSM/LSA/Profile specs under Tier-2 [OPERATOR_PSYCRY] / [GEMINI_CLOUD] lock.
- **1-Hop Signposts:** `GOVERNS_SCOPE -> MOD-06` (SHA-pinned Immutable Core vs. Tier-1 Heuristic Layer) | `GOVERNS_SCOPE -> MOD-08` (Tier-2 live capital cutover & shadow burn-in readiness gates)

### `[MOD-04]` Lease Authority, Revision-Fenced Checkpoints, & Deploy Mutex (`LSA-INV-03` | `scope: shared/contracts` | `256` tokens)

- Bind leases and sequences to engine.lsa_leases on THE-HIVE (fail closed if unreachable); acquire 30m CAS leases by task_id and scope.
- Hold Master Ledger [LOCK_STATUS] only for 2-3s writeControl.requiredRevisionId checkpoints (90s TTL); halt if an unexpired rival LOCKED_BY exists.
- Name SQL migrations YYYYMMDDHHMMSS_desc.sql, tag writes with <AGENT_ID>, and verify schema columns before unlock.
- Push to Git, check live /health gitSha + config/unit/graph checksums before lease:deploy:<service> (<75% RAM, <80% disk); emit SKIP_NOOP_DEPLOY if unchanged and short-circuit zero-deploy runs.
- Enforce single-hive-mind parity across all nodes against the same canonical Git + THE-HIVE environment.
- On port-blocked networks, reach THE-HIVE via the-hive-cf SSH or scripts/oci_run.py --cf-tunnel over HTTPS 443.
- **Attached Node-Scoped Heuristics (`LSA-INV-05`):**
  - Use gdocs mutate replace for multi-line, mutate sed for single-line, and tabs[0].documentTab.body.content.
  - Resolve Ledger, Inbox, Archives, and LSM/LSA docs strictly by Drive ID under Phronarch/Nexus State Bus & Ledgers.
- **1-Hop Signposts:** `USES_ENUM -> MOD-01` (Canonical LOCKED_BY, UNLOCKED, & VERIFY_PROVENANCE tokens) | `SEQUENCED_BY -> MOD-05` (Step-0 Inbox drain, horizon cut pop, & <20k archive rotation)

### `[MOD-05]` Lock-Free Inbox Intake, Deterministic Line Scanner, & Archive Rotation (`LSA-INV-03` | `scope: nexus_state_bus/scanner` | `284` tokens)

- Route 100% of [GEMINI_CLOUD] tasks as flat plain-text inbox-YYYYMMDD-HHMMSS-<slug> Docs in Nexus State Bus Inbox (under Phronarch/Nexus State Bus & Ledgers) by canonical Drive ID.
- Ignore Inbox files lacking [EOF_READY] or modified <15s ago, deduplicate by SHA-256 on THE-HIVE, and archive consumed files by Drive ID.
- Mint max(lsa_leases_seq, [LAST_ISSUED_TASK_ID], doc_max_id) + 1 and rewrite leading T-NEXT-<n> plus DEPENDS_ON: T-NEXT-<n> links atomically.
- Scan queues line-by-line via compiled cursors halting at standalone === CYCLE_CUT === when set, or running to EOF by default when un-cut.
- Trigger universal repo-agnostic [PREFLIGHT_GATE] unconditionally on every task under a zero-sweep <=2-file read cap before multi-file reads, shell commands, or edits.
- Halt autonomous loops after 2 zero-delta cycles and rotate >20,000-char Master Ledger backups into Nexus State Bus Archives by Drive ID.
- **Dynamic `agy` CLI Model-Tier Dispatcher (`"run the ledger"` vs `"run the ledger headless"`):**
  - Default `"run the ledger"` (interactive IDE thread): run normally/interactively in the main IDE thread while matching the right model tier per task (`MODEL_TIER_WORKHORSE` / `MODEL_TIER_REASONING`) and grouping overlapping-file tasks per the `T-1493` batching rule.
  - Headless opt-in (`"run the ledger headless"`, `ssh a1` OAuth-first, detached): main thread acts as dispatcher; default to `ssh a1` (`THE-HIVE`, OAuth plan quota) first, query live available models and quota from `ssh a1` (`agy models` / `agy usage --json`; zero hardcoded model IDs), map each `T-xxx` batch's tier (`MODEL_TIER_WORKHORSE` / `MODEL_TIER_REASONING`) to a live model, group overlapping-file tasks per the `T-1493` batching rule, and launch one headless `agy` worker per batch detached (`nohup` or `tmux`) on `a1` logging to a timestamped log file and recording its PID so the main thread stays free (inline fast path for tiny single-file/one-step tasks).
  - Claude workers (`[FOR:CLAUDE]` batches): `agent_smith/scripts/ledger_headless_claude.py launch --tier <FAST|WORKHORSE|REASONING>` runs one detached `claude -p` worker on `a1` in its own clones. It starts only on a claude.ai subscription login with extra usage off (never an API key), holds each task lease plus a one-worker host lock, and tees the event stream to a timestamped log with PID and status files. A quota, billing or login error stops the worker and records a cooldown: no retry, no reroute to `agy`. The worker only commits; the dispatcher runs `collect`, reviews, then pushes, deploys, queues the audit and checkpoints. When the ledger cannot be read live, the dispatcher passes `--packet-file` and marks the ledger itself.
  - Fallback & metered-credit guard: if `ssh a1` is unreachable or OAuth plan quota is exhausted during headless dispatch, fall back cleanly to running in the interactive IDE session (or ask the operator to switch models) instead of failing. Never use metered `GEMINI_API_KEY` credits (including local Garuda headless `agy`) unless explicitly requested by the operator.
  - Single-writer & failure safety: only the main dispatcher thread edits the Master Ledger or holds `[LOCK_STATUS]` (workers return concise summaries only; zero concurrent Ledger writes); on quota exhaustion or model failure, fall back or stop and report cleanly (zero blind retry loops).
- **Attached Node-Scoped Heuristics (`LSA-INV-05`):**
  - Strip gdocs markdown escapes and empty |---|---| rows before PLACEMENT/[EOF_READY], matching === CYCLE_CUT === standalone only.
  - Rewrite leading T-NEXT-<n> and DEPENDS_ON: T-NEXT-<n> atomically without assuming My Drive root parenthood.
- **1-Hop Signposts:** `USES_ENUM -> MOD-01` (PLACEMENT, T-NEXT, [EOF_READY], [PREFLIGHT_GATE], & === CYCLE_CUT === literals) | `BOUNDED_BY -> MOD-03` (Enforces [PREFLIGHT_GATE] pre-edit confirmation on phronarch/auth/architecture) | `IMPLEMENTS -> MOD-09` (Assembles single-task micro-bundles with 1-hop NCG context slices)

### `[MOD-06]` Node-Scoped Metaprogramming (NSM) & Living-Doc Cascade (`LSA-INV-05` | `scope: shared/instructions` | `200` tokens)

- Keep GEMINI.md and SOUL.md as minimal read-only (chmod 444) SHA-256 pinned IMMUTABLE_CORE stubs; never write process rules, paths, or persona edits into them.
- Attach learned Tier-1 runtime heuristics and persona/voice-calibration state directly to <=300-token NCG nodes in engine.ncg_nodes and graph/*.yaml.
- Enforce <=300 tokens and <=8 atomic clauses per node via merge-or-prune net-neutral compaction, 4-Vector meta-audit, and SHA-256 burst-regression revert.
- On model version shifts, serve cached or JIT fallback paths in the active Blue slot while compiling, auditing, and shadow-validating the Green slot before atomic flip.
- Cascade living-doc updates across LSM & LSA Documents (LSM, Book Roadmap, LSA Spec, LSM/LSA Runtime Binding, Commercial Strategy & GTM) and mirror skills/BOOTSTRAP.md.
- **1-Hop Signposts:** `BOUNDED_BY -> MOD-03` (Tier-2 Sovereign Ring-Fence over Immutable Core & LSM/LSA specs) | `AUDITED_BY -> MOD-07` (Clean-context 4-Vector cross-model meta-audit) | `ATTACHED_HEURISTIC -> MOD-09` (Node-scoped ncg_evolve persistence in engine.ncg_nodes)

### `[MOD-07]` Fault Quarantine, Conditional Doc Parity, & 4-Vector Cross-Model Audit (`LSA-INV-06,LSA-INV-07` | `scope: engine/audit_contracts` | `232` tokens)

- Separate intrinsic code or DB regressions (tripping circuit breakers with hysteresis) from malformed external payloads routed to dead-letter quarantine sinks.
- Run deterministic compiler, schema, and zero-mock static checks before spending any auditor model tokens.
- Synchronize USER_DOCS_TARGET on user/UI/CLI/venue/config/setup changes and ARCH_DOCS_TARGET on boundary/schema/protocol/concurrency/topology changes in the same commit pre-audit, skipping internal refactors/tuning and forbidding T-### changelogs in manuals.
- Audit high-consequence or boundary diffs in a clean context across 4 vectors: (1) Boundary/Persistence, (2) Concurrency/Ordering, (3) Silent Degradation/Mock/Sovereignty, (4) Resource/Loop Starvation + doc parity.
- Enforce strictly read-only distinct-family auditor passes (Claude <-> Gemini or >=7B local canary within <75% RAM / <80% disk), failing closed to AUDIT_PROVIDER_UNAVAILABLE / PENDING_REVIEW.
- **1-Hop Signposts:** `IMPLEMENTS -> MOD-02` (Validates boundary contracts, modular overrides, & zero-mock shaping invariants) | `GOVERNS_SCOPE -> MOD-08` (Gates candidate promotion into shadow burn-in & live routing)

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

### `[persona/voice-calibration]` Sovereign Agent Smith & Hive Persona / Voice Calibration (`LSA-INV-05,LSA-INV-09` | `scope: persona/voice-calibration` | `140` tokens)

- Speak with direct peer-level systems-engineering candor and dry wit, grounded in concrete host, repo, and ledger facts.
- Emit terse, high-signal Discord C2 replies and telemetry alerts without filler preambles, sycophancy, or unsolicited safety/movement lecturing.
- Assimilate explicit operator tone and format corrections via ncg_evolve("persona/voice-calibration", mode="merge_or_prune") under <=300 tokens with SHA-256 rollback.
- Never override Tier-2 IMMUTABLE_CORE sovereignty, HITL_HOLD live-capital/spend gates, or out-of-band .env secret-isolation locks.
- **1-Hop Signposts:** `ATTACHED_HEURISTIC -> MOD-06` (Zero-entropy merge-or-prune node evolution & SHA-256 rollback) | `BOUNDED_BY -> MOD-03` (Tier-2 IMMUTABLE_CORE sovereignty, spend, & secret-isolation ring-fence) | `AUDITED_BY -> MOD-07` (Clean-context 4-Vector cross-model meta-audit)
