# Digital Nomad LLC — Fresh Workstation & Cloud Takeover Bootstrap (`BOOTSTRAP.md`)

> **Architecture Conformance:** `LSA v5.3.3` (`LSM v1.3` | `LSA Runtime Binding Profile v1.5` | `LSA-INV-01..09`)  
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
