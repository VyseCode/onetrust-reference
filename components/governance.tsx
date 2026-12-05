"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { AuditItem, PolicyItem } from "@/lib/types";
import { Icon } from "./icons";
import { EmptyState, formatDate, PageHeader, StatusPill, ViewToolbar } from "./ui";

type Mutate = (resource: string, method: string, body: unknown, key?: string) => Promise<boolean>;

function PolicyDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (body: Record<string, unknown>) => Promise<boolean> }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    const success = await onCreate({
      title: String(form.get("title")),
      version: String(form.get("version")),
      owner: String(form.get("owner")),
      audienceCount: Number(form.get("audienceCount")),
      acknowledgedCount: 0,
      status: "Active",
    });
    setSaving(false);
    if (success) onClose();
    else setError("The illustrative policy could not be saved.");
  }
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <form className="modal" onSubmit={submit}>
      <div className="modal-head"><div><div className="modal-title">Add a policy record</div><div className="modal-description">Track a fictional policy and its demo acknowledgment audience.</div></div><button className="close-button" onClick={onClose} type="button" aria-label="Close dialog"><Icon name="close" size={16} /></button></div>
      <div className="form-grid"><label className="form-field full"><span className="form-label">Policy title</span><input className="form-input" name="title" required maxLength={120} placeholder="e.g. Information handling guide" /></label><label className="form-field"><span className="form-label">Version</span><input className="form-input" name="version" required maxLength={30} placeholder="1.0" /></label><label className="form-field"><span className="form-label">Owner</span><input className="form-input" name="owner" required maxLength={120} placeholder="e.g. Privacy Office" /></label><label className="form-field"><span className="form-label">Demo audience size</span><input className="form-input" name="audienceCount" type="number" min="1" max="10000" required defaultValue="30" /></label></div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="modal-actions"><button className="button button-secondary" disabled={saving} onClick={onClose} type="button">Cancel</button><button className="button button-primary" disabled={saving} type="submit">{saving ? "Saving…" : "Add policy"}</button></div>
    </form>
  </div>;
}

export function PoliciesView({ policies, search, mutate }: { policies: PolicyItem[]; search: string; mutate: Mutate }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const query = search.trim().toLowerCase();
  const filteredPolicies = policies.filter((policy) => !query || `${policy.policyId} ${policy.title} ${policy.version} ${policy.owner} ${policy.status}`.toLowerCase().includes(query));
  const totalAudience = policies.reduce((sum, item) => sum + item.audienceCount, 0);
  const totalAcknowledged = policies.reduce((sum, item) => sum + item.acknowledgedCount, 0);
  const percent = totalAudience ? Math.round((totalAcknowledged / totalAudience) * 100) : 0;
  return <>
    <PageHeader eyebrow="Governance · Policy register" title="Policies" description="Keep a fictional policy register and track illustrative acknowledgments across a demo audience." action={<><button className="button button-secondary"><Icon name="download" size={13} /> Export register</button><button className="button button-primary" onClick={() => setDialogOpen(true)} type="button"><Icon name="plus" size={13} /> Add policy</button></>} />
    <div className="policy-summary-grid">
      <div className="card policy-summary"><span className="policy-summary-icon"><Icon name="file" size={16} /></span><div><span className="summary-label">Registered policies</span><strong>{policies.length}</strong></div><span className="stat-hint">Version-controlled demo</span></div>
      <div className="card policy-summary"><span className="policy-summary-icon green"><Icon name="check" size={16} /></span><div><span className="summary-label">Acknowledgment rate</span><strong>{percent}%</strong></div><span className="stat-hint">{totalAcknowledged} of {totalAudience} demo acknowledgments</span></div>
      <div className="card policy-summary"><span className="policy-summary-icon amber-icon"><Icon name="clock" size={16} /></span><div><span className="summary-label">Review flagged</span><strong>{policies.filter((item) => item.status === "Review").length}</strong></div><span className="stat-hint">Mock review status</span></div>
    </div>
    <div className="card view-card">
      <ViewToolbar title="Policy register" count={filteredPolicies.length}><button className="filter-button"><Icon name="filter" size={13} /> All policies</button></ViewToolbar>
      {filteredPolicies.length ? <div className="policy-table-list">{filteredPolicies.map((policy) => {
        const pct = policy.audienceCount ? Math.round((policy.acknowledgedCount / policy.audienceCount) * 100) : 0;
        const acknowledged = Boolean(policy.demoAcknowledged);
        return <div className="policy-register-row" key={policy.policyId}>
          <div className="policy-file"><Icon name="file" size={16} /></div>
          <div className="policy-main"><div className="policy-name">{policy.title}</div><div className="policy-meta">{policy.policyId} · Version {policy.version} · Owner: {policy.owner}</div></div>
          <div className="policy-ack-meter"><div className="policy-ack-label"><span>{policy.acknowledgedCount} / {policy.audienceCount} acknowledged</span><strong>{pct}%</strong></div><div className="progress-track"><span style={{ width: `${Math.min(100, pct)}%` }} /></div></div>
          <StatusPill value={policy.status} />
          <div className="policy-date">Reviewed {formatDate(policy.reviewedAt, { month: "short", day: "numeric", year: "numeric" })}</div>
          <button className={`button ${acknowledged ? "button-secondary" : "button-primary"} acknowledge-button`} onClick={() => void mutate("policies", "PATCH", { acknowledged: !acknowledged }, policy.policyId)} type="button">{acknowledged ? "Undo demo ack" : "Acknowledge"}</button>
        </div>;
      })}</div> : <EmptyState icon="file" title={query ? "No matching policies" : "No policies registered"} detail={query ? "Try a different search term." : "Add a fictional policy record to track acknowledgment status."} />}
    </div>
    <div className="callout"><Icon name="users" size={14} /><p><strong>Demo acknowledgment tracking.</strong> The counter is illustrative and represents a local demo audience; acknowledgments are not sent to employees or recorded as real attestations.</p></div>
    {dialogOpen && <PolicyDialog onClose={() => setDialogOpen(false)} onCreate={(body) => mutate("policies", "POST", body)} />}
  </>;
}

export function AuditView({ events, search }: { events: AuditItem[]; search: string }) {
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return events.filter((event) => !query || `${event.eventId} ${event.actor} ${event.action} ${event.entityType} ${event.entityLabel} ${event.detail}`.toLowerCase().includes(query));
  }, [events, search]);
  return <>
    <PageHeader eyebrow="Governance · Activity log" title="Audit history" description="A local record of illustrative changes in this demo workspace—no external audit service is connected." action={<button className="button button-secondary" type="button"><Icon name="download" size={13} /> Export history</button>} />
    <div className="audit-summary-strip"><span className="audit-summary-icon"><Icon name="clock" size={16} /></span><span><strong>{events.length}</strong> recent events tracked locally</span><span className="audit-scope"><Icon name="lock" size={13} /> Retained in demo MongoDB</span></div>
    <div className="card view-card">
      <ViewToolbar title="Activity log" count={filtered.length}><button className="filter-button"><Icon name="filter" size={13} /> All event types</button><button className="filter-button"><Icon name="calendar" size={13} /> Any time</button></ViewToolbar>
      {filtered.length ? <div className="table-wrap"><table className="audit-table"><thead><tr><th>Event</th><th>Actor</th><th>Record</th><th>Detail</th><th>Time</th></tr></thead><tbody>
        {filtered.map((event) => <tr key={event.eventId}><td><div className="audit-action"><span className={`audit-entity-icon ${event.entityType.toLowerCase()}`}><Icon name={event.entityType === "Request" ? "inbox" : event.entityType === "Consent" ? "cookie" : event.entityType === "Assessment" ? "shield" : event.entityType === "Policy" ? "file" : "layers"} size={14} /></span><div><strong>{event.action}</strong><span>{event.eventId}</span></div></div></td><td><div className="actor-cell"><span className="mini-avatar">{event.actor.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>{event.actor}</div></td><td><div className="stack-cell"><strong>{event.entityLabel}</strong><span>{event.entityType}</span></div></td><td className="audit-detail">{event.detail}</td><td><div className="stack-cell"><strong>{formatDate(event.occurredAt, { month: "short", day: "numeric", year: "numeric" })}</strong><span>{formatDate(event.occurredAt, { hour: "numeric", minute: "2-digit" })}</span></div></td></tr>)}
      </tbody></table></div> : <EmptyState icon="clock" title={search ? "No matching events" : "No history yet"} detail="Actions in this demo workspace will be logged here." />}
    </div>
    <div className="footer-note">Local demo history only · Not a tamper-proof compliance record · No external services</div>
  </>;
}
