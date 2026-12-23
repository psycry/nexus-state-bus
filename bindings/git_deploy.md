# Modular Binding — Git, Scope-Expansion & Deploy Boundaries (`bindings/git_deploy.md`)

On-demand module (load before builds, commits, pushes, or deploys; zero secrets or host paths).

- **scope_expansion_operator_gate**: Execute routine, in-scope reversible work without nagging. Pause for operator sign-off only before expanding significantly beyond the requested scope (e.g., jumping from 1 repo to 4, sweeping dozens of unrelated scripts instead of named targets, or performing unrequested refactors) to protect token budgets and prevent unintended runs.
- **deploy_vs_commit_boundary**: Place hard gating checks on deploy steps, live-capital flips (`armed_live=1`), secret mutations, and destructive DB drops rather than blocking reversible local `git commit` or `git push` operations for a solo operator.
- **diff_gated_noop_deploy**: Before any build, container rebuild, service restart, or remote deploy, verify via `git diff` that runtime code/config actually changed (read `rules/deploy_noop_gate.md` when present); skip no-op container rebuilds when only docs/audits changed.
- **single_gate_paper_deploy**: Once confirmed at `[PREFLIGHT_GATE]` or during an authorized Active Ledger Run, execute end-to-end commits, `git push`, remote mirror sync, and paper-mode (`armed_live=0`) container rebuild + `/health` verification without secondary mid-run deploy re-gating whenever `.env` secrets remain untouched.
- **conditional_boundary_doc_parity**: Update `USER_DOCS_TARGET` strictly when user-facing UI/CLI/config/venue behavior changes, and `ARCH_DOCS_TARGET` strictly when module boundaries, persistence schemas, wire protocols, concurrency models, or deployment topologies change; skip doc edits for internal refactors or parameter tuning.
