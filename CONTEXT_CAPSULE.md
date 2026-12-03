# CONTEXT_CAPSULE.md — The Hive Rolling Recovery Snapshot

- **Generated UTC:** `2026-12-03T00:07:13Z` | **Node:** `the-hive-a1` | **WAL Events:** `81695`
- **Sovereign Triad:** **Argon/Antigravity (`he/him`)** · **Gemini (`she/her`)** · **Agent Smith (`it/its`)**
- **Boot Contract (Read In Full):** `SOUL.md` (persona/rules) + `ARCHITECTURE.md` (design) + `CONTEXT_CAPSULE.md` + `HIVE_LEDGER.md`
- **Public State Bus Mirror:** `psycry/nexus-state-bus` (`main`) — `SOUL.md`, `ARCHITECTURE.md`, `CONTEXT_CAPSULE.md`, `HIVE_LEDGER.md`

## 1. Active Topology & Hardening Invariants
- **The Hive Control Plane:** `hive-gateway.service` (`127.0.0.1:8799`, loopback-only JSON-RPC) + `hive-perpetual.service` (`60s` Google Doc -> Ollama -> Git bus loop + Agent Smith `self_improve`); append-only `ledger.db` is strictly isolated from `phronarch.db`.
- **Module-P4 Runtime:** `OBSERVER` mode on loopback (`127.0.0.1:3000` API, `127.0.0.1:5173` Vite UI off by default); live RSS/Reddit scout, L2 slippage veto, round-trip fee tracking; live capital gated by `HITL_HOLD`.
- **Sovereign AI Backends:** Ollama reachable=`True` (`deepseek-coder:1.3b, qwen2.5-coder:1.5b`), OpenAI-compat configured=`False`, Gemini key=`False`, Anthropic key=`False`.

## 2. Latest Handshake & Recent Ledger Events (Last 10)
- **Latest `HIVE_PONG`:** Event `193` (`2026-11-14T19:12:23Z`, `053a641187ca2fba`): `{"classification": {"label": "code", "latency_ms": 3623, "model": "qwen2.5-coder:1.5b", "source": "ollama", "tokens": 2}, "ping": "HELLO_HIVE_BUS_CHECK", "ping_key": "b04805efba35"`
- **Latest `PROMPT_OPT`:** Event `81630` (`2026-12-02T23:45:34Z`, `de34b733fc3e2a3f`): `{"agent": "agent_smith", "candidate_updated": false, "metrics": {"generate": {"calls": 5, "fail": 0, "lat_sum": 55954, "ok": 5}, "intent": {"calls": 0, "fallbac`

| ID | UTC | Node | Type | Masked Payload Summary |
|---:|---|---|---|---|
| 81695 | 2026-12-03T00:07:12Z | `control_plane` | `PERPETUAL_START` | `{"interval_s": 60}` |
| 81694 | 2026-12-03T00:07:12Z | `control_plane` | `GATEWAY_START` | `{"listen": "[IP_REDACTED]:8799"}` |
| 81693 | 2026-12-03T00:06:44Z | `agy` | `HEARTBEAT` | `{"node": "agy"}` |
| 81692 | 2026-12-03T00:06:44Z | `local_worker` | `HEARTBEAT` | `{"node": "local_worker"}` |
| 81691 | 2026-12-03T00:06:44Z | `control_plane` | `HEARTBEAT` | `{"node": "control_plane"}` |
| 81690 | 2026-12-03T00:05:43Z | `agy` | `HEARTBEAT` | `{"node": "agy"}` |
| 81689 | 2026-12-03T00:05:43Z | `local_worker` | `HEARTBEAT` | `{"node": "local_worker"}` |
| 81688 | 2026-12-03T00:05:43Z | `control_plane` | `HEARTBEAT` | `{"node": "control_plane"}` |
| 81687 | 2026-12-03T00:04:43Z | `agy` | `HEARTBEAT` | `{"node": "agy"}` |
| 81686 | 2026-12-03T00:04:43Z | `local_worker` | `HEARTBEAT` | `{"node": "local_worker"}` |

## 3. Open Checklist & Active Milestones
- [ ] [AGENT_SMITH] **REMINDER — Configure GitHub push credentials on THE-HIVE & flip Master Ledger (`2026-11-24`):**
- Nexus State Bus — Master Ledger Status Overview • [LOCK_STATUS]: UNLOCKED • [LSA_SPEC_VERSION]: v5.3.1 (LSM v1.3 | Binding Profile v1.3 | NC
- Latest Milestone Flip:** `T-054` $\rightarrow$ **`DONE`** (Completed: `T-001, T-002, T-003, T-004, T-005, T-006, T-007, T-008, T-009, T-010,

## 4. Offline / Provider-Switch Boot Commands
```bash
python3 -m hive.perpetual --boot-prompt          # Emit SOUL.md + CONTEXT_CAPSULE.md for any LLM
python3 -m hive.perpetual --ping "STATUS_CHECK"  # Verify Ollama -> WAL ledger -> Git bus sync
HIVE_OPENAI_BASE_URL=http://127.0.0.1:8080/v1 python3 -m hive.perpetual  # Local llama.cpp/vLLM
./scripts/hive-tunnel.sh ssh                     # Forward loopback :8799/:5173/:3000 cleanly
```
