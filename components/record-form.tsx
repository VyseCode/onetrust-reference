"use client";

import { useState, type FormEvent } from "react";
import type { ActivityItem, SystemItem } from "@/lib/types";
import { Icon } from "./icons";

type Kind = "system" | "activity";

export function RecordForm({
  kind,
  initial,
  systemNames,
  onClose,
  onSave,
}: {
  kind: Kind;
  initial?: SystemItem | ActivityItem;
  systemNames: string[];
  onClose: () => void;
  onSave: (values: Record<string, unknown>, key?: string) => Promise<void>;
}) {
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const isSystem = kind === "system";
  const system = initial as SystemItem | undefined;
  const activity = initial as ActivityItem | undefined;
  const categories = (initial?.dataCategories ?? []).join(", ");
  const title = `${initial ? "Edit" : "Add"} ${isSystem ? "data system" : "processing activity"}`;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const values: Record<string, unknown> = Object.fromEntries(formData.entries());
    values.dataCategories = String(values.dataCategories ?? "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    setSaving(true);
    setFormError("");
    try {
      await onSave(values, initial?.key);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "The record could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-head"><div><div className="modal-title">{title}</div><div className="modal-description">Use fictional labels and illustrative details only.</div></div><button className="close-button" onClick={onClose} type="button" aria-label="Close dialog"><Icon name="close" size={16} /></button></div>
        <div className="form-grid">
          <label className="form-field"><span className="form-label">Name</span><input className="form-input" name="name" required maxLength={120} defaultValue={initial?.name ?? ""} placeholder={isSystem ? "e.g. Northstar CRM" : "e.g. Customer insights"} /></label>
          <label className="form-field"><span className="form-label">Owner</span><input className="form-input" name="owner" required maxLength={120} defaultValue={initial?.owner ?? ""} placeholder="e.g. Data Platform" /></label>
          {isSystem ? (
            <label className="form-field"><span className="form-label">Business unit</span><input className="form-input" name="businessUnit" required defaultValue={system?.businessUnit ?? ""} placeholder="e.g. Product" /></label>
          ) : (
            <label className="form-field"><span className="form-label">System</span><input className="form-input" name="system" list="system-list" required defaultValue={activity?.system ?? ""} placeholder="Choose or enter a system" /><datalist id="system-list">{systemNames.map((name) => <option key={name} value={name} />)}</datalist></label>
          )}
          <label className="form-field"><span className="form-label">{isSystem ? "Region" : "Retention period"}</span><input className="form-input" name={isSystem ? "region" : "retention"} required defaultValue={isSystem ? system?.region ?? "" : activity?.retention ?? ""} placeholder={isSystem ? "e.g. United States" : "e.g. 13 months"} /></label>
          <label className="form-field"><span className="form-label">Data categories</span><input className="form-input" name="dataCategories" required defaultValue={categories} placeholder="Contact details, Usage events" /></label>
          <label className="form-field"><span className="form-label">Purpose</span><input className="form-input" name="purpose" required defaultValue={initial?.purpose ?? ""} placeholder="Describe the illustrative purpose" /></label>
          <label className="form-field"><span className="form-label">Legal basis</span><select className="form-select" name="legalBasis" defaultValue={initial?.legalBasis ?? "Consent"}><option>Consent</option><option>Contract</option><option>Legitimate interests</option><option>Legal obligation</option><option>Vital interests</option><option>Public task</option></select></label>
          {!isSystem && <label className="form-field"><span className="form-label">Transfer / location</span><input className="form-input" name="transfer" required defaultValue={activity?.transfer ?? ""} placeholder="e.g. United States only" /></label>}
          <label className="form-field"><span className="form-label">Risk classification</span><select className="form-select" name="risk" defaultValue={initial?.risk ?? "Moderate"}><option>Low</option><option>Moderate</option><option>High</option></select></label>
          <label className="form-field"><span className="form-label">Record status</span><select className="form-select" name="status" defaultValue={initial?.status ?? "Active"}><option>Active</option><option>Review</option></select></label>
        </div>
        <div className="form-note"><Icon name="lock" size={13} /><span>Do not enter real personal data. This reference stores mock records locally in MongoDB.</span></div>
        {formError && <div className="form-error" role="alert">{formError}</div>}
        <div className="modal-actions"><button className="button button-secondary" disabled={saving} onClick={onClose} type="button">Cancel</button><button className="button button-primary" disabled={saving} type="submit">{saving ? "Saving…" : initial ? "Save changes" : "Add record"}</button></div>
      </form>
    </div>
  );
}
