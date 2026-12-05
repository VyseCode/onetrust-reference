"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { AssessmentItem } from "@/lib/types";
import { Icon } from "./icons";
import { EmptyState, formatDate, PageHeader, StatusPill } from "./ui";

type Mutate = (resource: string, method: string, body: unknown, key?: string) => Promise<boolean>;

function AssessmentDialog({
  initial,
  kind,
  onClose,
  onSubmit,
}: {
  initial?: AssessmentItem;
  kind: AssessmentItem["kind"];
  onClose: () => void;
  onSubmit: (body: Record<string, unknown>, id?: string) => Promise<boolean>;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = {
      kind,
      name: String(form.get("name")),
      owner: String(form.get("owner")),
      status: String(form.get("status")),
      risk: String(form.get("risk")),
      description: String(form.get("description")),
    };
    const success = await onSubmit(payload, initial?.assessmentId);
    if (success) onClose();
    else setError("The assessment could not be saved. Check the workspace notice and try again.");
    setSaving(false);
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-head"><div><div className="modal-title">{initial ? "Edit" : "Create"} {kind === "PIA" ? "privacy impact assessment" : "vendor assessment"}</div><div className="modal-description">A structured, illustrative review record for this local demo.</div></div><button className="close-button" onClick={onClose} type="button" aria-label="Close dialog"><Icon name="close" size={16} /></button></div>
        <div className="form-grid">
          <label className="form-field full"><span className="form-label">Assessment name</span><input className="form-input" name="name" required maxLength={120} defaultValue={initial?.name ?? ""} placeholder={kind === "PIA" ? "e.g. New analytics feature" : "e.g. Fictional hosting partner"} /></label>
          <label className="form-field"><span className="form-label">Review owner</span><input className="form-input" name="owner" required maxLength={120} defaultValue={initial?.owner ?? ""} placeholder="e.g. Morgan Chen" /></label>
          <label className="form-field"><span className="form-label">Risk classification</span><select className="form-select" name="risk" defaultValue={initial?.risk ?? "Moderate"}><option>Low</option><option>Moderate</option><option>High</option></select></label>
          <label className="form-field full"><span className="form-label">Workflow status</span><select className="form-select" name="status" defaultValue={initial?.status ?? "Draft"}><option>Draft</option><option>In review</option><option>Approved</option></select></label>
          <label className="form-field full"><span className="form-label">Illustrative scope / notes</span><textarea className="form-textarea" name="description" maxLength={300} defaultValue={initial?.description ?? ""} placeholder="Summarize the fictional assessment scope." /></label>
        </div>
        <div className="form-note"><Icon name="shield" size={13} /><span>This is a tracking aid only. No risk or compliance conclusions are generated.</span></div>
        {error && <div className="form-error" role="alert">{error}</div>}
        <div className="modal-actions"><button className="button button-secondary" disabled={saving} onClick={onClose} type="button">Cancel</button><button className="button button-primary" disabled={saving} type="submit">{saving ? "Saving…" : initial ? "Save assessment" : "Create assessment"}</button></div>
      </form>
    </div>
  );
}

export function AssessmentsView({ assessments, search, mutate }: { assessments: AssessmentItem[]; search: string; mutate: Mutate }) {
  const [kindFilter, setKindFilter] = useState<"All" | AssessmentItem["kind"]>("All");
  const [dialog, setDialog] = useState<{ kind: AssessmentItem["kind"]; initial?: AssessmentItem } | null>(null);
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return assessments.filter((assessment) =>
      (kindFilter === "All" || assessment.kind === kindFilter)
      && (!query || `${assessment.assessmentId} ${assessment.kind} ${assessment.name} ${assessment.owner} ${assessment.status}`.toLowerCase().includes(query)),
    );
  }, [assessments, kindFilter, search]);
  const piaCount = assessments.filter((item) => item.kind === "PIA").length;
  const vendorCount = assessments.filter((item) => item.kind === "Vendor").length;

  return (
    <>
      <PageHeader eyebrow="Privacy operations · Reviews" title="Assessments" description="Create and track illustrative privacy impact assessments and vendor reviews." action={<><button className="button button-secondary" onClick={() => setDialog({ kind: "Vendor" })} type="button"><Icon name="plus" size={13} /> Vendor assessment</button><button className="button button-primary" onClick={() => setDialog({ kind: "PIA" })} type="button"><Icon name="plus" size={13} /> New PIA</button></>} />
      <div className="assessment-overview">
        <div className="card assessment-overview-card"><div className="assessment-overview-icon"><Icon name="shield" size={17} /></div><div><span className="summary-label">Privacy impact assessments</span><strong>{piaCount}</strong></div><span className="stat-hint">{assessments.filter((item) => item.kind === "PIA" && item.status !== "Approved").length} in progress</span></div>
        <div className="card assessment-overview-card"><div className="assessment-overview-icon vendor"><Icon name="building" size={17} /></div><div><span className="summary-label">Vendor assessments</span><strong>{vendorCount}</strong></div><span className="stat-hint">{assessments.filter((item) => item.kind === "Vendor" && item.status !== "Approved").length} in progress</span></div>
        <div className="card assessment-overview-card"><div className="assessment-overview-icon risk"><Icon name="alert" size={17} /></div><div><span className="summary-label">Higher risk reviews</span><strong>{assessments.filter((item) => item.risk === "High").length}</strong></div><span className="stat-hint">Illustrative only</span></div>
      </div>
      <div className="assessment-toolbar">
        <div className="filter-tabs" role="tablist" aria-label="Assessment type">{(["All", "PIA", "Vendor"] as const).map((filter) => <button aria-selected={kindFilter === filter} className={`filter-tab ${kindFilter === filter ? "selected" : ""}`} key={filter} onClick={() => setKindFilter(filter)} role="tab" type="button">{filter === "All" ? "All assessments" : filter === "PIA" ? "Privacy impact" : "Vendors"} <span>{filter === "All" ? assessments.length : assessments.filter((item) => item.kind === filter).length}</span></button>)}</div>
        <span className="list-caption"><Icon name="spark" size={13} /> Demo assessments are not legal determinations</span>
      </div>
      {filtered.length ? <div className="workflow-grid assessments-grid">{filtered.map((assessment) => (
        <article className="card workflow-card assessment-card" key={assessment.assessmentId}>
          <div className="workflow-card-top"><span className={`workflow-icon ${assessment.kind === "Vendor" ? "vendor-icon" : ""}`}><Icon name={assessment.kind === "PIA" ? "shield" : "building"} size={16} /></span><StatusPill value={assessment.status} /></div>
          <div className="assessment-id">{assessment.assessmentId} <span>·</span> {assessment.kind === "PIA" ? "Privacy impact" : "Vendor review"}</div>
          <h2 className="workflow-title">{assessment.name}</h2>
          <p className="workflow-meta">{assessment.description || "No notes added yet."}</p>
          <div className="assessment-attributes"><span><Icon name="users" size={13} /> {assessment.owner}</span><StatusPill value={`${assessment.risk} risk`} /></div>
          <div className="assessment-sections"><span>{assessment.sections.length} review areas</span><div>{assessment.sections.slice(0, 4).map((section, index) => <span className={`section-dot ${assessment.status === "Approved" || index === 0 ? "done" : ""}`} key={section} title={section}>{assessment.status === "Approved" || index === 0 ? <Icon name="check" size={9} /> : null}</span>)}</div></div>
          <div className="workflow-footer"><span className="assessment-updated">Updated {formatDate(assessment.updatedAt)}</span><button className="button button-secondary edit-assessment" onClick={() => setDialog({ kind: assessment.kind, initial: assessment })} type="button"><Icon name="edit" size={12} /> Edit review</button></div>
        </article>
      ))}</div> : <div className="card"><EmptyState icon="shield" title={search ? "No matching assessments" : "No assessments yet"} detail="Create a fictional PIA or vendor assessment to get started." /></div>}
      <div className="footer-note">Assessments are illustrative tracking records only; no risk conclusions or compliance determinations are made.</div>
      {dialog && <AssessmentDialog kind={dialog.kind} initial={dialog.initial} onClose={() => setDialog(null)} onSubmit={(body, id) => mutate("assessments", id ? "PATCH" : "POST", id ? { name: body.name, owner: body.owner, status: body.status, risk: body.risk, description: body.description } : body, id)} />}
    </>
  );
}
