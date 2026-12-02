# CONTEXT_CAPSULE.md — The Hive Rolling Recovery Snapshot

- **Generated UTC:** `2026-12-02T22:44:34Z` | **Node:** `the-hive-a1` | **WAL Events:** `81440`
- **Sovereign Triad:** **Argon/Antigravity (`he/him`)** · **Gemini (`she/her`)** · **Agent Smith (`it/its`)**
- **Boot Contract (Read In Full):** `SOUL.md` (persona/rules) + `ARCHITECTURE.md` (design) + `CONTEXT_CAPSULE.md` + `HIVE_LEDGER.md`
- **Public State Bus Mirror:** `psycry/nexus-state-bus` (`main`) — `SOUL.md`, `ARCHITECTURE.md`, `CONTEXT_CAPSULE.md`, `HIVE_LEDGER.md`

## 1. Active Topology & Hardening Invariants
- **The Hive Control Plane:** `hive-gateway.service` (`127.0.0.1:8799`, loopback-only JSON-RPC) + `hive-perpetual.service` (`60s` Google Doc -> Ollama -> Git bus loop + Agent Smith `self_improve`); append-only `ledger.db` is strictly isolated from `phronarch.db`.
- **Module-P4 Runtime:** `OBSERVER` mode on loopback (`127.0.0.1:3000` API, `127.0.0.1:5173` Vite UI off by default); live RSS/Reddit scout, L2 slippage veto, round-trip fee tracking; live capital gated by `HITL_HOLD`.
- **Sovereign AI Backends:** Ollama reachable=`True` (`deepseek-coder:1.3b, qwen2.5-coder:1.5b`), OpenAI-compat configured=`False`, Gemini key=`False`, Anthropic key=`False`.

## 2. Latest Handshake & Recent Ledger Events (Last 10)
- **Latest `HIVE_PONG`:** Event `193` (`2026-11-14T19:12:23Z`, `053a641187ca2fba`): `{"classification": {"label": "code", "latency_ms": 3623, "model": "qwen2.5-coder:1.5b", "source": "ollama", "tokens": 2}, "ping": "HELLO_HIVE_BUS_CHECK", "ping_key": "b04805efba35"`
- **Latest `PROMPT_OPT`:** Event `81440` (`2026-12-02T22:44:34Z`, `f3e2071a5e1732d7`): `{"agent": "agent_smith", "candidate_updated": true, "metrics": {"generate": {"calls": 5, "fail": 0, "lat_sum": 57731, "ok": 5}, "intent": {"calls": 0, "fallback`

| ID | UTC | Node | Type | Masked Payload Summary |
|---:|---|---|---|---|
| 81440 | 2026-12-02T22:44:34Z | `local_worker` | `PROMPT_OPT` | `{"agent": "agent_smith", "candidate_updated": true, "metrics": {"generate": {"calls": 5, "fail": ...` |
| 81439 | 2026-12-02T22:44:34Z | `local_worker` | `PROVIDER_GENERATE` | `{"fallback_used": false, "latency_ms": 6799, "model": "qwen2.5-coder:1.5b", "ok": true, "prefer":...` |
| 81438 | 2026-12-02T22:44:27Z | `local_worker` | `PERSONA_REJECTED_SANITY` | `{"anchors": ["branch", "code", "hive", "ledger", "ollama", "Module-P4", "python", "rust", "smith"...` |
| 81437 | 2026-12-02T22:44:27Z | `local_worker` | `PROVIDER_GENERATE` | `{"fallback_used": false, "latency_ms": 14176, "model": "qwen2.5-coder:1.5b", "ok": true, "prefer"...` |
| 81436 | 2026-12-02T22:44:13Z | `local_worker` | `WORKTREE_TEST` | `{"branch": "hive/auto-wt-check", "ok": true, "repo": "hive"}` |
| 81435 | 2026-12-02T22:44:13Z | `local_worker` | `WORKER_VERIFY` | `{"cmd": "/bin/python3.9 -m py_compile hive/__init__.py hive/adversarial_audit.py hive/capsule.py"...` |
| 81434 | 2026-12-02T22:44:13Z | `local_worker` | `SELF_IMPROVE_ITER` | `{"agent": "agent_smith", "branch": "read_only_audit", "diff_hash": "e39721db0db9ac08", "hotspots_...` |
| 81433 | 2026-12-02T22:44:13Z | `local_worker` | `PROVIDER_GENERATE` | `{"fallback_used": false, "latency_ms": 8968, "model": "qwen2.5-coder:1.5b", "ok": true, "prefer":...` |
| 81432 | 2026-12-02T22:44:04Z | `local_worker` | `WORKER_VERIFY` | `{"cmd": "/bin/python3.9 -m py_compile hive/__init__.py hive/adversarial_audit.py hive/capsule.py"...` |
| 81431 | 2026-12-02T22:44:04Z | `local_worker` | `SELF_IMPROVE_SCAN` | `{"hotspots_found": 12, "python_files": 18, "repo": "hive", "rust_files": 0, "top_hotspot": {"deta...` |

## 3. Open Checklist & Active Milestones
- [ ] [AGENT_SMITH] **REMINDER — Configure GitHub push credentials on THE-HIVE & flip Master Ledger (`2026-11-24`):**
- Nexus State Bus — Master Ledger Status Overview • [LOCK_STATUS]: UNLOCKED • [LSA_SPEC_VERSION]: v5.3.3 (LSM v1.3 | Binding Profile v1.5 | NC

## 4. Offline / Provider-Switch Boot Commands
```bash
python3 -m hive.perpetual --boot-prompt          # Emit SOUL.md + CONTEXT_CAPSULE.md for any LLM
python3 -m hive.perpetual --ping "STATUS_CHECK"  # Verify Ollama -> WAL ledger -> Git bus sync
HIVE_OPENAI_BASE_URL=http://127.0.0.1:8080/v1 python3 -m hive.perpetual  # Local llama.cpp/vLLM
./scripts/hive-tunnel.sh ssh                     # Forward loopback :8799/:5173/:3000 cleanly
```
