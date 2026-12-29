import React, { useCallback, useEffect, useRef, useState } from "react";
import { ActivityPanel, DoctorPanel, SystemMapPanel } from "./FleetPanels";

interface LeaseRecord {
  item_id: string;
  holder_host: string;
  fencing_epoch: number;
  acquired_at: string;
  expires_at: string;
  active: boolean;
}

interface TaskRecord {
  id: string;
  title: string;
  summary?: string;
  status: string;
  horizon: string;
  batch?: string;
  scope?: string;
  domain?: string;
  gate?: string;
  priority?: string;
  tier?: string;
  owners?: string[];
  objective?: string;
  operator_required: boolean;
  lease?: LeaseRecord | null;
}

interface InboxEnvelope {
  filename: string;
  eof_ready: boolean;
  size_bytes: number;
  modified_at: string;
  preview: string;
}

interface CompletionRecord {
  task_id: string;
  operator_id: string;
  commit_sha: string;
  verify_summary: string;
  rollback_cmd: string;
  completed_at_utc: string;
}

interface OpsState {
  ok: boolean;
  generated_at: string;
  lock_status: string;
  last_issued_task_id: string;
  cycle_cut_present: boolean;
  leases_online: boolean;
  leases_error: string;
  leases: LeaseRecord[];
  tasks: TaskRecord[];
  operator_required_count: number;
  active_run_count: number;
  backlog_count: number;
  inbox_envelopes: InboxEnvelope[];
  open_handoff_notes: string[];
  recent_completions: CompletionRecord[];
}

type FilterMode = "ALL" | "ACTIVE_RUN" | "OPERATOR_REQUIRED" | "BACKLOG";

export default function App() {
  const [state, setState] = useState<OpsState | null>(null);
  const [loading, setLoading] = useState(true);
  const [stale, setStale] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [operatorId, setOperatorId] = useState("OPERATOR_PSYCRY");
  const [filter, setFilter] = useState<FilterMode>("ALL");
  const [groupByScopeTier, setGroupByScopeTier] = useState(true);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [completingTask, setCompletingTask] = useState<string | null>(null);
  const [commitSha, setCommitSha] = useState("");
  const [verifySummary, setVerifySummary] = useState("");
  const [rollbackCmd, setRollbackCmd] = useState("");
  const reqSeqRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);

  const fetchState = useCallback(async () => {
    const seq = ++reqSeqRef.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const resp = await fetch("/api/ops/state", { cache: "no-store", signal: controller.signal });
      if (!resp.ok) {
        const text = await resp.text().catch(() => "");
        throw new Error(`HTTP ${resp.status}${text ? `: ${text.slice(0, 120)}` : ""}`);
      }
      const data = await resp.json();
      if (!data.ok) {
        throw new Error(data.error || "State endpoint returned ok=false");
      }
      if (seq === reqSeqRef.current) {
        setState(data);
        setStale(false);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (seq === reqSeqRef.current) {
        setStale(true);
        setFeedback({
          kind: "err",
          text: `Live state-bus endpoint unreachable (data stale): ${err instanceof Error ? err.message : String(err)}`,
        });
      }
    } finally {
      if (seq === reqSeqRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchState();
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        void fetchState();
      }
    }, 15000);
    return () => {
      window.clearInterval(timer);
      abortRef.current?.abort();
    };
  }, [fetchState]);

  const postAction = async (endpoint: string, payload: Record<string, string>, taskId: string) => {
    if (!operatorId.trim()) {
      setFeedback({ kind: "err", text: "Operator ID is required before mutating task state." });
      return false;
    }
    setBusyId(taskId);
    setFeedback(null);
    try {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const text = await resp.text();
      let data: { ok?: boolean; error?: string } = {};
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error(`HTTP ${resp.status}: non-JSON response`);
      }
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || `HTTP ${resp.status}`);
      }
      setFeedback({ kind: "ok", text: `${endpoint.split("/").pop()?.toUpperCase()} succeeded for ${taskId}` });
      await fetchState();
      return true;
    } catch (err) {
      setFeedback({ kind: "err", text: err instanceof Error ? err.message : String(err) });
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const handleCompleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingTask) return;
    const trimmedSha = commitSha.trim();
    const trimmedVerify = verifySummary.trim();
    if (trimmedSha.length < 7 || trimmedSha.length > 80) {
      setFeedback({ kind: "err", text: "Commit SHA must be 7–80 characters (e.g. phronarch@59a4fcda)." });
      return;
    }
    if (!trimmedVerify) {
      setFeedback({ kind: "err", text: "Verify summary is required." });
      return;
    }
    const ok = await postAction(
      "/api/ops/complete",
      {
        task_id: completingTask,
        operator_id: operatorId.trim(),
        commit_sha: trimmedSha,
        verify_summary: trimmedVerify,
        rollback_cmd: rollbackCmd.trim(),
      },
      completingTask,
    );
    if (ok) {
      setCompletingTask(null);
      setCommitSha("");
      setVerifySummary("");
      setRollbackCmd("");
    }
  };

  const visibleTasks = (state?.tasks ?? []).filter((t) => {
    if (filter === "ACTIVE_RUN") return t.horizon === "ACTIVE_RUN";
    if (filter === "OPERATOR_REQUIRED") return t.operator_required;
    if (filter === "BACKLOG") return t.horizon === "BACKLOG";
    return true;
  });

  return (
    <div className="shell">
      <div className="header">
        <div>
          <h1 className="title">Nexus State Bus — Human Ops Console</h1>
          <div className="sub">
            Live state-bus mirror &amp; <code>engine.lsa_leases</code> control plane (zero mock data)
            {state ? ` · Synced ${state.generated_at}` : ""}
          </div>
        </div>
        <div className="row">
          <label className="sub" htmlFor="op-id">Operator:</label>
          <input
            id="op-id"
            value={operatorId}
            onChange={(e) => setOperatorId(e.target.value)}
            placeholder="OPERATOR_PSYCRY"
          />
          <button type="button" onClick={() => void fetchState()} disabled={loading}>
            Refresh
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`banner ${feedback.kind === "ok" ? "ok" : "err"}`}>{feedback.text}</div>
      )}

      {state && !state.leases_online && (
        <div className="banner err">
          Degraded telemetry: <code>engine.lsa_leases</code> offline ({state.leases_error || "DB unreachable"}). Claim/Release actions will fail closed.
        </div>
      )}

      <DoctorPanel />
      <ActivityPanel />
      <SystemMapPanel />

      <div className="grid">
        <div className="card">
          <div className="kpi-label">LOCK_STATUS</div>
          <div className="kpi-val">{state?.lock_status ?? (loading ? "Loading..." : "UNAVAILABLE")}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Cycle Horizon</div>
          <div className="kpi-val">
            {state ? (state.cycle_cut_present ? "=== CYCLE_CUT === ACTIVE" : "EOF (UN-CUT)") : "—"}
          </div>
          <div className="sub">Last ID: {state?.last_issued_task_id ?? "—"}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Queue Breakdown</div>
          <div className="kpi-val">
            {state ? `${state.active_run_count} Active / ${state.backlog_count} Backlog` : "—"}
          </div>
          <div className="sub">OPERATOR_REQUIRED: {state?.operator_required_count ?? 0}</div>
        </div>
        <div className="card">
          <div className="kpi-label">Live Leases &amp; Inbox</div>
          <div className="kpi-val">
            {state ? `${state.leases.filter((l) => l.active).length} Active Leases` : "—"}
          </div>
          <div className="sub">Inbox Envelopes: {state?.inbox_envelopes.length ?? 0}</div>
        </div>
      </div>

      <div className="two-col">
        <div>
          <div className="row" style={{ marginBottom: 12 }}>
            {(["ALL", "ACTIVE_RUN", "OPERATOR_REQUIRED", "BACKLOG"] as FilterMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className={filter === mode ? "primary" : ""}
                onClick={() => setFilter(mode)}
              >
                {mode}
              </button>
            ))}
            <button
              type="button"
              className={groupByScopeTier ? "primary" : ""}
              onClick={() => setGroupByScopeTier((v) => !v)}
            >
              {groupByScopeTier ? "Grouped: Scope & Tier" : "View: Flat"}
            </button>
          </div>

          <div className="task-list">
            {(groupByScopeTier
              ? [...visibleTasks].sort((a, b) => {
                  const sa = (a.scope || a.batch || a.horizon || "UNSCOPED").toUpperCase();
                  const sb = (b.scope || b.batch || b.horizon || "UNSCOPED").toUpperCase();
                  if (sa !== sb) return sa.localeCompare(sb);
                  const ta = (a.tier || "UNSPECIFIED").toUpperCase();
                  const tb = (b.tier || "UNSPECIFIED").toUpperCase();
                  return ta.localeCompare(tb);
                })
              : visibleTasks
            ).map((t, idx, arr) => {
              const prev = idx > 0 ? arr[idx - 1] : null;
              const curScope = (t.scope || t.batch || t.horizon || "UNSCOPED").toUpperCase();
              const prevScope = prev ? (prev.scope || prev.batch || prev.horizon || "UNSCOPED").toUpperCase() : "";
              const curTier = (t.tier || "UNSPECIFIED").toUpperCase();
              const prevTier = prev ? (prev.tier || "UNSPECIFIED").toUpperCase() : "";
              const showGroupHdr = groupByScopeTier && (curScope !== prevScope || curTier !== prevTier);
              const showCut =
                !groupByScopeTier &&
                filter === "ALL" &&
                state?.cycle_cut_present &&
                prev?.horizon === "ACTIVE_RUN" &&
                t.horizon === "BACKLOG";
              return (
                <React.Fragment key={t.id}>
                  {showGroupHdr && (
                    <div className="group-hdr">
                      <span>{curScope}</span>
                      <span className="badge">{curTier}</span>
                    </div>
                  )}
                  {showCut && <div className="task-item cut">=== CYCLE_CUT === (Backlog Below)</div>}
                  <div className="task-item">
                    <div className="header" style={{ marginBottom: 6 }}>
                      <div className="row">
                        <strong className="mono">{t.id}</strong>
                        {(t.owners ?? []).map((o) => (
                          <span key={o} className="badge warn">[FOR:{o}]</span>
                        ))}
                        {t.tier && <span className="badge">{t.tier}</span>}
                        {t.priority && <span className="badge ok">{t.priority}</span>}
                        {t.scope && <span className="badge">{t.scope}</span>}
                        {t.domain && <span className="badge">{t.domain}</span>}
                        {t.gate && (
                          <span className={`badge ${t.operator_required ? "warn" : "ok"}`}>{t.gate}</span>
                        )}
                        <span className="badge">{t.horizon}</span>
                      </div>
                      <div className="row">
                        {t.lease ? (
                          <button
                            type="button"
                            disabled={stale || busyId === t.id}
                            onClick={() =>
                              void postAction("/api/ops/release", { task_id: t.id, operator_id: operatorId.trim() }, t.id)
                            }
                          >
                            Release ({t.lease.holder_host})
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="primary"
                            disabled={stale || busyId === t.id}
                            onClick={() =>
                              void postAction("/api/ops/claim", { task_id: t.id, operator_id: operatorId.trim() }, t.id)
                            }
                          >
                            Claim Lease
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={stale || busyId === t.id}
                          onClick={() => setCompletingTask(completingTask === t.id ? null : t.id)}
                        >
                          Complete...
                        </button>
                      </div>
                    </div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{t.summary || t.title}</div>
                    {t.objective && <div className="sub">{t.objective}</div>}

                    {completingTask === t.id && (
                      <form onSubmit={handleCompleteSubmit} style={{ marginTop: 10, display: "grid", gap: 8 }}>
                        <input
                          required
                          placeholder="Commit SHA (e.g. phronarch@59a4fcda)"
                          value={commitSha}
                          onChange={(e) => setCommitSha(e.target.value)}
                        />
                        <input
                          required
                          placeholder="Verify summary (e.g. tsc + vite build + /health 200)"
                          value={verifySummary}
                          onChange={(e) => setVerifySummary(e.target.value)}
                        />
                        <input
                          placeholder="Rollback command (optional)"
                          value={rollbackCmd}
                          onChange={(e) => setRollbackCmd(e.target.value)}
                        />
                        <div className="row">
                          <button type="submit" className="primary" disabled={busyId === t.id}>
                            Record Completion Provenance
                          </button>
                          <button type="button" onClick={() => setCompletingTask(null)}>
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                </React.Fragment>
              );
            })}
            {!loading && visibleTasks.length === 0 && (
              <div className="card sub">No tasks match the selected filter.</div>
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="card">
            <div className="kpi-label" style={{ marginBottom: 8 }}>Active Leases (engine.lsa_leases)</div>
            {state?.leases.length ? (
              state.leases.map((l) => (
                <div key={`${l.item_id}-${l.fencing_epoch}`} style={{ marginBottom: 8 }}>
                  <div className="mono">
                    <strong>{l.item_id}</strong> · {l.holder_host} (epoch {l.fencing_epoch})
                  </div>
                  <div className="sub">Expires: {l.expires_at}</div>
                </div>
              ))
            ) : (
              <div className="sub">No active leases recorded.</div>
            )}
          </div>

          <div className="card">
            <div className="kpi-label" style={{ marginBottom: 8 }}>Inbox Envelopes</div>
            {state?.inbox_envelopes.length ? (
              state.inbox_envelopes.map((env) => (
                <div key={env.filename} style={{ marginBottom: 8 }}>
                  <div className="row">
                    <span className="mono">{env.filename}</span>
                    <span className={`badge ${env.eof_ready ? "ok" : "warn"}`}>
                      {env.eof_ready ? "[EOF_READY]" : "STAGING"}
                    </span>
                  </div>
                  <div className="sub">{env.preview}</div>
                </div>
              ))
            ) : (
              <div className="sub">Inbox queue empty.</div>
            )}
          </div>

          <div className="card">
            <div className="kpi-label" style={{ marginBottom: 8 }}>Open Agent Handoff Notes</div>
            {state?.open_handoff_notes.length ? (
              state.open_handoff_notes.map((n, i) => (
                <div key={i} className="sub" style={{ marginBottom: 8 }}>
                  {n.slice(0, 220)}
                  {n.length > 220 ? "..." : ""}
                </div>
              ))
            ) : (
              <div className="sub">No open handoff notes.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
