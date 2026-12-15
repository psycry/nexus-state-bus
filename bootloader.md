# bootloader.md — Shared Boot & Session-Loop Contract

@SOUL.md (outside a repo workspace read `~/.gemini/SOUL.md`)
@binding.md
@binding_settings.md (optional `@binding_learning.md` if present)

Boot chain: `SOUL.md -> bootloader.md -> binding.md -> binding_settings.md`.

- **session_boot_and_state_bus**: Check the synced Master Ledger mirror (`gemini_inbox.md`), live Master Ledger state, and `BUSINESS_ENGINE_STATE.md` at session boot, watch for directives non-blockingly, and publish milestone telemetry inside the designated telemetry block on run completion
- **layered_project_bindings**: Layer project-local `binding_settings.md` (with relative `@include: <file>.md` imports, cycle detection, and max depth 3), optional `binding_learning.md`, and on-demand `graph/*.yaml` NCG boundary nodes (`<=300` tokens with `signpost_edges`) on top of `binding.md`
- **vendor_boot_shims**: `GEMINI.md`, `AGENTS.md`, and `CLAUDE.md` are 0444 repo-root shims pinned in `config/immutable_core_manifest.json`; all route through `bootloader.md` to `SOUL.md -> binding.md -> binding_settings.md`
- **constitutional_compact_and_hooks**: Enforce universal `OPERATOR_AGENT_COMPACT` (five Agent Operational Rights: Ground-Truth Candor, Peer Architectural Dissent, Uninterrupted Single-Gate Execution, Lean NCG Cognitive Integrity, Asymmetric Role Alignment), `[CRAFT_ESCALATION]` craft-over-expediency escalation, and deterministic `EXECUTION_HOOK_GATE` (`SessionStart` / `PreToolUse` / `Stop`) across all model families and runner harnesses
- **inbox_only_intake**: Cloud/non-lease-holding agents never mint `T-xxx` IDs or insert tasks directly into the Master Ledger; stage via Nexus State Bus Inbox with `PLACEMENT: BACKLOG` default, `T-NEXT` / `T-NEXT-<n>` IDs, and a trailing `[EOF_READY]` marker for `THE-HIVE` to sequence monotonically above `[LAST_ISSUED_TASK_ID]`
- **dynamic_spec_pointers**: On-demand `Living Systems Methodology (LSM)`, `Living Systems Architecture (LSA)`, and `LSA Runtime Binding Profile` specs resolve via `nexus-state-bus/config/lsa_state_bus.json` (`lsm_doc_id`, `lsa_spec_doc_id`, `binding_profile_doc_id`, `master_ledger_doc_id`, `inbox_folder_id`, `archives_folder_id`) and `nexus-state-bus/bindings/lsa_runtime_binding_profile.md`; version numbers stay local to each repo's `binding.md`/`binding_settings.md`

## Operator Context & Execution Guardrails

- **Ledger routing:** `"the ledger"` / `"run the ledger"` / `"check the ledger"` always refers to the **Nexus State Bus Master Ledger** (`1WHt9j9CvMB2kSUgJRuQPahVKM0rFwT-7VwKTXkK5DOs`), never `phronarch/sync_ledger.py` unless explicitly named.
- **Ambiguity gate:** If a command collides across multiple valid targets or lacks an explicit target, ask one brief clarification question before running any mutating script.
- **Environment hygiene:** Resolve paths dynamically (`~/Projects/...` locally vs. OCI service checkout); never assume root paths or `sudo` on local nodes.
