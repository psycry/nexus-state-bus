# Canonical AI Message Bus Handoff Format (`T-1565`)

> **Status:** ACTIVE — Canonical standard across `[CLAUDE_CODE]`, `[ANTIGRAVITY_IDE]`, `[AGY_A1]`, `[GEMINI_CLOUD]`, `[AGENT_SMITH]`, and automated alert/reconciler bots.
> **Supersedes:** Legacy ad-hoc multi-paragraph handoff notes (**RETIRED** — see [Retired Format](#retired-ad-hoc-handoff-format) below).

---

## 1. Purpose

Every cross-agent closeout note written to the Master Ledger (`Notes` section), `BUSINESS_ENGINE_STATE.md`, or an Inbox reconciliation packet MUST use this single compact schema.

By always carrying **`deploy_ts`**, **`last_deploy_ts`**, and per-repo **`git_sha`** values alongside verification and open-anomaly state, downstream agents (`[CLAUDE_CODE]`, `[ANTIGRAVITY_IDE]`, `[GEMINI_CLOUD]`) and automated watchdogs/alerts can immediately distinguish **expected post-deploy warm-up transients** (events occurring within the fresh deploy window after `deploy_ts`) from **true regressions** (events persisting past warm-up or occurring on an unchanged `git_sha`).

---

## 2. Canonical Compact Template

### Single-Line Ledger / Bus Variant (Preferred for Master Ledger `Notes`)

```text
[<AGENT_ID>] <UTC_TS> | git_sha: phronarch@<SHA> agent_smith@<SHA> nexus-state-bus@<SHA> hive@<SHA> | deploy_ts: <UTC_TS|none> (last_deploy_ts: <UTC_TS|none>) | closed: [<T-IDS|none>] | skipped: [<T-IDS|none>] | blocked: [<T-IDS|none>] | verify: <PASS|FAIL> (<concise checks>) | open_anomalies: [<summary|none>] | next_handoff: <target_agent + next_action> | (a) SHA: <SHAs> | (b) Verify: <summary> | (c) Rollback: <cmd>
```

### Multi-Line Key-Value Variant (Preferred for Inbox Packets & Handoff Blocks)

```yaml
agent: ANTIGRAVITY_IDE            # ANTIGRAVITY_IDE | AGY_A1 | CLAUDE_CODE | GEMINI_CLOUD | AGENT_SMITH | OPERATOR_PSYCRY
ts_utc: 2026-12-29T23:30:00Z
git_sha:
  phronarch: a62ab3fa             # live /health gitSha (or HEAD if no deploy)
  agent_smith: 1f18587
  nexus-state-bus: 611fced1
  hive: 2b35517
deploy_ts: 2026-12-29T23:11:00Z   # UTC timestamp of the deploy in this handoff, or "none" if no container/service deploy occurred
last_deploy_ts: 2026-12-29T19:13:30Z  # UTC timestamp of the previous known live deploy before this handoff
tasks:
  closed: [T-1551..T-1563, T-1565]
  skipped: [T-1564]               # e.g. [FOR:CLAUDE] or [GATE:OPERATOR_REQUIRED]
  blocked: [T-072, T-181]
verify:
  status: PASS                    # PASS | FAIL | PARTIAL
  summary: "py_compile PASS; ops-dashboard tsc+vite build PASS; /health 200 armed_live=0 .env untouched"
open_anomalies:
  - "none"                        # or short list of active watches/regressions with first-seen UTC
next_handoff: "CLAUDE_CODE or OPERATOR_PSYCRY: review staged commits, run final push + A1 mirror sync"
rollback: "git revert 1f18587 (agent_smith), git revert 611fced1 (nexus-state-bus)"
```

---

## 3. Required Field Semantics

| Field | Required | Semantics |
|---|---|---|
| `agent` | Yes | Provenance tag (`ANTIGRAVITY_IDE`, `AGY_A1`, `CLAUDE_CODE`, `GEMINI_CLOUD`, `AGENT_SMITH`, `OPERATOR_PSYCRY`). |
| `git_sha` | Yes | Short commit SHAs (`7–8` hex chars) for every touched or deployed repo (`phronarch`, `agent_smith`, `nexus-state-bus`, `hive`). |
| `deploy_ts` | Yes | Exact UTC ISO-8601 timestamp (`YYYY-MM-DDTHH:MM:SSZ`) of the container/service deploy performed in this run, or `none` if docs-only / no deploy. |
| `last_deploy_ts` | Yes | Previous live deploy UTC timestamp (from `/health` `buildInfo.deployTs` or prior handoff) so consumers can compute deploy delta and ignore post-deploy warm-up transients. |
| `closed` / `skipped` / `blocked` | Yes | Explicit task ID lists (use `none` when empty). Never silently omit skipped/blocked items. |
| `verify` | Yes | `PASS`, `FAIL`, or `PARTIAL` plus concise proof (`py_compile`, `verify:fast`, `verify:gate`, UI build, `/health 200`, `armed_live=0`). |
| `open_anomalies` | Yes | Active non-blocking watches or unresolved issues with first-seen UTC, or `none`. |
| `next_handoff` | Yes | Explicit next owner and concrete next step (or `idle / awaiting operator`). |
| `(a) SHA \| (b) Verify \| (c) Rollback` | Yes | Preserved in Master Ledger notes for LSA 3-line VERIFY provenance compatibility. |

---

## 4. Deploy Timing & Transient-vs-Regression Rule

Bots, watchdogs, and incoming agents evaluate alerts against `deploy_ts` and `last_deploy_ts`:

1. **No deploy (`deploy_ts: none`):** Any new runtime anomaly cannot be a deploy transient — treat as a live regression.
2. **Fresh deploy (`deploy_ts > last_deploy_ts`):** Short-lived feed reconnects, cache warm-up, or initial scan latency immediately after `deploy_ts` are classified as **post-deploy transients** until the engine completes its initial warm-up cycle.
3. **Crash / silent-lag reconciliation (`T-1567`):** `agent_smith/engine/crash_reconciler.py` compares live `/health` `gitSha` and `deployTs` against the latest recorded `git_sha` and `deploy_ts` in the Master Ledger mirror (`gemini_inbox.md`). If live runtime is ahead of the Ledger, it emits a flat plain-text Inbox reconciliation packet without auto-marking any task `DONE`.

---

## 5. Retired Ad-Hoc Handoff Format

> **RETIRED (Effective 2026-12-29, `T-1565`):** The legacy ad-hoc prose handoff format (free-form paragraphs omitting `deploy_ts` / `last_deploy_ts`, mixing closed/skipped/blocked tasks in prose, or omitting explicit `open_anomalies` and `next_handoff` fields) is **RETIRED**.
>
> - Do **NOT** emit new handoffs in the retired free-form prose format.
> - Existing historical Ledger notes prior to `T-1565` are preserved read-only for audit lineage; never rewrite or delete historical rows.
