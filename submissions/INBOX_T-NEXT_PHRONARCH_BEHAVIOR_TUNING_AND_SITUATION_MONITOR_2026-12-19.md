[CLAUDE_CODE] [FOR:GEMINI] [FOR:ANTIGRAVITY]
PLACEMENT: BACKLOG
TASK_ID: T-NEXT
TITLE: Phronarch behavioral-threshold inventory, behavior_tuning.ts extraction, decay-exit fixes (a)+(b), and design input for the real-time AI Situation Monitor
UTC: 2026-12-19T20:30Z
REPO@SHA: phronarch@3b09e440 (pushed; NOT deployed: THE-HIVE still runs fa7ae016), hive@588a20a (audit queued)
ROLE: BUILDER (builder_family=anthropic, claude-opus-5-5), armed_live=0, .env untouched

ASK FOR GEMINI: write this into a Google Doc titled "Phronarch Real-Time AI Situation Monitor — Design Input" (sections 1-6 below map to doc sections). Antigravity: publish this packet to the Drive Inbox (Claude has no Drive write access). Raw appendix: submissions/PHRONARCH_BEHAVIOR_THRESHOLD_RAW_INVENTORY_2026-12-19.tsv (672 rows).

---

## 1. Trigger incident (2026-12-19 paper drop, per deploy window since the 12-18 08:26Z reset)

- Market: slow crypto selloff 08:00 to 18:45Z (ETH -2.5%, ZEC -1.5%, XRP -1.3%, BTC -1.0%, SOL -0.9%). Not a crash; no breaker fired (daily DD breaker is 3.5%, and the drop was about 1.1% of equity).
- Kraken: $101.02 peak to $99.92. There were 7 PROB_DECAY_EXIT losses (-$1.22). Each was a market-taker exit at 80 bps; 4 of the 7 triggered at P = 44.7 to 44.9% against a 45% floor (coin-flip noise).
- Coinbase: $101.12 peak to $100.34 (same engine). It had 3 decay losses (-$0.52) and stopped entering from 11:29 to 18:41Z. Its higher fees (50/90 vs Kraken 40/80 bps) raised its fee-matched move hurdle, which vetoed 478 entries against Kraken's 142.
- Root pattern shared by both venues: a long-only dip-buy in a steady downtrend, plus a decay exit that pays a 120-140 bps round trip on about 1% moves, plus immediate re-entry into another symbol after each loss.

## 2. Curated inventory: behavioral thresholds, cooldowns, loss counters, cutoffs (file:line at fa7ae016, pre-extraction)

### 2a. Moved into execution/src/behavior_tuning.ts (values preserved 1:1)
| Origin | Behavior | Value | New name |
|---|---|---|---|
| swarm_tranche_guard.ts:25-30 | Decay hold floor per sleeve | hgh_frq .46 / normal .45 / long_term .40 / smart_money .38 | PROB_DECAY_HOLD_FLOOR_BY_SLEEVE |
| swarm_tranche_guard.ts:750 | Hold-floor override clamp | 0.25..0.60 | PROB_DECAY_TUNING.holdFloorOverrideMin/Max |
| swarm_tranche_guard.ts:768 | Fee-bearing venue cutoff | RT >= 0.20% | feeBearingRtFeePctMin |
| swarm_tranche_guard.ts:773-778 | Fee-free decay grace | 10m/20m/45m/45m, P>=0.35, pnl>-0.60% | feeFreeGrace* |
| swarm_tranche_guard.ts:789-795 | Fee dead-zone max hold | 90m/240m/24h/24h, floor 15m | feeDeadzoneMaxHold* |
| swarm_tranche_guard.ts:801-802 | Dead-zone bypass | net > +0.15% bank; collapse P<0.36 & gross<=-0.75% | feeDeadzoneNetGreenBankPct, confirmedCollapse* |
| crypto_shared_entry_router.ts:241-275 | Exit-class token lists | EXPIRED / DEFENSIVE / TRAILING | *_TOKENS + classifyCryptoExitExecution |
| crypto_shared_entry_router.ts:299-303 | Taker permission | red + (expired or defensive or trailing at hard stop) | resolveCryptoExitAllowMarket |
| crypto_shared_entry_router.ts:87-96 | Re-entry / post-stop cooldown | HGH_FRQ 15m/20m, DIP_SWING 45m/45m | SHARED_CRYPTO_REENTRY/POST_STOP_COOLDOWN_MS |
| crypto_micro_risk.ts:136 | HGH_FRQ structure stop | -0.65% major / -0.85% alt | CRYPTO_HGH_FRQ_EXIT_TUNING |
| phronarch_core_engine.ts:1541 | HGH_FRQ max hold clamp | 45..120m, default 90 major / 75 alt | CORE_ENGINE_HGH_FRQ_MAX_HOLD_TUNING |
| index.ts:5310 | Alpaca re-entry cooldown | 30m | ALPACA_COOLDOWN_TUNING.reentryCooldownMs |
| index.ts:7391-7393 | Alpaca stop escalation | >=2 stops in 24h -> 4h | escalation* |
| index.ts:7679 | Alpaca per-symbol post-stop | 45m | postStopSymbolCooldownMs |

### 2b. Already centralized elsewhere (left in place)
- crypto_strategy_config.ts:31-84 SHARED_CRYPTO_STRATEGY_CONFIG: sizing 0.11/0.22, edge 6 bps (clamped 3..25), macro crash -8%/24h, fee-matched horizon (60 bps RT; 3.0x / 1.35x friction), cooldowns base 30m / swing 60m / 1 loss 45m / 2+ losses 3h within a 12h window, crash damper L1/L2.
- daily_drawdown_breaker.ts:62 DEFAULT_MAX_DAILY_DRAWDOWN_PCT = 3.5.

### 2c. Inventoried, not moved (count by file; see TSV)
index.ts 274, kraken_gate.ts 102, phronarch_core_engine.ts 41, daily_drawdown_breaker.ts 44, asymmetric_trend_compounding.ts 33, portfolio_risk.ts 31, reversal_harvest.ts 30, swarm_tranche_guard.ts 25, crypto_strategy_config.ts 21, crypto_shared_entry_router.ts 26, multi_horizon.ts 13, crash_velocity_damper.ts 11, opportunity_rotation.ts 11, crypto_micro_risk.ts 9, realized_expectancy_governor.ts 1. The TSV is heuristic (regex: cooldown / loss counter / duration / prob cutoff / pct-bps cutoff / bare decimal compare; comments and logs skipped). Many rows are formula constants, not tweaks. It needs a classification pass before the next extraction wave.

### 2d. Overlaps and contradictions found (flagged; not fixed unless listed in §3)
1. **FIXED:** crypto_micro_risk.ts:105 says "Probability-decay exits route as passive maker sells", but it returned allowMarket:true, and router :250 listed PROB_DECAY_EXIT as a hard defensive (taker) stop.
2. **Kraken/Coinbase parity gap:** the Kraken loss streak is an in-memory Map (kraken_gate.ts:980, :3766), so every deploy or restart wipes it. The Coinbase streak is persisted (index.ts:4500, setting crypto_loss_streak_json, :16762). After a deploy, Kraken forgets recent losers and drops the 45m/3h escalation.
3. Loss streaks are per symbol only (crypto_shared_entry_router.ts:117-128, crypto_strategy_config.ts:136-146). No venue-wide loss counter exists, so Kraken rotated into fresh symbols after each loss on 12-19. This is (c) and is HELD by the operator.
4. Two "base" crypto cooldowns: crypto_strategy_config.ts:77 baseCycleMs 30m (default minBase in computeSharedCryptoCooldownMs) vs router DIP_SWING re-entry 45m (what callers actually pass). crypto_strategy_config.ts:78 swingCycleMs 60m has no readers (dead config).
5. UI telemetry literal index.ts:10870 `postLossCooldownMinutes: 90` duplicates sleeve_silo_rebalancer.ts:224 default `90 * 60_000` (drift risk: the UI won't follow a change).
6. Two exit-reason taxonomies: swarm_tranche_guard.ts:716 isProtectiveOrDecayExitReason (fee-hurdle bypass) counts TRAILING_STOP/CHANDELIER/TIME_STOP as "protective", while the router classes them as profit locks / expired stops for order type. Same tokens, different meanings, maintained separately.
7. Three probability cutoffs in one decay function: floor 0.45, fee-free grace 0.35, collapse 0.36.
8. Decay evaluated twice per Coinbase HGH_FRQ tick (index.ts:10296 monitor + crypto_micro_risk.ts:107). Both now share one confirmation key.
9. Overlapping max-hold concepts for HGH_FRQ: core clamp 45..120m (phronarch_core_engine.ts:1541) vs decay dead-zone cap 90m (swarm_tranche_guard.ts:790) vs monitor maxHoldMs (index.ts:9925).
10. Asymmetric escalation schedules: crypto 2 losses in 12h -> 3h vs Alpaca 2 stops in 24h -> 4h. Possibly intended; undocumented.
11. Pre-existing failing probe, unrelated to this change (identical output before and after): scratch/verify_swarm_tranching_and_consolidated_exit.ts case 4 expects EXIT, gets HOLD.

## 3. Patch details (phronarch@3b09e440)
- **(a) Maker-first decay exits:** new exit class PROBABILITY_DECAY_EXIT (behavior_tuning.ts §2). It rests POST_ONLY and may cross the spread only when isCryptoHardStopBreached is true, the same rule as trailing locks. Both venues are affected, because Kraken (kraken_gate.ts exit monitor) and the Coinbase CCXT monitor (index.ts) both call resolveCryptoExitExecutionPolicy. Expected saving: about 40 bps on each decay exit on both venues (80→40 on Kraken, 90→50 on Coinbase).
- **(b) Buffered + confirmed cutoff:** evaluateProbDecayExitGate (behavior_tuning.ts §1). On fee-bearing venues, the exit requires P < floor - 0.02 (normal: < 43%) on two checks at least 60s apart. Any check at or above the buffered floor resets the streak. Keys come from buildProbDecayConfirmKey(venue, account, symbol, sleeve) and are wired at kraken_gate.ts exit monitor + netting path, index.ts Coinbase monitor + HGH_FRQ exit, and phronarch_core_engine.ts (via CanonicalOpenPosition.probDecayConfirmKey). Fee-free Alpaca keeps the original single check. Stateless callers (simulation_replay, POST exit-eval API) get the buffer only.
- (c) venue-wide loss pause: NOT implemented (operator hold).
- Verify: `npx tsc --noEmit` PASS; full build_cmd (tsc + dashboard vite build) PASS. scratch/verify_live_4bug_autopsy_fix, verify_t343_daily_drawdown_breaker, verify_t346_timestops_and_exits, verify_alpaca all PASS. verify_swarm_tranching_and_consolidated_exit fails identically pre/post (pre-existing). A disposable probe (deleted after the run) passed 18 assertions: the 44.9% buffer hold; the 42.5% → pending → exit after 62s; the streak reset on recovery; stateless buffer-only; Alpaca unchanged; decay maker-only above the hard stop and market at it; STOP_LOSS / time-stop / Chandelier / profit-take / protective-fallback routing unchanged.
- Rollback: `git -C phronarch revert --no-edit 3b09e440` (no schema or persisted-state changes; confirmation state is in-memory).
- Known residuals for the monitor to watch: (i) a resting POST_ONLY decay sell is not cancelled if P recovers, the same as existing trailing-lock behavior; (ii) when exitEval carries no hardStopLossPct, a decay exit never crosses and relies on the separate STOP_LOSS rule; (iii) confirmation state resets on restart (worst case: one extra 60s of hold).

## 4. Architectural proposals (CRAFT_ESCALATION)
1. **Finish the tuning-module migration in waves:** classify the 672 TSV rows (tweak vs formula), then move the tweaks by domain (entry gates, sizing, HGH_FRQ exits, Alpaca). Merge SHARED_CRYPTO_STRATEGY_CONFIG into behavior_tuning.ts (or the reverse) so only one tuning module exists.
2. **Make tuning hot-reloadable and attributable:** load behavior_tuning values from a versioned settings row with a SHA stamp in /health and in every order's strategy_config_hash. P&L per deploy window then becomes P&L per tuning version.
3. **One exit-reason taxonomy:** a single enum (reason → {class, fee-hurdle bypass, order-type rule}) replacing the substring token lists in the router and isProtectiveOrDecayExitReason.
4. **Persist the Kraken loss streak** (parity with Coinbase), or move both into sharedCryptoSleeveLatchRegistry with one persisted store.
5. **Resting-exit lifecycle:** cancel or re-price resting decay/trailing POST_ONLY sells when their trigger clears.

## 5. Real-time AI Situation Monitor: design input
Goal: evaluate overall trading state, halt trading in unseen bleed scenarios before gains bleed out, log outliers for later clean code fixes, and graduate recurring catches into deterministic pre-AI checks to save tokens.

- **Layer 0, deterministic tripwires (no tokens, run every tick):** per-venue giveback from the intraday peak (e.g. halt new entries at 50% of the day's gains given back); N losing exits of the same exit class within a window; entry-rate-vs-drift (buying while basket 1h breadth is negative); fee share of loss > X%; exits clustered at threshold edges (P within 1pp of floor); Kraken/Coinbase divergence (same signal, different outcome); parity checks (e.g. persisted vs in-memory streak state). Every tripwire emits a structured event with the inputs that tripped it.
- **Layer 1, AI evaluator (cheap model on a timer and on Layer-0 events):** input is a compact state capsule: per-venue equity slope, open risk, last N exits with reasons/fees/markouts, market drift, gate veto histogram, active tuning SHA. Output is a typed verdict {OK | WATCH | HALT_ENTRIES(venue, ttl) | FLATTEN_REQUEST} with rationale and the specific novel pattern. HALT_ENTRIES maps to existing venue holds (T-336 Redis phronarch:commands); FLATTEN stays HITL.
- **Layer 2, outlier ledger:** each AI catch is written as {pattern_signature, evidence rows, proposed deterministic rule, code site (file:line from this inventory)}. That ledger becomes the backlog of clean code fixes.
- **Graduation loop:** when a pattern_signature recurs at least K times with a consistent verdict, auto-draft a Layer-0 rule (threshold placed in behavior_tuning.ts) as an Inbox packet for review. Once accepted, the AI is no longer consulted for that pattern. Track tokens saved per graduated rule.
- **Retro-test seed:** on 12-19, Kraken would have tripped "3 losing PROB_DECAY exits within 6h, fee share ~50%, basket breadth negative" at 14:36Z (ZEC 11:19, XRP 13:45, LTC 14:36). That is before the ETH, HYPE and SOL losses (-$0.45). It is the first graduation candidate and overlaps the held fix (c).

## 6. Open questions for operator / Gemini
- Deploy 3b09e440 to the THE-HIVE paper engine now (this resets nothing, but the curve after the deploy reflects (a) and (b))?
- Should (c) be decided in the monitor design (Layer-0 tripwire) instead of as an engine rule?
- Should behavior_tuning.ts absorb crypto_strategy_config.ts (proposal 4.1)?

[EOF_READY]
