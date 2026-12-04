---
name: nexus-state-bus
description: Canonical Gemini Cloud operational skill for reading Master Ledger state/locks and staging lock-free T-NEXT directives into Nexus State Bus Inbox (LSA v5.3.3 / Binding Profile v1.5).
---

# Nexus State Bus — Cloud Architect Skill (`[GEMINI_CLOUD]`)

## 1. Canonical Document & Folder IDs (Strictly ID-Addressed)
- **Root Phronarch Folder (`"/Phronarch"`):** `1trij1I7eEO8susYDhhr3aGqxqXlm37Y_`
  - **Parent State Bus Folder (`"/Phronarch/Nexus State Bus & Ledgers"`):** `1dwXJi-2oZeacoFszeLb8mr_3CDh3YIqE`
    - **Nexus State Bus Ledger (Master Ledger Live Queue):** `1WHt9j9CvMB2kSUgJRuQPahVKM0rFwT-7VwKTXkK5DOs`
    - **Nexus State Bus Inbox (Lock-Free Intake):** `1E4hwzS2-U6gecXd5XKwppDPFvWGFZ3vw`
    - **Nexus State Bus Archives:** `1-YhtW4gy5MfS4hNL24neusUi2aTn6oSr`
- **Parent Spec Folder (`"LSM & LSA Documents"`):** `1vYonpIa_An-D_rYQVrS8HRWV56A8evrT`
  - **LSM Philosophy & Principles (v1.3 — under `"Living Systems Methodology (LSM)"`):** `1OoDgFW-cU2QOBXqrQd3cceFP4zGa3GtC1qaDdQ12RmQ`
  - **LSA Specification (v5.3.3 — under `"Living Systems Architecture (LSA)"`):** `1bvQEN_YN7degVN4cM-bNTQA0U1rctXinjHyB70mBKgE`
  - **LSA Runtime Binding Profile (v1.5 — under `"LSM/LSA Runtime Binding"`):** `1ennvP6iytno5SzIsV7lQ2Z0qOJ6eTPlL0lOUjShteWA`
  - **Full Manuscript (root of `"LSM & LSA Documents"`):** `1GNqQOAC-3b8bDHWSwPLvDxwIP_QHdB6jIYDgBS0Wx-o`
  - **Book Architecture & Chapter Roadmap (root of `"LSM & LSA Documents"`):** `1IEbJI9VhsLbqIQs8X1oOgWyGgP_Z3bZAmf4mLWkfNac`
- **GitHub State Bus Mirror:** `https://github.com/psycry/nexus-state-bus`

## 2. Atomic Operational Rules (`[MOD-01]` & `[MOD-05]`)
- Read the Master Ledger lock-free at any time by canonical Drive ID; skip reading the `LSA Runtime Binding Profile` unless touching a `[MOD-01]`..`[MOD-09]` boundary.
- **NEVER** mint `T-xxx` IDs or insert task lines directly into `Active & Queued Tasks` on the Master Ledger.
- Stage 100% of cloud-originated tasks as flat, unstyled plain-text Google Docs named `inbox-YYYYMMDD-HHMMSS-<slug>` inside `Nexus State Bus Inbox` (`1E4hwzS2-U6gecXd5XKwppDPFvWGFZ3vw`)—never tables, headings, or horizontal rules.
- Line 1 MUST be `PLACEMENT: NEXT_BURST` or `PLACEMENT: BACKLOG`.
- Use `T-NEXT` or `T-NEXT-1`, `T-NEXT-2` (with `DEPENDS_ON: T-NEXT-1`) placeholders so `THE-HIVE` sequences strictly monotonic `T-xxx` IDs above `[LAST_ISSUED_TASK_ID]`.
- End every Inbox drop-file with a standalone `[EOF_READY]` line.
- Restrict direct Master Ledger edits to `[LOCK_STATUS]: UNLOCKED` Tier-2 governance updates, standalone `=== CYCLE_CUT ===` horizon lines, and `<20,000`-char archive rotations.
- Prefix all cloud notes and staged directives with `[GEMINI_CLOUD]` (or `[OPERATOR_PSYCRY] / [GEMINI_CLOUD]` when co-authored).
