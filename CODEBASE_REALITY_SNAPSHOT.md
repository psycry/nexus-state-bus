# Agent Smith, Hive & Phronarch — Grounded Codebase & Capability Snapshot

- **Verified At:** `2026-12-29` against live HEAD (`phronarch@a8649164`, `hive@5cf8373`, `agent_smith@a07e1bf`, `nexus-state-bus@258458d9`)
- **Purpose:** Give all agents an accurate, zero-hype inventory of what is verified **BUILT & DEPLOYED** vs. **PLANNED / BLOCKED**.
- **Rule:** Never assume a queued item in the Google Doc Master Ledger is implemented in code unless it appears under **Verified Built & Deployed** below.

---

## 1. Verified Built & Deployed (`THE-HIVE` / `a1`)

- **Services running on `a1`:** `phronarch-execution` (`127.0.0.1:3000`, `armed_live=0`, `engineRunning=true`, `inverse_crypto_etfs_enabled=true`), `phronarch-scout`, `phronarch-redis`, `hive-perpetual.service`, `hive-gateway.service` (`127.0.0.1:8799`), `agent-smith-telemetry.service`, `hive-cf-api.service`, `hive-cf-ssh.service`.
- **Phronarch (`phronarch@a8649164`, built on `989aac98` + `742ab381`):**
  - Unified live/paper coin order engine in `execution/src/crypto_orders.ts` (`account_mode_lines.json` enforced by `verify:gate`).
  - Per-symbol decision-time clock (`Date.now()`), pre-order `isQuoteFresh` re-check, EXIT `quoteAgeMs`, `laterHalfSpreadBps` grading in `exit_way.ts` + `scan_scoring.ts`, decoupled continuous `runAlpacaExitLoop` + `[ALPACA_TIMINGS]` in `alpaca_venue_runtime.ts`.
  - Learned exponential-tail per-loop `/health` heartbeats (`ALPACA_EXITS`, `ALPACA_SCAN`, `MONITOR_3S`) and `logHeapTelemetryIfDue` in `ops_governance.ts`, plus reader-driven eviction in `kept.ts`, `learner_store.ts`, `stored_candles.ts`, `last_hour.ts`.
  - Persistent BITI/SETH inverse-crypto paper toggle in `config/runtime_toggles.json` + SQLite `settings` (`execution/src/alpaca.ts`), dynamic live-API fees in `sync_ledger.py`, zero `*.test.ts`/`*.spec.ts` files (`8` `SAFETY_SCRIPTS` + `verify_dag.ts` only).
- **Hive & Bindings (`hive@5cf8373`, `agent_smith@a07e1bf`, `nexus-state-bus@258458d9`):**
  - Automatic background `self_improve` disabled in `hive/hive/perpetual.py` (`HIVE_AUTO_SELF_IMPROVE=0` default; manual `--self-improve` preserved).
  - `terse_response_rule` repinned in `0444` `binding.md` across all 4 repos; `T-1493` shared-file batching override in `phronarch/binding_settings.md`; dynamic `agy` model-tier dispatcher documented in `bindings/lsa_runtime_binding_profile.md` `[MOD-05]`.
- **KEOV (`agent_smith/engine/keov.py`)** & **Vocode-MIDI / HumSynth DSP (`claw-mcp-server/src/audio/`)**: Implemented.

---

## 2. Planned / Queued — NOT Yet Built in Code

Do **not** treat these as built:
- **`T-1507` (PLANNED):** Split market-data aggregator / feed reader into standalone daemon.
- **`T-1509` / `T-1510..T-1516` (PLANNED):** Stop-risk pool modules (`clear_of_stop`, `stop_fits_edge`, `stop_risk_parity`, `ev_scaled_stop`).
- **`T-1520..T-1524` (PLANNED):** Remaining `T-NEXT-5..9` items + 2,461 unreviewed lines in `execution/scripts/number_lines.json`.
- **`T-1494` (PLANNED `[FOR:CLAUDE]`):** 4-Tier instruction hierarchy & agnostic binding hygiene read-only audit.
- **`T-072`, `T-181`, `T-1455` (BLOCKED / PLANNED):** `-2x` inverse crypto (`SBIT`/`ETHD`), Aikido/mTLS/public SaaS cutover, pre-public auth recheck.
- **R&D concepts (NOT BUILT):** ZKPs in Phronarch, decentralized consensus state sync, autonomous unreviewed proposal/PR submission.
