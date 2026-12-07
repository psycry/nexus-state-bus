# T-248 Secrets Hygiene Audit Report (2026-12-07)

## 1. Local Workstation Key Files & Permissions
- `/home/psycry/.gemini/settings.json`: NOT_PRESENT
- `/home/psycry/.gemini/antigravity/settings.json`: NOT_PRESENT
- `/home/psycry/.config/agy/settings.json`: NOT_PRESENT
- `/home/psycry/.claude/settings.json`: NOT_PRESENT
- `/home/psycry/.codex/config.toml`: NOT_PRESENT
- `/home/psycry/Projects/phronarch/.env`: mode=`0o755` (WARN_PERMS_TOO_BROAD) | contains_key_field=`True`
- `/home/psycry/Projects/agent_smith/.env`: NOT_PRESENT

## 2. Repository & State-Bus Secret Leak Scan (Zero Secrets Printed)
- `/home/psycry/Projects/phronarch` tracked files scan: `2` raw secret token hits (execution/scratch/verify_t228_backfill_telemetry_mirror.ts, ledger/headlines.json)
- `/home/psycry/Projects/agent_smith` tracked files scan: `2` raw secret token hits (tests/test_t081_agy_cutover.py, ui/dashboard_state.json)
- `/home/psycry/Projects/nexus-state-bus` tracked files scan: `1` raw secret token hits (ui/dashboard_state.json)
- `/home/psycry/Projects/hive` tracked files scan: `0` raw secret token hits (CLEAN)

## 3. THE-HIVE Key Files & Permissions
- `/home/opc/.gemini/settings.json`: ROOT_ONLY_RESTRICTED (inaccessible to non-root)
- `/root/.gemini/settings.json`: ROOT_ONLY_RESTRICTED (inaccessible to non-root)
- `/root/phronarch/.env`: ROOT_ONLY_RESTRICTED (inaccessible to non-root)
- `/opt/agent_smith/.env`: NOT_PRESENT
- `/root/.config/rclone/rclone.conf`: ROOT_ONLY_RESTRICTED (`0600 root:root`)

## 4. Recommended Follow-Ups (Pending Operator Approval — Zero Keys Moved/Rotated)
1. Tighten local `/home/psycry/Projects/phronarch/.env` from `0755` to `0600` (`chmod 600`).
2. Verify `ui/dashboard_state.json` regex match is only a non-secret token/hash (or scrub if sensitive); `verify_t228` and `test_t081` matches are synthetic unit-test redaction fixtures.
