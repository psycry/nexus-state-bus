# Digital Nomad LLC — Fresh Workstation & Cloud Takeover Bootstrap (`BOOTSTRAP.md`)

> **Architecture Conformance:** `LSA v5.4.0` (`LSM v1.4` | `LSA Runtime Binding Profile v3.0` | `LSA-INV-01..09`)  
> **Single Lease & Sequence Authority:** `THE-HIVE` (OCI Ampere A1 `4 OCPUs / 24 GB RAM`, Always-Free)  
> **Google Drive Containers (ID-Addressed):** `"/Phronarch"` (`1trij1I7eEO8susYDhhr3aGqxqXlm37Y_`) $\rightarrow$ `"Nexus State Bus & Ledgers"` (`1dwXJi-2oZeacoFszeLb8mr_3CDh3YIqE`) & `"LSM & LSA Documents"` (`1vYonpIa_An-D_rYQVrS8HRWV56A8evrT`)

---

## 1. Clone Fleet Repositories

```bash
mkdir -p ~/Projects && cd ~/Projects
for repo in nexus-state-bus phronarch hive agent_smith; do
  git clone git@github.com:psycry/${repo}.git
done
```

## 2. Establish Port-443 / Tailscale Tunnel to `THE-HIVE`

Works from restricted public/library Wi-Fi where outbound SSH port `22` is blocked:

```bash
# Ensure cloudflared is installed, then add ~/.ssh/config entry:
cat >> ~/.ssh/config << 'EOF'
Host the-hive-cf
    HostName ssh-hive.<YOUR_CF_TUNNEL_DOMAIN_OR_ACCESS_HOST>
    User opc
    IdentityFile ~/.ssh/id_ed25519
    ProxyCommand cloudflared access ssh --hostname %h
EOF

# Verify THE-HIVE single-authority lease & headroom connectivity:
cd ~/Projects/agent_smith
python3 -m engine.lsa_leases --headroom
```

*(Fallback from port-blocked networks without SSH tunnel: `python3 ~/Projects/agent_smith/scripts/oci_run.py --cf-tunnel` via `~/.oci/config`.)*

## 3. Restore Out-of-Band Secrets (`[MOD-03]`)

- Never commit or paste secrets into Git, Google Docs, or chat.
- Restore local `.env` files (`~/Projects/agent_smith/.env`, `~/Projects/phronarch/.env`) exclusively from the operator password vault or pull read-only config from `/root/phronarch/.env` / `/opt/agent_smith/.env` over `ssh the-hive-cf`.

## 4. Bind Host Identity & Enable State Bus Poller

```bash
mkdir -p ~/.config
echo '{"environment": "ANTIGRAVITY_IDE"}' > ~/.config/nexus_env.json

systemctl --user enable --now nexus-state-bus.service
python3 -m engine.lsa_leases --spec-drift
python3 -m engine.lsa_leases --verify-no-secrets
```

## 5. 1-Step Gemini Cloud Skill Restoration

If migrating or setting up a fresh Gemini Cloud Architect workspace, import the two canonical skill files mirrored in this repository:
- [`skills/nexus-state-bus/SKILL.md`](skills/nexus-state-bus/SKILL.md)
- [`skills/lsa-spec-ledger-sync/SKILL.md`](skills/lsa-spec-ledger-sync/SKILL.md)

Canonical living documents remain linked in [`bindings/lsa_runtime_binding_profile.md`](bindings/lsa_runtime_binding_profile.md) and [`graph/`](graph/).

## 6. Zed Dual-Agent, Boot-Chain Wiring, Bucket Grammar & Single-Gate Deploy Rule (Profile v3.0)

- **Single-Gate End-to-End Deploy Authorization (`[MOD-03]` / `[MOD-04]`):** Once the operator confirms a `[PREFLIGHT_GATE]` (or during an authorized Active Ledger Run / auto-proceeding Tier-0 routine pass), that single confirmation covers the complete uninterrupted Builder lifecycle—code edits, deterministic verification probes, local atomic commits, `git push`, `THE-HIVE` (`a1`) `sudo` mirror sync, and paper/non-live container deploy plus `/health` verification—with zero secondary mid-run deploy re-gating whenever `armed_live=0` and `.env` secrets remain untouched.
- **Zed dual-agent setup** (`~/.config/zed/settings.json` → `agent_servers`): `claude-acp` (Claude via ACP, default model `claude-sonnet-5`) and `antigravity-acp` (Gemini via ACP, default model `gemini-4-hydrogen`, `thinking_level: medium`) run side-by-side as independent ACP agents, each with its own Plan/Auto permission mode and model default; `opencode` (`gemini-4-neon`, `effort: medium`) is wired as a third profile.
- **Headless auth & key isolation (`Garuda` + `THE-HIVE` / `a1`):** Plan-backed interactive sessions (`claude` CLI, `claude-acp`, `antigravity-acp`, and `agy`) run with `ANTHROPIC_API_KEY` and `GEMINI_API_KEY` unset/empty so interactive or MCP calls never consume billed API fallback credits unintentionally.
- **`bootloader.md` boot chain & bucket grammar (Profile v3.0):** `GEMINI.md` / `AGENTS.md` / `CLAUDE.md` are `0444` `@bootloader.md` shims; `bootloader.md` (`0444`, SHA-256-pinned, byte-identical across `phronarch`, `agent_smith`, `hive`, and `nexus-state-bus`) holds the session-boot checklist, layered `binding_settings.md` config contract (including `[SCOPE:BOUNDARY_ID] [DOMAIN:CLASS] [GATE:AUTHORITY]` bucket mappings in `scope_bucket_mappings`), vendor-shim routing, and Inbox-only intake rule. `SOUL.md` is unchanged.
- **Git hooks:** `.git/hooks/post-merge` / `post-checkout` / `post-rewrite` re-assert `0444` on `SOUL.md`, `GEMINI.md`, `AGENTS.md`, `CLAUDE.md`, and `bootloader.md` after every merge/checkout/rewrite, since Git does not preserve the owner-write bit on checked-out blobs.
- **`claw-mcp-server` MCP wiring:** Registered under `context_servers` in Zed and `mcpServers` in `~/.claude.json` with explicit empty `ANTHROPIC_API_KEY` / `GEMINI_API_KEY` environment overrides.

## Execution Loop, Drive/Keep Hygiene & Model Discipline

1. **Execution Loop (Master Ledger Rule 8):**
   - Prioritize operator tasks before greenfield cycles.
   - Antigravity (`agy`) must verify `Agent Smith` outputs; use clean cycle cuts (`=== CYCLE_CUT ===` / `[NEXT_AUTONOMOUS_CYCLE]`).
   - Never purge mock data without explicit human sign-off.
2. **Drive & Keep Storage Hygiene:**
   - Mirror any human-assigned action items to **Google Keep** (do not use Google Tasks).
   - Create any new Google Drive files/folders in **Drive root** (never inside shared folders, which hang on permission prompts) and notify the operator when creating root folders.
3. **Model & Revenue Discipline:**
   - Use lightweight/local models for routine agent coordination; reserve high-reasoning models for complex engineering. Check quotas via `agy /usage`.
   - Optimize product and trading system decisions (Phronarch, Digital Nomad LLC) for sustained revenue and profitability.
