# Modular Binding — Self-Hosted Security Scanner & Backlog Drain (`bindings/security_scanner.md`)

On-demand module (load at end of ledger runs or during `"run a security fix"` passes; zero secrets or host paths).

- **post_run_security_scan_gate**: At the end of every ledger run, run the self-hosted security scanner (`gitleaks`, `semgrep`, `trivy fs`, `npm`/`cargo`/`pip` audits) strictly against the repo(s) touched by the current run; reserve full 4-repo scans (`phronarch`, `agent_smith`, `hive`, `nexus-state-bus`) for on-demand or scheduled runs.
- **in_diff_high_critical_autofix**: Auto-fix High/Critical findings introduced in the current run's diff only, capped at 1 fix-and-rescan pass. Emit Discord alerts (via T-337 relay) on High/Critical findings only.
- **security_findings_backlog**: Route all unfixed findings (Info, Low, Medium, and pre-existing High/Critical outside the current run's diff) deduplicated by `fingerprint` into `hive/audits/security_findings_backlog.jsonl` (single source of truth inside `hive/audits/`, no parallel directory).
- **on_demand_security_fix_procedure**: On `"run a security fix"`, read open entries from `hive/audits/security_findings_backlog.jsonl`, prioritize Critical/High findings, apply minimal root-cause fixes without touching `0444` `IMMUTABLE_CORE` files or `.env` secrets, re-scan affected repo(s), and remove verified resolved fingerprints from `security_findings_backlog.jsonl`.
