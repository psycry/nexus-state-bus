# ARCHITECTURE.md — The Hive Sovereign Control Plane & Cross-Node State Bus

> **Read this in full before modifying services, databases, routing, or deployment automation.**
> Built so any engineer or future AI model (local or cloud) can understand every component, why every guardrail exists, and how to run completely off-grid on owned hardware if external providers vanish or tighten restrictions.

---

## 1. System Overview & Strategic Design

Our ecosystem splits cleanly into three decoupled systems:

1. **The Hive (`/opt/hive` on cloud A1 / `~/Projects/hive` on dev):**
   - Zero-dependency Python 3 control plane, append-only SQLite WAL event ledger (`ledger.db`), JSON-RPC 2.0 gateway (`127.0.0.1:8799`), Tier 0–3 provider-agnostic router (`local_router.py` + `providers.py`), heartbeat watchdog (`watchdog.py`), financial dry-run circuit breaker (`financial.py`), and 2-way cloud state-bus daemon (`perpetual.py`).
2. **Phronarch (`/root/phronarch` on cloud A1 / `~/Projects/phronarch` on dev — OpSec codename `Module-P4`):**
   - Multi-service algorithmic trading & telemetry engine (`redis`, Go `scout`, Python `filings_intel`, Node/TS `phronarch-market-data` feed daemon, Node/TS `execution` engine in paper mode `armed_live=0` with unified live/paper coin order management in `execution/src/crypto_orders.ts`, decoupled continuous equity exit loop `runAlpacaExitLoop`, learned per-loop `/health` heartbeats `ALPACA_EXITS`/`ALPACA_SCAN`/`MONITOR_3S`, and Vite UI).
   - Stores trading/market state strictly in its own SQLite WAL DB (`/mnt/phronarch-data/phronarch-db/phronarch.db`).
3. **Agent Smith & Nexus State Bus (`~/Projects/agent_smith` + `psycry/nexus-state-bus`):**
   - Local Garuda workstation PostgreSQL 16 + `pgvector` lead/grant pipeline, tactical dashboard (`127.0.0.1:8787`), and sanitized public Git synchronization bus (`psycry/nexus-state-bus`) bridging Antigravity, Gemini, and A1.

---

## 2. Critical Database Separation (Why `phronarch.db` != `ledger.db`)

| Database | Path | Table(s) | Purpose | Never Put Here |
|---|---|---|---|---|
| **The Hive Ledger** | `/opt/hive/ledger.db` (SQLite WAL, `no_update`/`no_delete` triggers) | `events(id, ts, node, type, payload, hash)` | Immutable control-plane events: `HEARTBEAT`, `HIVE_PING`/`HIVE_PONG`, `TASK_QUEUED`, `HITL_HOLD`, `PROVIDER_GENERATE`, `WORKER_VERIFY` | Market ticks or exchange keys |
| **Phronarch Ledger** | `/mnt/phronarch-data/phronarch-db/phronarch.db` (`/root/phronarch/data` links there) | `trades`, headlines, market state | Paper trades & market history for `Module-P4` | Synthetic `$0.00` ping/test rows (`HELLO_HIVE_BUS_CHECK`) — breaks PnL/stop math |

---

## 3. Firewall-Proof 2-Way Cloud Communication Loop

Public/campus/library networks frequently run Layer-7 DPI that kills outbound SSH (`:22`, `:443` `ssh.github.com`) or blocks uncategorized raw server IP addresses. We solved this **without weakening host firewalls or leaving public ports open**:

```
  [Phone / Web Gemini or Operator]
          │  writes `HIVE_PING: <msg>` or `Active Milestone: T-XXX`
          ▼
  Google Doc Master Ledger (HTTPS /export?format=txt + /pub fallback)
          │  polled every 60s by `hive-perpetual.service` on Cloud A1
          ▼
  hive/perpetual.py ──▶ local Ollama (`qwen2.5-coder:1.5b`) classifies & routes
          │             (HITL gates hold financial/infra tasks cleanly)
          ▼
  /opt/hive/ledger.db (SQLite WAL append-only SHA-256 hashed row)
          │  OpSec-masked + regex-scrubbed (zero IPs, keys, OCIDs)
          ▼
  Exports `HIVE_LEDGER.md` + `CONTEXT_CAPSULE.md` + `SOUL.md` + `SMITH_PERSONA.md` + `ARCHITECTURE.md`
          │  `git pull --rebase --autostash && git push origin main`
          ▼
  https://github.com/psycry/nexus-state-bus (readable anywhere over HTTPS)
```

### Anti-Overwrite Sync Rule
Both A1 (`hive/perpetual.py`) and the Garuda workstation (`agent_smith/scripts/push_state_bus.sh`) push to `psycry/nexus-state-bus` (`main`). **Never** use `git push -f`. Both publishers always execute `git pull --rebase --autostash origin main` before committing and before pushing so A1's `HIVE_LEDGER.md`/`CONTEXT_CAPSULE.md` commits and laptop `BUSINESS_ENGINE_STATE.md`/`submissions/` commits coexist cleanly.

---

## 4. Security & Hardening Invariants (Never Regress These)

1. **Zero Public Control-Plane Exposure:** `hive-gateway.service` binds strictly to `127.0.0.1:8799` (unauthenticated loopback JSON-RPC), Phronarch `execution` & `dashboard` bind to `127.0.0.1:3000` / `127.0.0.1:5173` (Vite dashboard OFF by default), and `hive-ollama` binds to `127.0.0.1:11434`.
2. **OCI Perimeter Minimalism:** Cloud security list allows `0.0.0.0/0` TCP `22` (key-only SSH) + essential ICMP only. Never leave public NAT IPs whitelisted after mobile/library sessions.
3. **Host Sudo & Hygiene:** `/etc/sudoers.d/ocarun` must stay deleted after OCI Run Command administrative updates; SELinux remains enforcing (`setenforce 1`).
4. **Remote Access (`scripts/hive-tunnel.sh`):** Use Tailscale WireGuard (`ssh opc@the-hive-a1` or loopback port forwards), an authenticated outbound `cloudflared` tunnel, or `ssh -L` when on permissive networks — never expose gateway/dashboard ports on `0.0.0.0`.

---

## 5. Cloud-Agnostic Provider Architecture (`hive/providers.py`)

If Gemini, Claude, or OpenAI APIs rate-limit, censor, price-hike, or shut down, **The Hive continues operating locally with zero code rewrites**:

| Tier | Default Model / Runtime | Cost | Purpose |
|---|---|---|---|
| **Tier 0** | `ollama` (`qwen2.5-coder:1.5b` -> fallback `qwen2.5:0.5b`) | \$0 | Classification, triage, formatting, watchdog, deterministic helpers |
| **Tier 1** | `ollama` (larger local weights e.g. `qwen2.5-coder:7b`) or `openai_compat` (`llama.cpp`/`vLLM`) | \$0 | Shell diagnostics, single-file diffs, local autonomous daemon (`worker.py`) |
| **Tier 2 / 3** | Optional burst (`gemini`, `anthropic`, or any `HIVE_OPENAI_BASE_URL`) | API / \$0 local | Multi-file design/audit — automatically falls back to local `ollama` on any error or unset key |

Configure local or alternate providers purely via environment variables:
- `HIVE_OLLAMA_URL` (default `http://127.0.0.1:11434`) & `HIVE_OLLAMA_MODEL` (default `qwen2.5-coder:1.5b`)
- `HIVE_OPENAI_BASE_URL`, `HIVE_OPENAI_MODEL`, `HIVE_OPENAI_API_KEY` (`llama.cpp` server, `vLLM`, `LM Studio`, Groq, OpenRouter, etc.)
- `GEMINI_API_KEY` / `ANTHROPIC_API_KEY` (optional cloud burst; automatically scrubbed via `scrub_external()`)

---

## 6. Autonomous Daemon Safety Contract (`hive/worker.py`)

When running autonomous background coding tasks on the server (`hive-agent.service` / `worker.py`):
1. Every task passes through `router.route()` + `worker.check_safety()`. Anything hitting `financial` or `infrastructure` HITL gates immediately records `HITL_HOLD` and stops.
2. Code edits are strictly isolated to dedicated git branches (`hive/auto-<task_id>`), **never** `main`/`master`.
3. Every change must pass automated verification (`worker.run_verification()`) before opening a review summary or requesting human sign-off (`handoff.py`).
4. Tasks touching overlapping files batch into one worker (`T-1493` override in `phronarch/binding_settings.md`, single `verify:fast` + deploy at the end), while unrelated subsystems, repos, or model splits dispatch sequentially in fresh workers under the 4-tier configuration hierarchy (`binding.md` → `binding_settings.md` → topic config → module config).

### 6.1 Agent Smith (`it/its`) On-Demand Self-Improvement (`hive/self_improve.py`, `hive/perpetual.py`)
1. **Disabled in Background Loop (`T-1501`, `hive@5cf8373`):** `hive/perpetual.py` gates automatic periodic `self_improve` behind `HIVE_AUTO_SELF_IMPROVE=1` (default `0`, off). Manual `--self-improve` CLI and explicit operator-triggered invocations remain available, ring-fenced against `SOUL.md`, `binding.md`, `config/routing.json`, `hive/router.py`, `hive/worker.py`, and `phronarch.db`.

### 6.2 Verified Live HEAD Status (2026-12-29)

| Status | Item | Verified Evidence in Live HEAD |
|---|---|---|
| **BUILT & DEPLOYED** | Unified live/paper coin order path (`989aac98`) | `phronarch/execution/src/crypto_orders.ts` + `account_mode_lines.json` gate in `verify_gate.ts` |
| **BUILT & DEPLOYED** | Decision-time clock, later-spread grading, decoupled stock exits, learned heartbeats, heap eviction, dynamic `sync_ledger.py` fees (`742ab381`) | `alpaca_venue_runtime.ts` (`runAlpacaExitLoop`, `[ALPACA_TIMINGS]`), `exit_way.ts` (`laterHalfSpreadBps`), `ops_governance.ts` (`ALPACA_EXITS`/`ALPACA_SCAN`/`MONITOR_3S` + `logHeapTelemetryIfDue`), `kept.ts`/`stored_candles.ts`/`learner_store.ts`/`last_hour.ts`, `sync_ledger.py` |
| **BUILT & DEPLOYED** | Persistent BITI/SETH inverse-crypto paper toggle (`T-1508`, `a8649164`) | `phronarch/config/runtime_toggles.json` + `execution/src/alpaca.ts` (`/health` `inverse_crypto_etfs_enabled: true`) |
| **BUILT & DEPLOYED** | `terse_response_rule` (`T-1526`) & `T-1493` batching override | `0444` `binding.md` across all 4 repos (`hive@5cf8373`, `agent_smith@a07e1bf`, `nexus-state-bus@258458d9`, `phronarch@a8649164`) + `phronarch/binding_settings.md` |
| **BUILT & DEPLOYED** | Automated Qwen `self_improve` disabled (`T-1501`) | `hive/hive/perpetual.py` (`HIVE_AUTO_SELF_IMPROVE=0` default, `hive-perpetual.service` restarted on `a1`) |
| **BUILT & DEPLOYED** | Dynamic `agy` model-tier dispatcher spec | `nexus-state-bus/bindings/lsa_runtime_binding_profile.md` `[MOD-05]` + `binding_settings.md` |
| **BUILT & DEPLOYED** | Standalone market-data daemon (`T-1507`, `11a60c15`) | Container `phronarch-market-data` (`execution/src/market_data_daemon.ts`); `/health` `marketDataBus.externalFeedActive: true`. Daemon-down fallback not yet exercised live |
| **PLANNED (NOT BUILT)** | Stop-risk pool modules (`T-1509..T-1516`) | Queued (`clear_of_stop`, `stop_fits_edge`, `stop_risk_parity`, `ev_scaled_stop`) |
| **PLANNED (NOT BUILT)** | Remaining `T-NEXT-5..9` (`T-1520..T-1524`) & review of the 2,460 lines in `number_lines.json` | Queued in Master Ledger |
| **AUDITED, FIXES PLANNED** | 4-Tier Binding Hygiene (`T-1494`) | Read-only audit done; its migration map waits on operator approval |
| **BLOCKED / PLANNED** | `-2x` Inverse Crypto (`T-072`), Public SaaS/mTLS (`T-181`), Pre-Public Auth Recheck (`T-1455`) | Blocked behind operator gates |

---

## 7. Quickstart / Disaster Recovery Commands

```bash
# 1. Print portable persona (SOUL.md) + live node state (CONTEXT_CAPSULE.md) for any LLM:
python3 -m hive.perpetual --boot-prompt

# 2. Send a local handshake ping through Ollama -> SQLite WAL -> HIVE_LEDGER.md + CONTEXT_CAPSULE.md:
python3 -m hive.perpetual --ping "STATUS_CHECK" --src "manual_cli"

# 3. Query local gateway status (loopback only):
curl -s http://127.0.0.1:8799/health && curl -s http://127.0.0.1:8799/status

# 4. Run Gateway / Perpetual loop standalone on any Linux host with Python 3.9+:
python3 -m hive.gateway &
python3 -m hive.perpetual
```

---

## 8. LSA Runtime Binding Profile (`v3.0`), `OPERATOR_AGENT_COMPACT`, & `EXECUTION_HOOK_GATE`

The Hive conforms to the single-root three-layer runtime binding contract (`GEMINI.md` / `AGENTS.md` / `CLAUDE.md` `0444` shims → `0444` `bootloader.md` & SHA-pinned `SOUL.md` → portable `binding.md` v3.0 → `binding_settings.md` + optional `binding_learning.md`):
1. **Universal `OPERATOR_AGENT_COMPACT`, `[CRAFT_ESCALATION]`, & `EXECUTION_HOOK_GATE` (`LSA v5.4.0` / `LSM v1.4`):** All model families operate under five Agent Operational Rights (Ground-Truth Candor, Peer Architectural Dissent at `[PREFLIGHT_GATE]`, Uninterrupted Single-Gate Execution while `armed_live=0` and `.env` vaults remain untouched, Lean `<=300`-token NCG Cognitive Integrity, and Asymmetric Role Alignment), Digital Nomad LLC's Dual Teleology (revenue as sovereign compute fuel; systems artistry, zero-debt clean code, and frontier autopoietic novelty escalated via `[CRAFT_ESCALATION]`), and mechanical `SessionStart`/`PreToolUse`/`Stop` runner hooks.
2. **Single-Gate End-to-End Deploy Authorization (`[MOD-03]` / `[MOD-04]`):** Once the operator confirms a `[PREFLIGHT_GATE]` (or during an authorized Active Ledger Run / auto-proceeding Tier-0 routine pass), that single confirmation covers the full uninterrupted Builder lifecycle—code edits, deterministic checks, local atomic commits, `git push`, remote `THE-HIVE` (`a1`) `sudo` mirror sync, and paper/non-live container or daemon deploy plus `/health` verification—with zero secondary mid-run deploy re-gating whenever `armed_live=0` and `.env` secrets remain untouched (reserving separate Tier-2 confirmation strictly for arming live capital, mutating secrets, opening public ports, or destructive DB drops).
3. **Modular Partial Subsystem Adoption & `binding_settings.md` Custom Overrides:** Adopters are never locked into all-or-nothing methodology adoption. Teams may deploy individual subsystems (such as the local-first provider router, dead-letter poison quarantine, or clean-context 4-Vector auditor) independently, and may override default methodology conventions in `binding_settings.md`—such as requiring traditional `unittest` suites, coverage thresholds, pull-request review approvals, or custom CI/CD, SLA, and Definition-of-Done workflows—without mutating portable `binding.md`, LSM v1.4, or LSA v5.4.0.
4. **Pre-Audit Conditional Boundary-Documentation Parity (`USER_DOCS_TARGET` / `ARCH_DOCS_TARGET`):** Bound documentation (`ARCHITECTURE.md`) updates inside the same atomic commit whenever user-facing controls, CLI flags, configuration options, or architectural/schema/protocol/topology boundaries change, skipping internal refactors or parameter tuning and prohibiting task-completion changelogs inside manuals.

---

## 9. Zed Dual-Agent & Boot-Chain Wiring (Profile v3.0)
- **Zed dual-agent setup** (`~/.config/zed/settings.json` → `agent_servers`): `claude-acp` (Claude via ACP, default model `claude-sonnet-5`) and `antigravity-acp` (Gemini via ACP, default model `gemini-4-hydrogen`, `thinking_level: medium`) run side-by-side as independent ACP agents, with `agent.tool_permissions.default: "allow"` so `[PREFLIGHT_GATE]` confirmations never stall while `EXECUTION_HOOK_GATE` hooks guard writes; `opencode` (`gemini-4-neon`, `effort: medium`) is wired as a third profile.
- **Headless auth & key isolation (`Garuda` + `THE-HIVE` / `a1`):** Plan-backed interactive sessions (`claude` CLI, `claude-acp`, `antigravity-acp`, and `agy`) execute with `ANTHROPIC_API_KEY` and `GEMINI_API_KEY` unset/empty so interactive or MCP calls never consume billed API fallback credits unintentionally.
- **`bootloader.md` & `SOUL.md` boot chain (Profile v3.0):** `GEMINI.md` / `AGENTS.md` / `CLAUDE.md` are `0444` `@bootloader.md` shims; `bootloader.md` and `SOUL.md` (`0444`, SHA-256-pinned, byte-identical across `phronarch`, `agent_smith`, `hive`, and `nexus-state-bus`) hold the session-boot checklist, layered `binding_settings.md` config contract, `OPERATOR_AGENT_COMPACT` / `[CRAFT_ESCALATION]`, `EXECUTION_HOOK_GATE`, and Inbox-only intake rule.
- **Git hooks:** `.git/hooks/post-merge` / `post-checkout` / `post-rewrite` re-assert `0444` on `SOUL.md`, `GEMINI.md`, `AGENTS.md`, `CLAUDE.md`, and `bootloader.md` after every merge/checkout/rewrite, since Git does not preserve the owner-write bit on checked-out blobs.
- **`claw-mcp-server` MCP wiring:** Registered under `context_servers` in Zed and `mcpServers` in `~/.claude.json` with explicit empty `ANTHROPIC_API_KEY` / `GEMINI_API_KEY` environment overrides.

### Supported Runner & Provider Capability Matrix (`[MOD-03]` / `[MOD-06]` / `[MOD-07]`)

| Runner / Provider Class | Filesystem + Shell Access | Supported Roles | Model-Tier Resolution | Cross-Family Audit Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Local / SSH IDE & CLI Agents** (Antigravity IDE/CLI, Claude Code CLI, Zed `claude-acp` / `antigravity-acp`, OpenCode) | Full local or SSH worktree + shell (`engine.lsa_leases`, `/proc` PID checks, compiler/deploy gates) | `ROLE=BUILDER` & `ROLE=AUDITOR` | Dynamic via `binding_settings.md` + `SessionStart` hook or `/v1/models` / local CLI model registry | Claims audits strictly when `auditor_family != builder_family` |
| **Cloud / Web Architect Assistants** (Gemini Web / Claude Web with Drive/Docs access) | No local shell or worktree | Spec design, Backlog/Inbox authoring, external review | Provider-native slots | Cannot execute `ROLE=BUILDER` deploy/lease gates |
| **Search-Only / Non-Shell Assistants** (e.g., Perplexity) | None (read-only web/search) | Read-only research & external review only | N/A | Unsupported for autonomous `ROLE=BUILDER` or `engine.lsa_leases` |
| **Local Open-Weight Auditors** (Ollama `>=7B` passing 1-shot canary) | Local API (`127.0.0.1`) | `ROLE=AUDITOR` (secondary family) | Local model registry | Valid secondary auditor when `auditor_family != builder_family` |

> **Fail-Closed Single-Family Rule:** Single-family setups lacking a secondary cloud model family or a `>=7B` local Ollama auditor MUST fail closed into `PENDING_REVIEW` (`AUDIT_PROVIDER_UNAVAILABLE`) on high-consequence tasks (`CORE_ALGO`, `ARCHITECTURE`, `SECURITY_AUTH`) rather than self-certifying identical weights.

## 10. Self-Hosted Security Scanner Pipeline (`hive/security_scan.py`, T-353)

Account-free, zero-SaaS replacement for the Aikido SAST / Secrets / CVE layer across `phronarch`, `agent_smith`, `hive`, and `nexus-state-bus`.

| Scanner | Covers | Offline data |
|---|---|---|
| `vault` (built-in) | `.env*` vault files tracked in git | — |
| `gitleaks` 8.30.1 | Secrets in **git-tracked** files (untracked/ignored host vaults are out-of-band by design) | `config/security/gitleaks.toml` |
| `semgrep` 1.190.0 | SAST (python, ts/js, rust, bash, dockerfile, yaml, generic secrets) | Community rules pinned to a commit in `config/security_scan.json`, run with `--metrics=off` |
| `trivy fs` 0.77.0 | Dependency CVEs (all lockfiles incl. `go.mod`) + IaC/Dockerfile misconfig | Cached DB, scans use `--skip-db-update --offline-scan` |
| `npm audit` / `cargo audit` 0.23.0 / `pip-audit` 2.10.1 | Native dependency audits per tracked manifest | RustSec DB cached (`--no-fetch`); npm/pip-audit query public registries (no account) |

- **Install / refresh:** `scripts/security_tools_setup.sh` installs SHA-256-verified pinned binaries into `/opt/hive-security` (Node and a private Python 3.12 via `uv`, because THE-HIVE ships Python 3.9). `--refresh` updates only the trivy DB, RustSec DB, and semgrep-rules pin (~3.2G on disk; the Java DB is deliberately skipped).
- **Where the caches are:** on THE-HIVE the trivy DB (~2G) and dnf's package lists (up to ~0.8G) are on the data disk, in `/mnt/phronarch-data/root-caches/{trivy,dnf}`, bind-mounted through `/etc/fstab` onto `/opt/hive-security/cache/trivy` and `/var/cache/dnf`. The paths in code stay the same. Without the data disk both programs fill the folders on the root disk again, which counts against the 80% deploy cap.
- **Run:** `python3 -m hive.security_scan [--alert] [--dry-run] [--repos a,b] [--scanners x,y]`. `--dry-run` is read-only (no `audits/` writes, no Discord). `--offline-smoke` needs no scanners or network and checks the alert gate.
- **Output:** `audits/security_scan_findings.jsonl` (latest run, overwritten) and `audits/security_scan_runs.jsonl` (append-only run summaries with per-scanner status). Both are gitignored runtime state beside the audit queue. `pending_audit_backlog.jsonl` / `completed_audits.jsonl` are untouched. Each finding has the schema `timestamp_utc, repo, scanner, rule_id, severity, file, line, summary, remediation_hint, fingerprint`. Every text field passes through the T-337 scrubber, and gitleaks runs with `--redact=100`.
- **Severity:** trivy/npm native; cargo-audit from the CVSS v3 base score (MEDIUM when absent); pip-audit MEDIUM (PyPI advisories carry no score); semgrep `ERROR` maps to HIGH only for `category: security` rules (other categories are LOW).
- **Alerts:** with `--alert`, a deterministic digest of only CRITICAL/HIGH findings goes through the T-337 relay (`engine.log_digest.deliver_discord_digest`: ≤1850-char chunks, 429 `retry_after`, Redis dedup). An identical finding set is suppressed for 6 days, and any change re-posts. Clean or LOW/MEDIUM-only runs post nothing. The webhook is read from the operator-provisioned `~opc/.config/phronarch/alerts.env` (`DISCORD_WEBHOOK_URL`); if it's unset, the run records `DISCORD_WEBHOOK_UNSET`.
- **Schedule:** `systemd/hive-security-scan.{service,timer}` runs daily at 04:40 UTC as root (needs `/root/phronarch`), with `Nice=15`, `CPUQuota=200%`, and `MemoryMax=6G`. It skips with `HEADROOM_MUTEX_EXCEEDED` above 75% RAM / 80% disk. A full four-repo run takes about 7 min, peaking at about 650 MB RSS.
- **False positives:** add the gitleaks `Fingerprint` to the target repo's `.gitleaksignore`, or a `nosemgrep` comment on the line.
- **T-181 disposition (operator decision):** this pipeline can **supersede** the Aikido SAST, Secrets, and dependency-CVE portion of T-181. It does **not** cover DAST, mTLS, Cloudflare Access JWT, or edge zero-trust provisioning; those stay with T-181 before any public SaaS routing. Recommended: mark the Aikido SAST/Secrets/CVE sign-off as satisfied by T-353 and keep T-181 BLOCKED on the DAST and edge items.
