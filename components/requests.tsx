"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { RequestItem } from "@/lib/types";
import { Icon } from "./icons";
import { EmptyState, formatDate, PageHeader, StatusPill, ViewToolbar } from "./ui";

type Mutate = (resource: string, method: string, body: unknown, key?: string) => Promise<boolean>;
const steps = ["Confirm demo label", "Check mock inventory", "Prepare simulated response", "Record completion"];

function RequestDialog({
  initial,
  onClose,
  onSubmit,
}: {
  initial?: RequestItem;
  onClose: () => void;
  onSubmit: (body: Record<string, unknown>, id?: string) => Promise<boolean>;
}) {
  const [status, setStatus] = useState<RequestItem["status"]>(initial?.status ?? "Received");
  const [checklist, setChecklist] = useState<boolean[]>(initial?.checklist ?? [false, false, false, false]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const body = {
      type: String(form.get("type")),
      subjectLabel: String(form.get("subjectLabel")).trim().toUpperCase(),
      source: String(form.get("source")),
      status,
      checklist,
    };
    const success = await onSubmit(body, initial?.requestId);
    if (success) onClose();
    else setError("The simulated request could not be saved. Check the workspace notice and try again.");
    setSaving(false);
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="modal request-modal" onSubmit={submit}>
        <div className="modal-head"><div><div className="modal-title">{initial ? `Process ${initial.requestId}` : "Log a simulated request"}</div><div className="modal-description">Use an invented demo label only. This does not submit or fulfill a real privacy request.</div></div><button className="close-button" type="button" onClick={onClose} aria-label="Close dialog"><Icon name="close" size={16} /></button></div>
        {!initial ? <div className="form-grid">
          <label className="form-field"><span className="form-label">Request type</span><select className="form-select" name="type"><option>Access</option><option>Delete</option><option>Export</option><option>Correct</option></select></label>
          <label className="form-field"><span className="form-label">Intake channel</span><select className="form-select" name="source"><option>Web form</option><option>Email</option><option>Support</option></select></label>
          <label className="form-field full"><span className="form-label">Synthetic subject label</span><input className="form-input" name="subjectLabel" pattern="DEMO-[A-Za-z0-9-]{3,24}" maxLength={29} required defaultValue="DEMO-SUBJECT-2049" /></label>
        </div> : <>
          <div className="request-detail-banner"><span className="request-detail-icon"><Icon name="inbox" size={17} /></span><div><strong>{initial.type} request · {initial.subjectLabel}</strong><span>Received {formatDate(initial.receivedAt)} via {initial.source} · Due {formatDate(initial.dueAt)}</span></div><StatusPill value={initial.status} /></div>
          <div className="section-label">Fictional processing checklist</div>
          <div className="checklist">{steps.map((step, index) => <label className="checklist-row" key={step}><input type="checkbox" checked={checklist[index] ?? false} onChange={(event) => setChecklist((current) => current.map((value, i) => i === index ? event.target.checked : value))} /><span className="checklist-box">{checklist[index] ? <Icon name="check" size={12} /> : null}</span><span>{step}</span></label>)}</div>
          <label className="form-field status-field"><span className="form-label">Illustrative status</span><select className="form-select" value={status} onChange={(event) => setStatus(event.target.value as RequestItem["status"])}><option>Received</option><option>In progress</option><option>Review</option><option>Completed</option></select></label>
          {status === "Completed" && !checklist.every(Boolean) && <div className="inline-hint">Complete all checklist steps before marking the record complete.</div>}
        </>}
        <div className="form-note"><Icon name="lock" size={13} /><span>Never enter a real name, email, account number, or request details.</span></div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-actions"><button className="button button-secondary" disabled={saving} onClick={onClose} type="button">Cancel</button><button className="button button-primary" disabled={saving || Boolean(initial && status === "Completed" && !checklist.every(Boolean))} type="submit">{saving ? "Saving…" : initial ? "Save progress" : "Log demo request"}</button></div>
      </form>
    </div>
  );
}

export function RequestsView({ requests, search, mutate }: { requests: RequestItem[]; search: string; mutate: Mutate }) {
  const [dialog, setDialog] = useState<"new" | RequestItem | null>(null);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return requests.filter((request) => !query || `${request.requestId} ${request.type} ${request.subjectLabel} ${request.status}`.toLowerCase().includes(query));
  }, [requests, search]);
  const openCount = requests.filter((item) => item.status !== "Completed").length;
  const needsReview = requests.filter((item) => item.status === "Received" || item.status === "Review").length;

  return (
    <>
      <PageHeader eyebrow="Privacy operations · Intake" title="Privacy requests" description="A fictional queue for practicing request triage, checklist progress, and status updates." action={<><button className="button button-secondary" type="button"><Icon name="download" size={14} /> Export queue</button><button className="button button-primary" onClick={() => setDialog("new")} type="button"><Icon name="plus" size={14} /> Log demo request</button></>} />
      <div className="request-stats">
        <div className="card request-stat"><span className="stat-icon amber-icon"><Icon name="inbox" size={15} /></span><div><span className="summary-label">Open requests</span><strong>{openCount}</strong></div><span className="stat-hint">Simulated queue</span></div>
        <div className="card request-stat"><span className="stat-icon muted-icon"><Icon name="clock" size={15} /></span><div><span className="summary-label">Needs review</span><strong>{needsReview}</strong></div><span className="stat-hint">Received or review status</span></div>
        <div className="card request-stat"><span className="stat-icon"><Icon name="check" size={15} /></span><div><span className="summary-label">Completed</span><strong>{requests.filter((item) => item.status === "Completed").length}</strong></div><span className="stat-hint">Checklist finished</span></div>
      </div>
      <div className="card view-card">
        <ViewToolbar title="Request queue" count={filtered.length}><button className="filter-button"><Icon name="filter" size={13} /> All statuses <Icon name="chevron" size={11} style={{ transform: "rotate(90deg)" }} /></button></ViewToolbar>
        {filtered.length ? <div className="table-wrap"><table className="requests-table"><thead><tr><th>Request</th><th>Type</th><th>Demo subject label</th><th>Received</th><th>Due</th><th>Checklist</th><th>Status</th><th /></tr></thead><tbody>
          {filtered.map((request) => <tr key={request.requestId}>
            <td><div className="stack-cell"><strong>{request.requestId}</strong><span>{request.source} intake</span></div></td><td>{request.type}</td><td><span className="subject-token">{request.subjectLabel}</span></td><td>{formatDate(request.receivedAt)}</td><td><strong className="date-emphasis">{formatDate(request.dueAt, { month: "short", day: "numeric" })}</strong></td>
            <td><div className="request-checklist">{steps.map((step, i) => <span className={`check ${request.checklist[i] ? "done" : ""}`} key={step} title={step}>{request.checklist[i] ? <Icon name="check" size={10} /> : i + 1}</span>)}</div></td>
            <td><StatusPill value={request.status} /></td><td><button className="button button-secondary process-button" onClick={() => setDialog(request)} type="button">{request.status === "Completed" ? "View" : "Process"} <Icon name="arrow" size={12} /></button></td>
          </tr>)}
        </tbody></table></div> : <EmptyState icon="inbox" title={search ? "No matching requests" : "No requests logged"} detail="Create a synthetic demo request to exercise the local workflow." />}
      </div>
      <div className="callout"><Icon name="alert" size={14} /><p><strong>Simulation only.</strong> No real DSARs are accepted, fulfilled, or communicated. Use synthetic labels only; do not enter personal information.</p></div>
      {dialog && <RequestDialog initial={dialog === "new" ? undefined : dialog} onClose={() => setDialog(null)} onSubmit={(body, id) => mutate("requests", id ? "PATCH" : "POST", id ? { status: body.status, checklist: body.checklist } : body, id)} />}
    </>
  );
}
