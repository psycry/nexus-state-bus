# CONTEXT_CAPSULE.md — The Hive Rolling Recovery Snapshot

- **Generated UTC:** `2026-12-15T18:30:34Z` | **Node:** `the-hive-a1` | **WAL Events:** `139493`
- **Sovereign Triad:** **Argon/Antigravity (`he/him`)** · **Gemini (`she/her`)** · **Agent Smith (`it/its`)**
- **Boot Contract (Read In Full):** `SOUL.md` (persona/rules) + `ARCHITECTURE.md` (design) + `CONTEXT_CAPSULE.md` + `HIVE_LEDGER.md`
- **Public State Bus Mirror:** `psycry/nexus-state-bus` (`main`) — `SOUL.md`, `ARCHITECTURE.md`, `CONTEXT_CAPSULE.md`, `HIVE_LEDGER.md`

## 1. Active Topology & Hardening Invariants
- **The Hive Control Plane:** `hive-gateway.service` (`127.0.0.1:8799`, loopback-only JSON-RPC) + `hive-perpetual.service` (`60s` Google Doc -> Ollama -> Git bus loop + Agent Smith `self_improve`); append-only `ledger.db` is strictly isolated from `phronarch.db`.
- **Module-P4 Runtime:** `OBSERVER` mode on loopback (`127.0.0.1:3000` API, `127.0.0.1:5173` Vite UI off by default); live RSS/Reddit scout, L2 slippage veto, round-trip fee tracking; live capital gated by `HITL_HOLD`.
- **Sovereign AI Backends:** Ollama reachable=`True` (`deepseek-coder:1.3b, qwen2.5-coder:1.5b`), OpenAI-compat configured=`False`, Gemini key=`False`, Anthropic key=`False`.

## 2. Latest Handshake & Recent Ledger Events (Last 10)
- **Latest `HIVE_PONG`:** Event `193` (`2026-11-14T19:12:23Z`, `053a641187ca2fba`): `{"classification": {"label": "code", "latency_ms": 3623, "model": "qwen2.5-coder:1.5b", "source": "ollama", "tokens": 2}, "ping": "HELLO_HIVE_BUS_CHECK", "ping_key": "b04805efba35"`
- **Latest `PROMPT_OPT`:** Event `139493` (`2026-12-15T18:30:34Z`, `6fc261bd77485437`): `{"agent": "agent_smith", "candidate_updated": true, "metrics": {"generate": {"calls": 5, "fail": 0, "lat_sum": 102192, "ok": 5}, "intent": {"calls": 0, "fallbac`

| ID | UTC | Node | Type | Masked Payload Summary |
|---:|---|---|---|---|
| 139493 | 2026-12-15T18:30:34Z | `local_worker` | `PROMPT_OPT` | `{"agent": "agent_smith", "candidate_updated": true, "metrics": {"generate": {"calls": 5, "fail": ...` |
| 139492 | 2026-12-15T18:30:34Z | `local_worker` | `PROVIDER_GENERATE` | `{"fallback_used": false, "latency_ms": 9263, "model": "qwen2.5-coder:1.5b", "ok": true, "prefer":...` |
| 139491 | 2026-12-15T18:30:25Z | `local_worker` | `PERSONA_REJECTED_SANITY` | `{"anchors": ["branch", "code", "hive", "ledger", "ollama", "Module-P4", "python", "rust", "smith"...` |
| 139490 | 2026-12-15T18:30:25Z | `local_worker` | `PROVIDER_GENERATE` | `{"fallback_used": false, "latency_ms": 40436, "model": "qwen2.5-coder:1.5b", "ok": true, "prefer"...` |
| 139489 | 2026-12-15T18:29:45Z | `local_worker` | `WORKTREE_TEST` | `{"branch": "hive/auto-wt-check", "ok": true, "repo": "hive"}` |
| 139488 | 2026-12-15T18:29:44Z | `local_worker` | `WORKER_VERIFY` | `{"cmd": "/bin/python3.9 -m py_compile hive/__init__.py hive/adversarial_audit.py hive/capsule.py"...` |
| 139487 | 2026-12-15T18:29:44Z | `local_worker` | `SELF_IMPROVE_ITER` | `{"agent": "agent_smith", "branch": "read_only_audit", "diff_hash": "6e23cddec966bfbf", "hotspots_...` |
| 139486 | 2026-12-15T18:29:44Z | `local_worker` | `PROVIDER_GENERATE` | `{"fallback_used": false, "latency_ms": 18918, "model": "qwen2.5-coder:1.5b", "ok": true, "prefer"...` |
| 139485 | 2026-12-15T18:29:25Z | `local_worker` | `WORKER_VERIFY` | `{"cmd": "/bin/python3.9 -m py_compile sync_ledger.py engine/__init__.py engine/adversarial_audit....` |
| 139484 | 2026-12-15T18:29:25Z | `local_worker` | `WORKER_VERIFY` | `{"cmd": "/bin/python3.9 -m py_compile hive/__init__.py hive/adversarial_audit.py hive/capsule.py"...` |

## 3. Open Checklist & Active Milestones
- [ ] [AGENT_SMITH] **REMINDER — Configure GitHub push credentials on THE-HIVE & flip Master Ledger (`2026-11-24`):**
- Nexus State Bus — Master Ledger Status Overview • [LOCK_STATUS]: UNLOCKED • [LSA_SPEC_VERSION]: v5.4.0 (LSM v1.4 | Binding Profile v3.0 | NC

## 4. Offline / Provider-Switch Boot Commands
```bash
python3 -m hive.perpetual --boot-prompt          # Emit SOUL.md + CONTEXT_CAPSULE.md for any LLM
python3 -m hive.perpetual --ping "STATUS_CHECK"  # Verify Ollama -> WAL ledger -> Git bus sync
HIVE_OPENAI_BASE_URL=http://127.0.0.1:8080/v1 python3 -m hive.perpetual  # Local llama.cpp/vLLM
./scripts/hive-tunnel.sh ssh                     # Forward loopback :8799/:5173/:3000 cleanly
```
