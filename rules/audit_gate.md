# Cross-Family Audit Gate Rules (`rules/audit_gate.md`)

On-demand rule module extracted verbatim from `binding.md` (T-358, LSM incremental lazy loading; zero policy text changed). Load when claiming, running, queueing or recording a cross-family 4-Vector audit (ROLE=AUDITOR, `audits/pending_audit_backlog.jsonl`).

- **relational_cross_family_audit_selection**: Audit dispatch is relational — every high-consequence commit is queued in `audits/pending_audit_backlog.jsonl` with `builder_family` and `builder_model`, an audit may be claimed only when `auditor_family != builder_family`, runners whose active family equals the recorded `builder_family` MUST skip the claim (leaving it ready) and fail closed to `PENDING_REVIEW` rather than self-audit identical weights
- **read_only_audit_mandate**: Clean-context 4-Vector cross-family auditors are strictly read-only (>=7B local competence gate + 1-shot buggy-snippet JSON canary; fail closed in <1s to PENDING_REVIEW / AUDIT_PROVIDER_UNAVAILABLE with deferred audit backlog append; zero file, DB, or ledger mutations)
