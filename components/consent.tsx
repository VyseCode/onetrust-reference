"use client";

import { useState, type FormEvent } from "react";
import type { ConsentCategory, ConsentConfig, ConsentEventItem } from "@/lib/types";
import { Icon } from "./icons";
import { EmptyState, formatDate, PageHeader } from "./ui";

type Mutate = (resource: string, method: string, body: unknown, key?: string) => Promise<boolean>;

function AddCategoryDialog({ onClose, onAdd }: { onClose: () => void; onAdd: (name: string, description: string) => Promise<boolean> }) {
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    const success = await onAdd(String(form.get("name")), String(form.get("description")));
    setSaving(false);
    if (success) onClose();
    else setError("The category could not be saved.");
  }

  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <form className="modal" onSubmit={submit}>
      <div className="modal-head"><div><div className="modal-title">Add a consent category</div><div className="modal-description">Configure a fictional preference for this local demo.</div></div><button className="close-button" onClick={onClose} type="button" aria-label="Close dialog"><Icon name="close" size={16} /></button></div>
      <div className="form-grid"><label className="form-field full"><span className="form-label">Category name</span><input className="form-input" name="name" required maxLength={120} placeholder="e.g. Product research" /></label><label className="form-field full"><span className="form-label">Description</span><textarea className="form-textarea" name="description" maxLength={240} placeholder="Explain this optional category using fictional examples." /></label></div>
      <div className="form-note"><Icon name="lock" size={13} /><span>This changes mock preferences only. It does not set cookies or contact a consent service.</span></div>
      {error && <div className="form-error" role="alert">{error}</div>}
      <div className="modal-actions"><button className="button button-secondary" disabled={saving} onClick={onClose} type="button">Cancel</button><button className="button button-primary" disabled={saving} type="submit">{saving ? "Saving…" : "Add category"}</button></div>
    </form>
  </div>;
}

function ConsentHistory({ events, search }: { events: ConsentEventItem[]; search: string }) {
  const query = search.trim().toLowerCase();
  const filtered = events.filter((event) => !query || `${event.eventId} ${event.action} ${event.categories.join(" ")} ${event.visitorLabel}`.toLowerCase().includes(query));
  return <div className="card history-card">
    <div className="card-heading"><div className="card-heading-copy"><h2 className="section-title">Consent history</h2><p className="section-subtitle">Synthetic preference events recorded locally</p></div><button className="filter-button"><Icon name="filter" size={13} /> Recent</button></div>
    {filtered.length ? <div className="consent-history-list">{filtered.map((event) => <div className="consent-history-row" key={event.eventId}>
      <span className={`history-action-icon ${event.action === "All accepted" ? "history-positive" : event.action === "Optional declined" ? "history-neutral" : ""}`}><Icon name={event.action === "Optional declined" ? "close" : "check"} size={14} /></span>
      <div className="history-main"><div className="history-title">{event.action}<span className="history-code">{event.eventId}</span></div><div className="history-meta">{event.visitorLabel} · {event.source}</div><div className="history-categories">{event.categories.join(" · ") || "No optional categories selected"}</div></div>
      <time className="history-date">{formatDate(event.occurredAt, { month: "short", day: "numeric", year: "numeric" })}</time>
    </div>)}</div> : <EmptyState icon="clock" title={query ? "No matching consent events" : "No history yet"} detail={query ? "Try a different search term." : "Saved synthetic preferences will appear here."} />}
  </div>;
}

export function ConsentView({
  config,
  events,
  search,
  mutate,
}: {
  config: ConsentConfig | null;
  events: ConsentEventItem[];
  search: string;
  mutate: Mutate;
}) {
  const [editedCategories, setEditedCategories] = useState<ConsentCategory[] | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const categories = editedCategories ?? config?.categories ?? [];
  const query = search.trim().toLowerCase();
  const visibleCategories = categories.filter((category) => !query || `${category.name} ${category.description}`.toLowerCase().includes(query));

  async function saveChoice(action: "Preferences saved" | "All accepted" | "Optional declined", chosen = categories) {
    const selected = chosen.filter((category) => category.required || category.enabled).map((category) => category.name);
    const success = await mutate("consent", "POST", { action, categories: selected, source: "Consent center" });
    if (success) {
      setEditedCategories(null);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2600);
    }
    return success;
  }

  async function addCategory(name: string, description: string) {
    if (!config) return false;
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 28)}-${Date.now().toString().slice(-3)}`;
    const updated = [...categories, { id, name: name.trim(), description: description.trim(), required: false, enabled: false }];
    const success = await mutate("consent", "PUT", { categories: updated });
    if (success) setEditedCategories(null);
    return success;
  }

  if (!config) return <><PageHeader eyebrow="Privacy operations · Preferences" title="Consent center" description="Configure mock cookie categories and review synthetic preference history." /><div className="card"><EmptyState icon="cookie" title="Consent configuration unavailable" detail="Retry after the local MongoDB workspace is ready." /></div></>;

  return <>
    <PageHeader eyebrow="Privacy operations · Preferences" title="Consent center" description="Configure mock preference categories and review a synthetic history of visitor choices." action={<><button className="button button-secondary" onClick={() => setDialogOpen(true)} type="button"><Icon name="plus" size={13} /> Add category</button><button className="button button-primary" onClick={() => void saveChoice("Preferences saved")} type="button"><Icon name="check" size={14} /> Save preferences</button></>} />
    <div className="consent-top-grid">
      <div className="card consent-config-card">
        <div className="card-heading"><div className="card-heading-copy"><h2 className="section-title">Preference categories</h2><p className="section-subtitle">Choose which fictional optional categories are enabled</p></div><span className="pill pill-green"><i className="pill-dot" />Mock configuration</span></div>
        <div className="consent-category-list">{visibleCategories.length ? visibleCategories.map((category) => <div className="consent-row" key={category.id}>
          <div className={`consent-category-icon ${category.required ? "required" : ""}`}><Icon name={category.required ? "lock" : "cookie"} size={15} /></div>
          <div className="consent-copy"><div className="consent-name">{category.name} {category.required && <span className="required-label">Always active</span>}</div><div className="consent-description">{category.description}</div></div>
          <button aria-pressed={category.required || category.enabled} aria-label={`${category.name}: ${category.required ? "always active" : category.enabled ? "enabled" : "disabled"}`} className={`toggle ${category.required || category.enabled ? "on" : ""}`} disabled={category.required} onClick={() => setEditedCategories(categories.map((item) => item.id === category.id ? { ...item, enabled: !item.enabled } : item))} type="button"><span className="toggle-knob" /></button>
        </div>) : <div className="consent-search-empty">No matching categories. Try a different search.</div>}</div>
        <div className="consent-config-footer"><span><Icon name="refresh" size={13} /> Preference changes are stored only in local MongoDB</span><button className="button button-secondary" onClick={() => void saveChoice("Preferences saved")} type="button">Save choices</button></div>
      </div>
      <div className="card consent-preview-card">
        <div className="preview-heading"><span className="preview-brand-mark"><Icon name="shield" size={17} /></span><div><h2 className="section-title">Consent center preview</h2><p className="section-subtitle">What the mock preference panel could show</p></div></div>
        <div className="preview-box"><div className="preview-kicker">Northstar Labs</div><div className="preview-title">{config.title}</div><p>{config.description}</p><div className="preview-categories">{categories.slice(0, 3).map((category) => <div key={category.id}><span>{category.name}</span><i className={category.enabled || category.required ? "preview-on" : ""} /></div>)}</div><div className="preview-actions"><button className="preview-accept" onClick={() => void saveChoice("All accepted", categories.map((item) => ({ ...item, enabled: true })))} type="button">Accept all</button><button className="preview-reject" onClick={() => void saveChoice("Optional declined", categories.map((item) => ({ ...item, enabled: false })))} type="button">Reject optional</button></div></div>
        <div className="preview-note"><Icon name="alert" size={13} /><span>Preview only—no cookies are set, read, or shared.</span></div>
      </div>
    </div>
    {saved && <div className="saved-inline" role="status"><Icon name="check" size={13} /> Preference choice recorded in the demo history.</div>}
    <ConsentHistory events={events} search={search} />
    <div className="callout"><Icon name="lock" size={14} /><p><strong>Mock consent only.</strong> Choices are fictional records in this app; this module does not set cookies, collect visitor data, or connect to a consent management service.</p></div>
    {dialogOpen && <AddCategoryDialog onClose={() => setDialogOpen(false)} onAdd={addCategory} />}
  </>;
}
