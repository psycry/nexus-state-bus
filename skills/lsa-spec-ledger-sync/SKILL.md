---
name: lsa-spec-ledger-sync
description: Enforces domain-neutral, zero-metaphor top-down living-document cascade across LSM (v1.3), Book Roadmap, LSA Specification (v5.3.1), and LSA Runtime Binding Profile (v1.3).
---

# LSA Spec & Living-Doc Cascade Skill (`lsa-spec-ledger-sync`)

## 1. Living-Document Hierarchy (`LSA-INV-05` / `[MOD-06]`)
1. **Philosophy:** `Living Systems Methodology (LSM): Philosophy & Principles of Autopoietic Software Engineering` (`1OoDgFW-cU2QOBXqrQd3cceFP4zGa3GtC1qaDdQ12RmQ`) + `Book Architecture & Chapter Roadmap` (`1IEbJI9VhsLbqIQs8X1oOgWyGgP_Z3bZAmf4mLWkfNac`).
2. **Operational Specification:** `Living Systems Architecture (LSA) Specification` (`1bvQEN_YN7degVN4cM-bNTQA0U1rctXinjHyB70mBKgE`) — strictly domain-, stack-, topology-, and wire-token-agnostic (`BOLD ALL-CAPS` symbolic placeholders only).
3. **Deployment Binding:** `LSA Runtime Binding Profile` (`1ennvP6iytno5SzIsV7lQ2Z0qOJ6eTPlL0lOUjShteWA`) — binds concrete stack ports, domain gates, wire-token literals (`[MOD-01]`..`[MOD-08]`), and Navigable Context Graph (`[MOD-09]`) schemas.

## 2. Top-Down Cascade Rules
- Editorial clarifications refine LSM/LSA in place without bumping code conformance versions.
- Substantive Principle or Invariant changes cascade top-down in a single pass: `LSM (vX.Y)` -> `Book Roadmap` -> `LSA Specification (vX.Y.Z)` -> `LSA Runtime Binding Profile (vX.Y)` -> `[LSA_SPEC_VERSION]` header on Master Ledger.
- Keep zero biological/cellular metaphors (`membrane`, `metabolism`, `mitosis`, `immune`, `skeleton`, `flesh`) and zero trading/domain leaks inside `LSM` or `LSA Specification`.
- Stage runtime conformance & `--spec-drift` attestation tasks exclusively via `Nexus State Bus Inbox` (`T-NEXT`, `PLACEMENT: NEXT_BURST`, `[EOF_READY]`), updating any unconsumed conformance drop-file in place rather than stacking redundant drafts.
