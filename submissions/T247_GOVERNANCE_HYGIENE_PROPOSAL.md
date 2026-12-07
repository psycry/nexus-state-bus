# T-247 Governance Hygiene Proposal (For `[OPERATOR_PSYCRY]` & `[GEMINI_CLOUD]` Review)

- **Generated:** `2026-12-07` (`[ANTIGRAVITY_IDE]`)
- **Scope:** `agent_smith`, `nexus-state-bus` (`[MOD-05]`, `[MOD-07]`)
- **Governance Ring-Fence Compliance:** **ZERO** edits made to Core Guardrails, LSA/LSM specs, or Binding Profile. This document is a reviewable proposal only.

---

## 1. Measured Ledger Bloat (Live `2026-12-07` Audit)

| Metric | Live Value |
| :--- | ---: |
| Total Master Ledger size (excl. telemetry) | `62,234 chars` (3.1× over `20,000`-char cap) |
| `Active & Queued Tasks` section | `43,070 chars` across `33` tasks (`1,305 chars/task` avg) |
| Above `=== CYCLE_CUT ===` (Burst 15) | `14,444 chars` across `11` tasks |
| Repeated `[PREFLIGHT_GATE]` prose boilerplate | `2,931 chars` |
| Repeated inline `Verify:` boilerplate | `7,717 chars` |
| **Combined removable boilerplate** | **`10,648 chars` (`24.7%` of queue)** |

---

## 2. Proposed Changes (3 Concrete Rules for `[MOD-05]` & `[MOD-07]`)

### Proposal A — Ledger Task-Line Templates (`[MOD-05]` / `binding_settings.md`)
Replace repeated `[PREFLIGHT_GATE]` prose and standard `Verify:` command chains with a single `tpl:<NAME>` token defined once in `binding_settings.md`:

- `tpl:PHRONARCH_STD`: Enforces `[PREFLIGHT_GATE]` pause + `npx tsc --noEmit && npm run build && npm --prefix dashboard run build && <task_probe> && (<75% RAM / <80% disk) && 4-Vector Audit PASS && curl -sf http://127.0.0.1:3000/health -> exit 0`.
- `tpl:AGENT_SMITH_STD`: Enforces `[PREFLIGHT_GATE]` (Tier-0 auto-proceed, Tier-1/2 pause) + `make -C /home/psycry/Projects/agent_smith test && (<75% RAM / <80% disk) && curl -sf http://127.0.0.1:3000/health -> exit 0`.
- `tpl:PROPOSAL_ONLY`: Read-only analysis/proposal delivered to operator with zero production code or governance edits.

**Expected Impact:** Compresses typical task lines from `~1,300 chars` to `~350–450 chars`, allowing an 8–10 task burst + Guardrails + Notes to stay comfortably under the `20,000`-character Master Ledger cap without waivers.

### Proposal B — Bounded 2-Pass Audit Exit Rule (`[MOD-07]`)
Formalize the audit loop exit contract in `[MOD-07]` (and enforce in `hive/adversarial_audit.py` / `engine/adversarial_audit.py`):
1. **Pass 0 (Deterministic Pre-Flight — 0 LLM tokens):** Compiler (`tsc`/`cargo`), unit/probe tests, schema checks, and zero-mock/shaping static guards MUST pass before invoking any auditor model.
2. **Changed Hunks Only:** Auditor receives strictly bounded unified diff hunks (`<= 6,000 chars/chunk`, preserving file headers), never full-repo sweeps.
3. **Fixed Severity Thresholds:** `PASS` iff `0 High` and `0 Medium` findings (`Low` findings are logged as non-blocking follow-ups).
4. **Hard 2-Pass Cap:** Maximum **2 LLM audit passes** per task (Pass 1 full diff hunks, Pass 2 remediation diff hunks only). If `High` or `Medium` findings remain after Pass 2, halt immediately and transition the task to `PENDING_REVIEW` for `[OPERATOR_PSYCRY]` arbitration rather than looping indefinitely.

### Proposal C — Automatic `Module-P4` Codename-Mask Note (`[MOD-07]`)
- **Current Code Reality:** [hive/adversarial_audit.py](file:///home/psycry/Projects/hive/hive/adversarial_audit.py#L37) already injects:
  > `CODENAME MASK NOTE: Tokens 'Module-P4' and 'phronarch' are authorized internal project codename masks, NOT unauthorized renames or sovereignty breaches.`
- **Proposed `[MOD-07]` Clause:** Mandate that **every** audit prompt generator (CLI, MCP, or subagent) auto-injects this codename-mask note so clean-context external auditors never emit false-positive sovereignty findings on `Module-P4`.

---

## 3. Operator Sign-Off Gate
Awaiting `[OPERATOR_PSYCRY]` / `[GEMINI_CLOUD]` approval before applying any wording updates to Core Guardrails or LSA Runtime Binding Profile (`[MOD-05]` / `[MOD-07]`).
