# `[ANTIGRAVITY_IDE]` Mandatory Pre-Execution Audit — Task `T-109` (v2.2 -> Proposed v2.3)

- **Audit Provenance:** `[ANTIGRAVITY_IDE]` (Local Garuda Linux Workstation · Model: **Gemini 4 Carbon (High)**)
- **Timestamp:** `2026-11-29T00:48Z` (`2026-11-28 19:48 EST`)
- **Target Canonical Ledger:** `1WHt9j9CvMB2kSUgJRuQPahVKM0rFwT-7VwKTXkK5DOs` (`T-109` Priority #1)
- **Live Codebase Baseline:** `psycry/phronarch` @ `68c20ae` (`phronarch-ampere-web` `158.101.108.156`) · **Zero code or DB edits performed (`READ-ONLY PASS`)**

> **CRITICAL INFRASTRUCTURE BLOCKER (`THE-HIVE`):** Live `df -h` / `lsblk` on `THE-HIVE` shows `/dev/mapper/ocivolume-root` (`29.5 GB`) is **94% full (`28 GB` used, `2.1 GB` free)** while `15 GB` sits isolated in `/var/oled` and **`103.0 GB` of Always-Free OCI Block Volume capacity (`97.0 / 200.0 GB`) is unallocated**. **`T-090` MUST execute first as Phase A0** before `T-109`'s 3–5 yr SEC EDGAR backfill (`filings_intel.db`) or `T-091` DB snapshots.

---

## 1. Live Baseline & Rule 10 Parity Summary

- **Rule 9 & 12 Lock:** Verified `~/.config/nexus_env.json` = `ANTIGRAVITY_IDE`; acquired 30m UTC TTL lock (`expires_at: 2026-11-29T01:10Z`) during audit and released cleanly upon halt.
- **Rule 10 Archive Parity:** Mirrored missing `Nexus_State_Bus_Ledger_Backup_2026-11-27.md` (`1X19_E6QVHmc_1Az6ylLfLaZqDrHwyZ-aM8TR1RlCfrg`, archiving `T-074`) to `psycry/nexus-state-bus/archives/`. Active Master Ledger (`~64.7k` chars) exceeds `20k` cap solely due to active queued directives `T-090..T-112` — defer pruning until Monday burst completes.
- **Alpaca Paper (`PA3EWBDW6`):** Equity `$99.97`, Cash `$68.13`, `non_marginable_buying_power` `$68.13`, `PDT=false`; 5 open fractional lots totaling `$31.84` (`AAPL`, `META`, `MSFT`, `NVDA`, `TSLA`).
- **Crypto Sim (`OBSERVER`):** Equity `$98.97` (`42` closed trades, `69.0%` gross WR, `57.1%` Kraken 16bps net WR; `DIP_SWING` `+$0.29`).
- **`THE-HIVE` Headroom:** 4 OCPUs, `19.5 GB` RAM available (`3.4 / 22.9 GB` used), `/` at `94%` (`2.1 GB` free), `phronarch.db` `664 KB` + `4.0 MB` WAL; `phronarch-execution` currently has **no Redis client library** (`ioredis`/`redis` absent from `execution/package.json`).

---

## 2. Summary of Proposed `T-109 v2.3` Spec Refinements (`R1–R8`)

1. **R1 — 4-Tier Bankroll Scaling & RTH Fractional `day` Limit Sub-Lots:**
   - Tier 1 (`<$500`, `$100` starter): `30%` sleeve cap (`$30`), `max(10%, $5)` single-ticker cap (`$10`), `max($5, 20% of target)` tranche floor, RTH `day` fractional `limit` orders (`qty` to 6 decimals on `fractionable=true`), no multi-sleeve split below `$10` order notional.
   - Tier 2 (`$500–$2,499`): `30%` sleeve / `8%` ticker / `max($25, 20%)` tranche floor (`>=$15` split sub-lot).
   - Tier 3 (`$2,500–$9,999`): `30%` sleeve / `6%` ticker / `max($100, 20%)` tranche floor (`>=$50` split sub-lot).
   - Tier 4 (`>=$10,000`): `v2.2` defaults verbatim (`30%` sleeve, `6%` ticker, `$250 / 20%` floor, whole-share rounding with remainder to top sleeve).
   - Keep `price > $5.00` and `20d ADDV >= $5M` across all tiers; log both `$100` paper and `$10,000` normalized shadow series during 60-day burn-in.
2. **R2 — FIFO-Safe Sleeve Exclusivity:** Prohibit simultaneous live splitting of the same ticker between short-horizon (`micro`/`normal`) and long-horizon (`long_term`/`smart_money_long`) sleeves on FIFO accounts so short-term exits never sell older LTCG lots or trigger §1091 wash sales.
3. **R3 — Two-Tier UI Control Precedence (`T-103` + `T-109`) & `/liquidate-all` Fix:** Enforce `Engine: Running/Paused > Global Hold Buying > Sleeve ACTIVE/DRAIN/HALT`; fix `/liquidate-all` (`execution/src/index.ts:4626`) to include Alpaca positions with `Preserve MANUAL_LOCK (default)` vs `Include MANUAL_LOCK` confirmation; scope sleeve & `Buy/Hold/Sell/Auto` controls inside the Equity Sleeve & Position panels.
4. **R4 — Orthogonal `strategy_lane × sleeve` & `T-074` Horizon Separation:** Keep `S(i,t)` out of `T-074`'s 1m/15m markout EWMA bandit (scored instead by `T-109`'s rolling `3m/6m/12m` Bayesian IR `W(f,t)`, while `T-107` 8-K shocks vote in `T-074`), hard-clamping `smart_money_long` sizing at `min(singleTickerCap, sleeveCap, settledCashOnly - reservedCashFloor)`.
5. **R5 — Immutable `tax_lot_acquired_at_utc` vs. `sleeve_anchor_price` (`equity_sub_lots`):** Graduate Alpaca tracking out of `settings` JSON blobs into `equity_sub_lots`, `equity_sub_lot_events`, `sleeve_controls`, and `corporate_actions_applied` (all with Rule 9 `environment` column + post-migration auto-remediation, also adding `environment` to `edge_weights` and `edge_candidates`). Preserve `tax_lot_acquired_at_utc` & `cost_basis_price` across `normal <-> smart_money_long` promotions/downgrades.
6. **R6 — `T-101` Daily Kill-Switch Exemption & Synthetic `reserved_qty` Stops:** Exempt `long_term`, `smart_money_long`, and `MANUAL_LOCK` lots from `T-101`'s automatic intraday daily-loss flatten (setting `smart_money_long` to `DRAIN`), and use synthetic `reserved_qty` stops whenever multiple sleeves or fractional multi-day lots hold a symbol (since Alpaca rejects `gtc` on fractional orders and locks `held_for_orders`).
7. **R7 — Shared SEC EDGAR Redis Rate Limiter (`6 req/s` Total Cap):** Enforce a shared Redis token bucket (`phronarch:ratelimit:sec_edgar`) and `.env` `SEC_EDGAR_USER_AGENT` across Python `filings_intel` (`4 req/s`) and Go `phronarch-scout` 8-K (`2 req/s`).
8. **R8 — `adjustment=all` SIP Daily Backfill + Concentrated 13F & Clean Form 4 Filters:** Fetch split/dividend-adjusted (`adjustment=all`, `feed=sip`) historical `1Day` bars for `W(f,t)`; strip 13F options/debt rows and pre-filter 13F managers to `10–100` equity positions, `>=35%` top-10 concentration, and `<=50%` quarterly turnover; filter Form 4 strictly for non-`10b5-1` (`aff10b5One != 1`) open-market `P` buys and `>=3`-insider cluster `S` sales; add `busy_timeout = 5000` to `phronarch.db` and `filings_intel.db`.

---

## 3. Phased Execution Order (`Phase A -> Phase D`)

- **Phase A (Prerequisites):** `T-090` (Block Volume `/mnt/phronarch-data` + OCI Object Storage `zstd` backup; parallel `T-093`) $\rightarrow$ `T-091` (Dynamic `/v2/clock` + `/v2/calendar` UTC offsets & `session_date_et`) $\rightarrow$ `T-092` + `T-106` (Dynamic venue fees + Hexagonal `StrategyCore`/`MarketProfile` + `ioredis`) $\rightarrow$ `T-094` + `T-095` + `T-097` (Bankroll slot tiers + Cash T+1 water-level + HWM breaker) $\rightarrow$ `T-099` + `T-101` + `T-103` (Unified corporate-action startup reconciler + wash-sale/stop rules + 4-control UI).
- **Phase B (`T-109` Sidecar & Backfill):** Shared SEC EDGAR Redis rate limiter, `filings_intel.db` (`cusip_cik_ticker_map`, Form 4 / 13F / 13D parsers), 3–5 yr `adjustment=all` `W(f,t)` backfill, and Redis daily score publisher (`36h` TTL fail-open).
- **Phase C (`T-109` Sub-Lots, Custody & UI):** `equity_sub_lots` schema + Rule 9 audit, Tier 1–4 fractional RTH `day` limit routing, Long-Term Ticker Mutex, `ACTIVE/DRAIN/HALT` + `Buy/Hold/Sell/Auto` controls, and Sleeve Attribution Panel (`smart_money_shadow`).
- **Phase D (`T-109` 60-Day Shadow Burn-In):** Run `smart_money_shadow` for 60 days while executing `T-104`, `T-105`, `T-107`, `T-108`, `T-096`, `T-098`, `T-100`, and `T-102` up to `=== CYCLE_CUT ===`.
