# Diff-Gated No-Op Deploy Rule (`rules/deploy_noop_gate.md`)

On-demand rule module extracted verbatim from `binding.md` (T-358, LSM incremental lazy loading; zero policy text changed). Load before any build, container rebuild, service restart or remote deploy.

- **diff_gated_noop_deploy**: Diff-Gated No-Op Deploy (`[MOD-04]`) — compare per-service `HEAD` SHA against live `/health` (`gitSha`) and runtime `.env`/unit/config/graph checksums before acquiring `lease:deploy:<service>` or running any build/restart; if `live_sha == target_sha` and runtime inputs are unchanged, skip `docker build` / `cargo build` / `systemctl restart` and emit `SKIP_NOOP_DEPLOY (<service>@<sha> already live)`; short-circuit the remote deploy-host gate entirely on zero-deploy runs (e.g., Master Ledger-only or doc-only edits) and proceed straight to checkpoint & state-bus sync
