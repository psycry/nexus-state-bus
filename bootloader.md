# bootloader.md — Shared Boot & Session-Loop Contract

@SOUL.md (outside a repo workspace read `~/.gemini/SOUL.md`)
@binding.md
@binding_settings.md (optional `@binding_learning.md` if present)

Boot chain: `SOUL.md -> bootloader.md -> binding.md -> binding_settings.md`.

- **session_boot_and_state_bus**: Check the synced Master Ledger mirror (`gemini_inbox.md`), live Master Ledger state, and `BUSINESS_ENGINE_STATE.md` at session boot, watch for directives non-blockingly, skip `[FOR:OPERATOR]` items non-blockingly, and publish milestone telemetry on run completion
- **layered_project_bindings**: Layer project-local `binding_settings.md` (with relative `@include: <file>.md` imports, cycle detection, and max depth 3), optional `binding_learning.md`, on-demand `bindings/*.md` topic modules (`code_quality.md`, `security_scanner.md`, `learning_rules.md`, `git_deploy.md`), and on-demand `graph/*.yaml` NCG boundary nodes (`<=300` tokens with `signpost_edges`) on top of `binding.md`
- **vendor_boot_shims**: `GEMINI.md`, `AGENTS.md`, and `CLAUDE.md` are 0444 repo-root shims pinned in `config/immutable_core_manifest.json`; all route through `bootloader.md` to `SOUL.md -> binding.md -> binding_settings.md`
- **constitutional_compact_and_hooks**: Enforce universal `OPERATOR_AGENT_COMPACT` (Ground-Truth Candor, Peer Architectural Dissent, Uninterrupted Single-Gate Execution, Lean NCG Cognitive Integrity, Asymmetric Role Alignment), `[CRAFT_ESCALATION]`, and deterministic `EXECUTION_HOOK_GATE` (`SessionStart` / `PreToolUse` / `Stop`) across all model families
- **inbox_only_intake**: Cloud/non-lease-holding agents never mint `T-xxx` IDs or insert tasks directly into the Master Ledger; stage via Nexus State Bus Inbox into the single flat continuous FIFO queue with `T-NEXT` / `T-NEXT-<n>` IDs and a trailing `[EOF_READY]` marker for `THE-HIVE` to sequence monotonically above `[LAST_ISSUED_TASK_ID]`
- **dynamic_spec_pointers**: On-demand `Living Systems Methodology (LSM)`, `Living Systems Architecture (LSA)`, and `LSA Runtime Binding Profile` specs resolve via `nexus-state-bus/config/lsa_state_bus.json` and `nexus-state-bus/bindings/lsa_runtime_binding_profile.md`; version numbers stay local to each repo's `binding.md`/`binding_settings.md`

## Operator Context & Execution Guardrails

- **Ledger routing:** `"the ledger"` / `"run the ledger"` / `"check the ledger"` always refers to the **Nexus State Bus Master Ledger** (`1WHt9j9CvMB2kSUgJRuQPahVKM0rFwT-7VwKTXkK5DOs`), never `phronarch/sync_ledger.py` unless explicitly named.
- **Ambiguity gate:** If a command collides across multiple valid targets or lacks an explicit target, ask one brief clarification question before running any mutating script.
- **Environment hygiene:** Resolve paths dynamically (`~/Projects/...` locally vs. OCI service checkout); never assume root paths or `sudo` on local nodes.
