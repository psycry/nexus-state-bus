/**
 * T-599: Live Fleet Cockpit panels — agent activity & audit staleness, shipped-systems map, and read-only Fleet Doctor.
 * Every value is rendered from live `/api/ops/*` payloads; missing probes render as their explicit status strings.
 */
import React, { useEffect, useRef, useState } from "react";

const POLL_MS = 15_000;

function usePoll<T>(url: string): { data: T | null; error: string | null } {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      abortRef.current?.abort();
      const ctl = new AbortController();
      abortRef.current = ctl;
      try {
        const r = await fetch(url, { cache: "no-store", signal: ctl.signal });
        const j = await r.json();
        if (!alive) return;
        if (!r.ok || j?.ok === false) throw new Error(j?.error || `HTTP ${r.status}`);
        setData(j as T);
        setError(null);
      } catch (e: any) {
        if (alive && e?.name !== "AbortError") setError(String(e?.message || e));
      }
    };
    void tick();
    const id = window.setInterval(tick, POLL_MS);
    return () => {
      alive = false;
      window.clearInterval(id);
      abortRef.current?.abort();
    };
  }, [url]);
  return { data, error };
}

interface Commit { sha: string; committed_at: string; author: string; subject: string }
interface Unreviewed { repo: string; commit_sha: string; tasks?: string[]; builder_family?: string; scope?: string; age_h: number | null }
interface Activity {
  generated_at: string;
  host: string;
  lock_status: string;
  last_issued_task_id: string;
  leases: { backend: string; items: string[]; error?: string };
  pending_inbox_envelopes: number;
  audit_backlog: { available: boolean; reason?: string; unreviewed_count?: number; oldest_age_h?: number | null; stale_badge?: boolean; stale_rule?: string; unreviewed?: Unreviewed[] };
  provider_waterfall: { chain: string[]; cooldowns: Record<string, unknown>; claude_cli_overflow_allowed: boolean; agy_claude_models_exposed: string };
  commits: Record<string, Commit[]>;
}
interface Card { name: string; status: "LIVE" | "BUILT_INERT" | "PARKED_TIER2_GATE" | "ARCHIVED"; evidence: string }
interface SystemMap {
  cards: Card[];
  ncg_nodes: { repo: string; node_id: string; title: string; scope: string; token_est?: number; edges: string[] }[];
  scope_buckets: { bucket: string; repo_root: string; deploy_root: string; ncg_namespace: string; tier_floor: string }[];
}
interface Doctor {
  generated_at: string;
  host: string;
  http_probes: { name: string; url: string; ok: boolean; evidence: string; details?: Record<string, unknown> }[];
  tcp_probes: { name: string; port: number; open: boolean }[];
  units: { unit: string; user: boolean; state: string }[];
  resources: { ram_pct: number | null; ram_cap_pct: number; disk_pct: number; disk_free_gb: number; disk_cap_pct: number; ram_over_cap: boolean; disk_over_cap: boolean };
  key_presence: { label: string; file: string; groups: { keys: string[]; status: string }[] }[];
  secret_files: { label: string; status: string; mode?: string }[];
  sha_parity?: {
    repo: string;
    origin_head: string;
    disk_head: string;
    running_sha: string;
    origin_relation: string;
    drift: string[];
    sha_drift_kind?: "IN_SYNC" | "DOCS_ONLY" | "CODE_DRIFT" | "N/A";
    sha_drift_label?: string;
    sha_drift_tooltip?: string;
  }[];
  problems: string[];
}

const statusClass = (s: string) =>
  s === "LIVE" || s === "PRESENT" || s === "active" || s === "IN_SYNC" ? "ok" : s === "PARKED_TIER2_GATE" || s === "BEHIND_ORIGIN" ? "warn" : s === "ARCHIVED" ? "" : "danger";

const Err: React.FC<{ error: string | null }> = ({ error }) => (error ? <div className="banner err">{error}</div> : null);

export const ActivityPanel: React.FC = () => {
  const { data, error } = usePoll<Activity>("/api/ops/activity");
  const ab = data?.audit_backlog;
  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="kpi-label">Live Agent Activity · {data?.host ?? "…"}</div>
        {ab?.available && (
          <span className={`badge ${ab.stale_badge ? "danger" : "ok"}`} title={ab.stale_rule}>
            Cross-family audit backlog: {ab.unreviewed_count} unreviewed{ab.oldest_age_h != null ? ` · oldest ${ab.oldest_age_h}h` : ""}
          </span>
        )}
      </div>
      <Err error={error} />
      {data && (
        <>
          <div className="sub">
            LOCK_STATUS {data.lock_status} · last ID {data.last_issued_task_id} · leases ({data.leases.backend}):{" "}
            {data.leases.items.length ? data.leases.items.join(", ") : "none"} · pending Inbox envelopes {data.pending_inbox_envelopes}
          </div>
          <div className="sub">
            Provider waterfall {data.provider_waterfall.chain.join(" → ")} · Claude CLI overflow{" "}
            {data.provider_waterfall.claude_cli_overflow_allowed ? "ALLOWED" : "off"} · agy Claude models: {data.provider_waterfall.agy_claude_models_exposed} · cooldowns:{" "}
            {Object.keys(data.provider_waterfall.cooldowns || {}).length ? JSON.stringify(data.provider_waterfall.cooldowns) : "none"}
          </div>
          {ab?.stale_badge && ab.unreviewed && (
            <ul className="sub">
              {ab.unreviewed.map((u) => (
                <li key={`${u.repo}@${u.commit_sha}`}>
                  {u.repo}@{u.commit_sha} {u.tasks?.join(",")} ({u.builder_family}) {u.age_h != null ? `${u.age_h}h` : ""} — {u.scope}
                </li>
              ))}
            </ul>
          )}
          <div className="grid" style={{ marginTop: 10 }}>
            {Object.entries(data.commits).map(([repo, rows]) => (
              <div key={repo}>
                <div className="kpi-label">{repo}</div>
                {rows.length === 0 ? <div className="sub">not on this host</div> : rows.slice(0, 6).map((c) => (
                  <div className="sub" key={c.sha} title={`${c.author} · ${c.committed_at}`}>
                    <code>{c.sha}</code> {c.subject.slice(0, 70)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export const SystemMapPanel: React.FC = () => {
  const { data, error } = usePoll<SystemMap>("/api/ops/system-map");
  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="kpi-label">Shipped Systems Map</div>
      <Err error={error} />
      {data && (
        <>
          <div className="grid" style={{ marginTop: 10 }}>
            {data.cards.map((c) => (
              <div className="card" key={c.name} style={{ padding: 10 }}>
                <span className={`badge ${statusClass(c.status)}`}>{c.status}</span>
                <div style={{ fontWeight: 600, marginTop: 6 }}>{c.name}</div>
                <div className="sub">{c.evidence}</div>
              </div>
            ))}
          </div>
          <div className="kpi-label" style={{ marginTop: 10 }}>NCG nodes ({data.ncg_nodes.length})</div>
          <div className="sub">
            {data.ncg_nodes.map((n) => `${n.node_id} ${n.title}${n.token_est ? ` (${n.token_est}t)` : ""}`).join(" · ")}
          </div>
          <div className="kpi-label" style={{ marginTop: 10 }}>Scope buckets</div>
          <div className="sub">{data.scope_buckets.map((b) => `${b.bucket} → ${b.deploy_root} [${b.tier_floor}]`).join(" · ")}</div>
        </>
      )}
    </div>
  );
};

export const DoctorPanel: React.FC = () => {
  const { data, error } = usePoll<Doctor>("/api/ops/doctor");
  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="kpi-label">Fleet Doctor (read-only) · {data?.host ?? "…"}</div>
        {data && <span className={`badge ${data.problems.length ? "danger" : "ok"}`}>{data.problems.length ? `${data.problems.length} problem(s)` : "all green"}</span>}
      </div>
      <Err error={error} />
      {data && (
        <>
          {data.problems.length > 0 && <div className="sub">Problems: {data.problems.join(", ")}</div>}
          <div className="sub">
            RAM {data.resources.ram_pct ?? "?"}% / cap {data.resources.ram_cap_pct}% · disk {data.resources.disk_pct}% ({data.resources.disk_free_gb} GB free) / cap{" "}
            {data.resources.disk_cap_pct}%
          </div>
          <div className="grid" style={{ marginTop: 10 }}>
            {data.http_probes.map((p) => (
              <div key={p.name}>
                <span className={`badge ${p.ok ? "ok" : "danger"}`}>{p.evidence}</span> {p.name}
                {p.details && <div className="sub">{Object.entries(p.details).map(([k, v]) => `${k}=${String(v)}`).join(" · ")}</div>}
              </div>
            ))}
            {data.tcp_probes.map((t) => (
              <div key={t.name}>
                <span className={`badge ${t.open ? "ok" : "danger"}`}>{t.open ? "open" : "closed"}</span> {t.name} :{t.port}
              </div>
            ))}
            {data.units.map((u) => (
              <div key={u.unit}>
                <span className={`badge ${statusClass(u.state)}`}>{u.state}</span> {u.unit}
                {u.user ? " (user)" : ""}
              </div>
            ))}
          </div>
          <div className="kpi-label" style={{ marginTop: 10 }}>Secret presence (values never read)</div>
          <div className="sub">
            {data.secret_files.map((s) => `${s.label}: ${s.status}`).join(" · ")}
            {data.key_presence.map((k) => ` · ${k.label} (${k.file}): ${k.groups.map((g) => `${g.keys.join("|")}=${g.status}`).join(", ")}`).join("")}
          </div>
          {data.sha_parity && (
            <div className="table-wrap" style={{ marginTop: 10 }}>
              <table style={{ width: "100%", fontSize: 12 }}>
                <thead>
                  <tr><th align="left">repo</th><th align="left">origin</th><th align="left">disk SHA</th><th align="left">running SHA</th><th align="left">status</th></tr>
                </thead>
                <tbody>
                  {data.sha_parity.map((r) => {
                    const isDocsOnly = r.sha_drift_kind === "DOCS_ONLY";
                    const hasRealDrift = r.drift.length > 0;
                    const badgeCls = hasRealDrift ? "danger" : isDocsOnly ? "warn" : statusClass(r.origin_relation);
                    const label = hasRealDrift
                      ? (r.sha_drift_label || r.drift.join(","))
                      : isDocsOnly
                        ? (r.sha_drift_label || `DOCS_ONLY (run ${r.running_sha.slice(0, 7)} ≠ disk ${r.disk_head.slice(0, 7)})`)
                        : r.origin_relation;
                    return (
                      <tr key={r.repo}>
                        <td>{r.repo}</td><td><code>{r.origin_head}</code></td><td><code>{r.disk_head}</code></td><td><code>{r.running_sha}</code></td>
                        <td><span className={`badge ${badgeCls}`} title={r.sha_drift_tooltip || undefined}>{label}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};
