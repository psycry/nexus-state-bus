# T-246 Statistical Honesty & Venue-Fee Review of `T-212` Fixes Before Live Cutover

- **Evaluated:** `2026-12-07T17:38:33Z` (Live `THE-HIVE` `phronarch.db` + `GET /api/readiness-gate`)
- **Scope:** `phronarch/readiness` (`[MOD-08]`)
- **Verdict:** **HOLD LIVE CUTOVER (`readyForLiveCutover: false`).** Do **NOT** flip `LIVE_TRADING_ENABLED=true` or `ALPACA_PAPER=false` until net-of-fee expectancy turns positive across `>= 30` post-patch trades per active venue.

---

## 1. Live `T-115` Readiness Gate Scorecard (`GET /api/readiness-gate`)

| Gate / Metric | Live Value | Threshold | Status |
| :--- | :--- | :--- | :--- |
| `readyForLiveCutover` | `false` | `true` | **BLOCKED** |
| `tradingDaysCount` | `9` | `>= 5` | PASS |
| `resolvedTradesTotal` | `154` (`88 TREND`, `38 CHOP`, `28 HIGH_VOL`) | `>= 30` across `TREND` & `CHOP` | PASS |
| `avgMarkout2sBps` / `avgMarkout1mBps` | `+0.506 bps` / `+1.872 bps` | `> 0 bps` | PASS |
| `rolling10ExcessShortfallBps` | `-1.31 bps` | `<= 8.0 bps` | PASS |
| `netPnlUsd` | `-$10.6331` | `> $0` | **FAIL** |
| **`avgNetExpectancyBps`** | **`-128.13 bps`** | **`> 0 bps`** | **HARD BLOCKER** |

---

## 2. Per-Venue Gross vs. Net Fee-Drag Breakdown (Live `phronarch.db`)

| Venue & Window | Trades (`n`) | Win Rate | Avg Notional | Avg Gross (bps) | Avg RT Fee (bps) | Avg Net (bps) | Net P&L (USD) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Coinbase** — Pre-`T-212` (`< Dec 3 20:00Z`) | 55 | 21.8% | \$12.62 | -68.7 bps | ~112 bps | -180.7 bps | -\$10.3243 |
| **Coinbase** — Post-`T-212` (`>= Dec 3 20:00Z`) | 84 | 52.4% | \$5.89 | -7.2 bps | ~114 bps | -120.9 bps | -\$6.5692 |
| **Coinbase** — Post-`T-225` (`>= Dec 4 09:18Z`) | 77 | 51.9% | \$5.42 | -7.5 bps | ~114 bps | -122.0 bps | -\$5.4761 |
| **Kraken Paper** — Post-`T-212` (`>= Dec 3 20:00Z`) | 50 | **66.0%** | \$13.31 | **+9.4 bps** | 82.4 bps | -55.7 bps | -\$3.4652 (\$5.4305 fees) |
| **Kraken Paper** — Post-`T-225` (`>= Dec 4 09:18Z`) | 36 | **72.2%** | \$13.39 | **+30.4 bps** | 82.2 bps | -45.7 bps | -\$2.3191 (\$3.9235 fees) |
| **Alpaca** — All Closed (`equity_sub_lots`) | 49 | 42.9% | — | — | 0 bps | — | +\$0.1359 |
| **Alpaca** — Post-`T-212` (`>= Dec 3 20:00Z`) | 20 | 25.0% | — | — | 0 bps | — | -\$0.4793 |

---

## 3. Statistical Honesty & Fee-Drag Findings

1. **Original `T-212` Walk-Forward Was Overfit to Incident Data — Live Out-of-Sample Confirms the Warning:**
   - The `T-212` patch genuinely improved Coinbase win rate (`21.8% -> 52.4%`) and cut gross loss (`-68.7 -> -7.2 bps`), and lifted Kraken Paper post-`T-225` to **`72.2%` win rate / `+30.4 bps` gross** across `n=36` live trades.
   - However, net expectancy remains deeply negative on both crypto books (`-122.0 bps` Coinbase, `-45.7 bps` Kraken), validating why `T-115` MUST remain strictly enforced.
2. **100+ bps Round-Trip Fee Tier on a \$100 Book Is Structurally Negative for Spot Crypto Micro-Churn:**
   - On Coinbase Intro (`~100–114 bps` RT), a \$5.42 average trade requires **`> +115 bps` gross per trade just to break even**. Executing 77 trades in 3 days on a \$100 book guarantees fee exhaustion (`-$5.48` net on `-7.5 bps` gross).
   - **Smoking Gun on Kraken Paper:** Post-`T-225`, Kraken generated **positive gross alpha (`+30.4 bps`)**, yet lost `-$2.32` solely because it paid **`$3.92` in fees (`82.2 bps` RT avg)** from taker-heavy fills and small `$13.39` turnover.
3. **Actionable Capital & Venue Recommendations (Prioritize Fee Structure & Trade Frequency Over Signal Tuning):**
   - **Hold Live Cutover:** Keep `LIVE_TRADING_ENABLED=false` and `ALPACA_PAPER=true` until `avgNetExpectancyBps > 0` on `>= 30` post-patch trades per venue.
   - **Prefer Kraken Pro Maker-Only (`POST_ONLY`) + Larger, Fewer Swings:** Enforce strict `POST_ONLY` maker fills (`25 bps` Starter = `50 bps` RT; `16 bps` Pro = `32 bps` RT) and raise minimum hold/target horizon (`>= 120–150 bps` gross take-profit, `$25–$35` notional, `< 2–3` trades/day) rather than tuning more entry indicators.
   - **Avoid Small-Book High-Frequency Coinbase Spot:** Reserve Coinbase Advanced for larger-capital / higher-volume fee tiers or multi-day swing holds (`>= 300 bps` expected move) where `100 bps` RT is not a structural wall.
   - **Alpaca Equities (`$0` Commission):** Zero fee drag, but post-`T-212` sample is still thin (`n=20 < 30`, `-$0.48`); continue paper accumulation through `>= 30` resolved trades across `TREND` and `CHOP`.
