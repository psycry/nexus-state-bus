# Phronarch `T-109` Implementation Plan (`v2.3` — Operator Locked)

- **Task:** `T-109` — Smart-Money Long-Form Conviction Sleeve, Hybrid Custody, Sleeve Circuit Breakers & Attribution UI
- **Status:** `APPROVED_LOCKED_V2.3` (`READY_FOR_PHASED_EXECUTION` starting at `Phase A0: T-090`)
- **Signed Off By:** `[OPERATOR_PSYCRY]` (`2026-11-28`)
- **Pre-Execution Audit By:** `[ANTIGRAVITY_IDE]` (**Gemini 4 Carbon (High)** — `2026-11-28`, full report in `psycry/nexus-state-bus/submissions/T-109_PRE_EXECUTION_AUDIT.md`)
- **Canonical Ledger:** `1WHt9j9CvMB2kSUgJRuQPahVKM0rFwT-7VwKTXkK5DOs`

---

## 1. Locked Architectural & Risk Decisions (`R1–R8`)

All builders (`[ANTIGRAVITY_IDE]`, `[AGY_A1]`, `[AGENT_SMITH]`) MUST treat `R1–R8` as immutable boundary contracts when implementing `T-090..T-109`:

### `R1` — 4-Tier Bankroll Calibration & RTH Fractional `day` Limit Execution
Replaces uncalibrated `$250` tranche floors and whole-share rounding below `$10,000` equity so `T-109` operates cleanly on starter accounts (`PA3EWBDW6` `$99.97` baseline) and scales automatically with bankroll (`T-094` / `T-102`):

| Tier | Account Equity | `smart_money_long` Cap | Single-Ticker Cap | Min Tranche Floor | Order & Sub-Lot Splitting Rule |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1 (Micro)** | `< $500` (`$100` starter) | `30%` (`$30`) | `max(10%, $5.00)` (`$10`, max 3 slots) | `max($5.00, 20% of target)` | **RTH `day` Fractional `limit`** (`qty` to 6 decimals); **no multi-sleeve split** if order `< $10.00` (route 100% to top qualifying sleeve). |
| **Tier 2 (Small)** | `$500 – $2,499` | `30%` (`$150–$750`) | `8%` (`$40–$200`, 4–6 slots) | `max($25.00, 20% of target)` | **RTH `day` Fractional `limit`**; multi-sleeve split allowed only if each sub-lot `>= $15.00`. |
| **Tier 3 (Growth)** | `$2,500 – $9,999` | `30%` (`$750–$3,000`) | `6%` (`$150–$600`, 6–10 slots) | `max($100.00, 20% of target)` | **RTH `day` Fractional `limit`**; multi-sleeve split allowed if each sub-lot `>= $50.00`. |
| **Tier 4 (Scale)** | `>= $10,000` | `30%` | `6%` (`>= $600`) | `max($250.00, 20% of target)` | **Whole-share rounding** (`Math.floor`), remainder assigned to highest-priority sleeve (`v2.2` institutional default). |

- **Fractional RTH Limit Upgrade (`execution/src/alpaca.ts`):** Refactor `AlpacaClient.submitLimitOrder` so `fractionable === true` equities submit `type: 'limit'`, `time_in_force: 'day'`, `extended_hours: false`, `qty: Number((notionalUsd / limitPrice).toFixed(6))` during RTH instead of flooring to `0` whole shares or crossing the spread with market orders. Keep whole-share rounding strictly for `fractionable === false` tickers (`BITI`, `SETH`, non-fractionable small-caps) or Tier 4 (`>= $10,000`).
- **Liquidity Floor & Dual Shadow Series:** Enforce **`price > $5.00`** and **`20d ADDV >= $5,000,000`** across all tiers (upgrading `execution/src/dynamic_universe.ts` from share-count volume to dollar ADDV). During the **60-day `smart_money_shadow` burn-in**, record shadow performance at both **actual paper bankroll (`$100` Tier 1)** and **normalized `$10,000` Tier 4 notional**.

### `R2` — FIFO-Safe Sleeve Splitting & Long-Term Ticker Mutex
Because Alpaca Clearing applies account-wide **FIFO per symbol**:
1. **No Short/Long Sleeve Co-Holding:** Never split or co-hold the same ticker simultaneously across short-horizon (`micro` / `normal`) and long-horizon (`long_term` / `smart_money_long`) sleeves in live execution — otherwise a 2-day `normal` exit liquidates older LTCG shares under FIFO and risks IRS §1091 wash sales within ±30 days.
2. **Routing Rule:** Live multi-sleeve splitting is permitted only between compatible long-horizon sleeves (`long_term` + `smart_money_long`, when each sub-lot meets Tier minimums). When a `normal` setup also qualifies for live `smart_money_long`, route **100% up to the single-ticker cap into `smart_money_long`** and immediately engage the **Long-Term Ticker Mutex** (blocking all `micro`/`normal` churn until zero `long_term`/`smart_money_long` lots remain on that ticker, plus `T-101`'s 30-day wash-sale cooldown if closed at a realized loss).

### `R3` — Two-Tier Dashboard Control Precedence (`T-103` + `T-109`) & `/liquidate-all` Fix
1. **Global Header Bar (`T-103` 4 Master Controls Only in `execution/dashboard/src/App.tsx`):**
   - `Engine: RUNNING / PAUSED` (`EXECUTION_ENABLED` master switch; Scout, WebSockets, Redis sync, and UI stay live).
   - `Hold Buying` (global soft drain; blocks new automated entries across Crypto + all Equity sleeves while keeping 3s/45s exit monitors active).
   - `Liquidate All Positions` (**Bug Fix in `execution/src/index.ts:4626`:** unify Crypto + Alpaca liquidation with confirmation scope: `Automated Sleeves Only — Preserve MANUAL_LOCK (Default)` vs. `Liquidate Everything Including MANUAL_LOCK`).
   - `Environment: OBSERVER / LIVE` (gated behind `T-071` / `T-060` readiness gates; OBSERVER `Baseline Seed` refresh folds in simulation circuit-breaker reset without touching LIVE equity state).
2. **Precedence Law:** `Engine: PAUSED` overrides all sleeves to `PAUSED`; `Global Hold Buying` clamps `ACTIVE` sleeves down to `DRAIN` while preserving stricter `HALT` on any sleeve set to `HALT`. Strip legacy `Safe / Auto / Focus` regime/concentration buttons.
3. **Scoped Sleeve & Custody Controls:** Mount per-sleeve `ACTIVE / DRAIN / HALT` toggles (with optional auto-resume timers) inside the **Sleeve Attribution Panel**, and mount `Buy / Hold (MANUAL_LOCK) / Sell / Auto` custody actions per-row inside the **Alpaca Positions Panel** and **Stock Drawer (`T-112`)**. Promoting `MANUAL_LOCK -> AUTO` runs pre-flight risk checks (warning if ticker fails bearish insider veto, spread cap, or earnings blackout) and splits P&L attribution at `handoff_price` / `handoff_ts_utc`.

### `R4` — Orthogonal `strategy_lane × sleeve` & `T-074` Horizon Separation
1. **Two Orthogonal Axes in `T-106` `StrategyCore`:**
   - `strategy_lane` (*alpha entry thesis*): `CORE_REGIME`, `CATALYST_SWING`, `DIP_SWING`, `INVERSE_HEDGE`, `MANUAL_DISCRETIONARY`.
   - `sleeve` (*holding horizon, stop profile & custody envelope*): `micro`, `normal`, `long_term`, `smart_money_long`, `manual`, `smart_money_shadow`.
2. **No Horizon Pollution in `T-074`:** Keep `T-109`'s Form 4 / 13F / 13D `S(i,t)` **out** of `T-074`'s 1m/15m markout EWMA bandit (`execution/src/adaptive_edges.ts`). `W(f,t)` adapts on its own Bayesian-shrunk (`k = 12`) rolling `3m / 6m / 12m` GICS sector-relative Information Ratio checkpoints (with 12-month inactivity decay and `0.0` floor below `IR_min`), whereas `T-107` Directive 4's real-time **SEC 8-K corporate shock** feed votes in `T-074` (`CATALYST_SWING` / `normal` sleeve).
3. **Hard Sizing Clamp:** Compute `core_mult = composeAutoMultiplier(..., 0.40, 1.85)` and apply `smart_money_boost` (`1.15x–1.50x`) strictly to the `smart_money_long` notional, bounded by `min(singleTickerCapUsd, sleeveRemainingCapUsd, settledCashOnlyUsd - reservedCashFloorUsd)`.

### `R5` — Rule-9-Compliant SQLite Schemas, Immutable Tax-Lot Dates & Crypto Boundary Isolation
1. **New SQLite Tables (`execution/src/db.ts`):** Graduate Alpaca tracking out of `settings` JSON blobs into:
   - `equity_sub_lots` (`id`, `symbol`, `sleeve`, `strategy_lane`, `custody_mode`, `qty`, `reserved_qty`, `cost_basis_price`, `tax_lot_acquired_at_utc`, `sleeve_anchor_price`, `sleeve_entered_at_utc`, `session_date_et`, `synthetic_stop_price`, `peak_price`, `filing_score_at_entry`, `status`, `git_sha`, `deploy_ts`, `environment`)
   - `equity_sub_lot_events` (immutable audit trail of splits, promotions, downgrades, corporate-action adjustments, and `MANUAL_LOCK <-> AUTO` handoffs, with `environment`)
   - `sleeve_controls` (`sleeve`, `mode`, `auto_resume_at_utc`, `updated_by`, `reason`, `updated_at_utc`, `environment`)
   - `corporate_actions_applied` (`ca_id`, `symbol`, `ca_type`, `ex_date_et`, `old_rate`, `new_rate`, `applied_at_utc`, `environment`)
2. **Rule 9 Schema Verification:** Register all 4 new tables plus existing `edge_weights` and `edge_candidates` (remediating their missing `environment` columns) and all `filings_intel.db` tables in automated post-migration schema verification & auto-remediation (`db.ts` + `agent_smith/engine/env_lock.py`; also deduplicate `WorkforceTask.environment` in `agent_smith/engine/models.py:65`).
3. **Promotion / Downgrade Invariant:** Promoting `normal -> smart_money_long` or downgrading `smart_money_long -> normal` **never mutates `tax_lot_acquired_at_utc` or `cost_basis_price`** (preserving accrued LTCG holding days), updating only `sleeve`, `sleeve_anchor_price`, `sleeve_entered_at_utc`, and ratcheting `synthetic_stop_price`.
4. **Hermetic Crypto Boundary:** Scope all `T-109` sub-lots, mutexes, cash-only guards, reconcilers, and `filings_intel` scores strictly behind `MarketProfile.assetClass === 'US_EQUITY'` (`AlpacaExecutionPort`, validated by `/^[A-Z]{1,5}$/`). Crypto simulation and Coinbase/Kraken execution remain 100% isolated on `trades` and `live_exec.ts`.

### `R6` — `T-101` Daily Kill-Switch Exemption & Synthetic `reserved_qty` Stops
1. **Protect LTCG Lots on Market Dips:** `T-101` Directive 1's broker-level daily loss kill-switch (`equity` vs `last_equity`) **exempts `long_term`, `smart_money_long`, and `MANUAL_LOCK` sub-lots** from automatic intraday liquidation — flattening only intraday/swing `micro` and `normal` lots while switching `smart_money_long` to `DRAIN`.
2. **Avoid `held_for_orders` & Fractional `gtc` Rejections:** Because Alpaca rejects `gtc` on fractional orders (`day` TIF only) and locks symbol-wide `qty_available`, manage per-sleeve stops synthetically via `equity_sub_lots.reserved_qty` + RTH spread-guarded marketable limits whenever fractional multi-day or multi-sleeve/`MANUAL_LOCK` lots exist on a ticker.

### `R7` — Shared SEC EDGAR Redis Rate Governor (`6 req/s` Aggregate Cap)
Coordinate `T-109` (`filings_intel` Form 4 / 13F / 13D) and `T-107` Directive 4 (`phronarch-scout` 8-K stream) behind a **shared Redis token bucket (`phronarch:ratelimit:sec_edgar`, max `6 req/sec` total across `THE-HIVE` — `4 req/s` Python sidecar + `2 req/s` Go scout)** and a single `.env` variable `SEC_EDGAR_USER_AGENT="DigitalNomadLLC-Phronarch/2.3 (jasperland@proton.me)"` (stored out-of-band per Rule 14; fail closed on startup if unset).

### `R8` — `adjustment=all` SIP Backfill, Concentrated 13F Pre-Filter, Clean Form 4 Rules & WAL Hygiene
1. **Historical Split/Dividend Adjustment:** Query daily `1Day` bars for 3–5 yr `W(f,t)` IR scoring with **`adjustment=all`** and `feed=sip` (`end <= now - 16m`, free on Alpaca Basic) cached in `filings_intel.db`.
2. **13F Pre-Filter (Anti-HFT/Market-Maker Bloat):** Strip `<putCall>` option rows and `PRN` debt; score only managers with **`10 <= common_equity_holdings <= 100`**, **top-10 weight `>= 35%`**, and **quarterly turnover `<= 50%`** (`~150–300` concentrated funds).
3. **Zero-Cost Point-in-Time `cusip_cik_ticker_map`:** Build from SEC quarterly Form 13F Official Lists + SEC `submissions/CIK*.json` (`tickers` + `formerNames`) + batched OpenFIGI (`100 CUSIPs/req`), retaining delisted/merged terminal prices to prevent survivorship bias, and deduplicating `10%+` owners across Form 4 / 13D / 13F within 90 days.
4. **Form 4 Precision Filter:** Bullish open-market buys strictly require `transactionCode == 'P'`, `acquiredDisposedCode == 'A'`, `<aff10b5One> != 1`, and notional `>= $10,000` (aggregated by `filer_cik × issuer_cik × transaction_date`). Bearish insider veto requires `transactionCode == 'S'`, `<aff10b5One> != 1`, no tax-withholding/sell-to-cover footnote, `>= 10%` holdings reduction, and `>= 3` distinct officers/directors within `30d`.
5. **SQLite & Redis Persistence Hygiene:** Set `PRAGMA busy_timeout = 5000` + `journal_mode = WAL` on both `phronarch.db` and `/mnt/phronarch-data/filings_intel.db`; add `ioredis` + `REDIS_URL=redis://redis:6379` to `phronarch-execution` and `--appendonly yes` backed by `/mnt/phronarch-data/redis` to `phronarch-redis` (`phronarch:filings:score:<SYM>` `36h` TTL, fail-open to `1.0x`).

---

## 2. Locked Phased Build & Execution Order (`Phase A -> Phase D`)

Per Rule 11 & Rule 13, each individual task flip and phase completion (`[PHASE_A_DONE]`, `[PHASE_B_DONE]`, `[PHASE_C_DONE]`) MUST emit a 3-line `VERIFY` footer and sync immediately to both `psycry/nexus-state-bus` and the Google Doc Master Ledger while renewing the 30-minute UTC lock TTL.

### Phase A — Mandatory Infrastructure, UTC & Hexagonal Core Prerequisites
1. **`Phase A0 — T-090` (HARD BLOCKER FIRST; parallel `T-093` SSH-over-443):**
   - Expand storage on `THE-HIVE` (`/` is currently **94% full / `2.1 GB` free**) by attaching/mounting `/mnt/phronarch-data` from the unallocated `103 GB` Always-Free OCI Block Volume pool, provisioning the Always-Free OCI Object Storage bucket (`24 GB` watermark), wiring daily `sqlite3 .backup` + `pg_dump -Fc` -> `zstd` -> `rclone` backups, and verifying dry-run restore.
2. **`Phase A1 — T-091` (100% UTC & Dynamic `/v2/clock` + `/v2/calendar` Session Bounds):**
   - Replace all hardcoded `09:30 / 11:30 / 14:00 / 15:00 / 15:45 / 16:00 ET` constants in `alpaca.ts` / `quant_edges.ts` / `index.ts` with dynamic relative UTC offsets from `/v2/clock` & `/v2/calendar`, block entries 45m before early/holiday closes, stream pre-migration `zstd` backup to OCI Object Storage, normalize all historical SQLite/Postgres timestamps to UTC + `session_date_et`, and verify 100% join parity.
3. **`Phase A2 — T-092` -> `T-106` (Dynamic Venue Discovery, Hexagonal Ports & Execution Redis Wiring):**
   - Wire live fee/min-notional discovery (`T-092`), extract venue-agnostic `StrategyCore`, `MarketDataPort`, `ExecutionPort`, `MarketProfile`, and `UniverseScanner<T>` (`T-106`), and wire `ioredis` + persistent Redis AOF (`/mnt/phronarch-data/redis`).
4. **`Phase A3 — T-094` + `T-095` + `T-097` (Bankroll Slot Tiers, Cash T+1 Allocator & HWM Breaker):**
   - Implement bankroll-tiered slots & correlation cluster caps (`T-094`), dynamic `/v2/account` Cash vs. Margin detection + 2-bucket T+1 settled-cash water-level allocator (`T-095`), and intraday/7d HWM circuit breaker + ATR sizing (`T-097`).
5. **`Phase A4 — T-099` + `T-101` + `T-103` (Unified Corporate-Action Reconciler, Wash-Sale/Stop Guards & 4-Control UI):**
   - Implement idempotent `client_order_id`s, stale-quote gates, and the unified `VACUUM INTO` -> `/v2/corporate_actions/announcements` -> open-order -> `MANUAL_LOCK` startup reconciler (`T-099`), 30-day `wash_sale_ledger` + LTCG-exempt daily loss kill-switch (`T-101`), and the 4-control global master bar + unified Crypto/Alpaca `/liquidate-all` fix (`T-103`).

### Phase B — `T-109` Decoupled SEC Filing Sidecar & 3–5 Year Backfill
1. Scaffold Python sidecar (`filings_intel/`) writing exclusively to `/mnt/phronarch-data/filings_intel.db` (WAL mode, `busy_timeout=5000`, Rule 9 `environment` column).
2. Implement shared Redis SEC EDGAR token-bucket rate limiter (`6 req/s` cap) + `SEC_EDGAR_USER_AGENT` check.
3. Build point-in-time `cusip_cik_ticker_map`, Form 4 / concentrated 13F-HR & 13F-HR/A / Schedule 13D XML parsers (`filing_timestamp -> next_rth_open_utc`), 90-day `10%+` owner deduplication, and 3–5 yr `adjustment=all` GICS sector-relative `3m/6m/12m` Bayesian IR `W(f,t)` scorer.
4. Publish daily `S(i,t)`, bearish insider veto flags, and filer metadata to Redis (`phronarch:filings:score:<SYM>`, `36h` TTL, fail-open to `1.0x`), and verify backfill parity & disk footprint on `THE-HIVE`.

### Phase C — `T-109` Virtual Sub-Lots, Sleeve Circuit Breakers, Hybrid Custody & Attribution UI
1. Migrate `phronarch.db` (`equity_sub_lots`, `equity_sub_lot_events`, `sleeve_controls`, `corporate_actions_applied`, plus `environment` column remediation on `edge_weights` & `edge_candidates`) and run Rule 9 post-migration schema verification.
2. Implement `R1` 4-Tier fractional RTH `day` limit routing, `R2` FIFO-Safe Sleeve Exclusivity & Long-Term Ticker Mutex, `R5` `normal <-> smart_money_long` promotion/downgrade preserving `tax_lot_acquired_at_utc`, synthetic `reserved_qty` trailing stops, and `ACTIVE / DRAIN / HALT` + `Buy / Hold / Sell / Auto` backend endpoints.
3. Ship the **Sleeve Attribution Panel**, per-position sleeve/S(i,t)/FIFO-lock/bearish-veto badges, expandable filing/`W(f,t)` inspector, and hybrid custody controls in `execution/dashboard/src/App.tsx` with `smart_money_long` locked into **`smart_money_shadow` mode**.

### Phase D — `T-109` 60-Day Shadow Burn-In & Remaining Cycle Queue
1. Run `smart_money_shadow` for 60 calendar days (logging next-RTH-open fills + modeled slippage at `$100` actual and `$10,000` reference notional before enabling live `1.15x–1.50x` multipliers).
2. Execute remaining queued Monday cycle items (`T-104`, `T-105`, `T-107`, `T-108`, `T-096`, `T-098`, `T-100`, `T-102`) in dependency order and **halt cleanly at `=== CYCLE_CUT (AWAIT_OPERATOR_CONTINUE) ===`** (`STATUS: PAUSED_AT_CYCLE_BOUNDARY`).
