"use client";

import { useMemo, useState } from "react";
import type { ActivityItem, SystemItem } from "@/lib/types";
import { Icon } from "./icons";
import { RecordForm } from "./record-form";
import { EmptyState, PageHeader, StatusPill, ViewToolbar } from "./ui";

export function InventoryView({
  mode,
  systems,
  activities,
  search,
  onSaveSystem,
  onSaveActivity,
}: {
  mode: "systems" | "activities";
  systems: SystemItem[];
  activities: ActivityItem[];
  search: string;
  onSaveSystem: (values: Record<string, unknown>, key?: string) => Promise<void>;
  onSaveActivity: (values: Record<string, unknown>, key?: string) => Promise<void>;
}) {
  const isSystem = mode === "systems";
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<SystemItem | ActivityItem | undefined>();
  const records = isSystem ? systems : activities;
  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((record) => !query || JSON.stringify(record).toLowerCase().includes(query));
  }, [records, search]);

  function openForm(record?: SystemItem | ActivityItem) {
    setEditing(record);
    setFormOpen(true);
  }

  const pageTitle = isSystem ? "Data inventory" : "Processing activities";
  const description = isSystem
    ? "Map the fictional systems, data categories, purpose, and legal basis in your privacy program."
    : "Document illustrative processing purposes, retention, transfers, and legal basis.";

  return (
    <>
      <PageHeader
        eyebrow={`Privacy program · ${isSystem ? "Inventory" : "Records of processing"}`}
        title={pageTitle}
        description={description}
        action={<><button className="button button-secondary" type="button"><Icon name="download" size={14} /> Export list</button><button className="button button-primary" onClick={() => openForm()} type="button"><Icon name="plus" size={14} /> Add {isSystem ? "system" : "activity"}</button></>}
      />
      <div className="inventory-summary-grid">
        <div className="card inventory-summary"><div className="metric-icon"><Icon name={isSystem ? "system" : "list"} size={16} /></div><div><div className="summary-label">Records in scope</div><div className="summary-value">{records.length}</div></div><div className="summary-aside">{isSystem ? "Across 6 business units" : "Linked to inventoried systems"}</div></div>
        <div className="card inventory-summary"><div className="metric-icon muted-icon"><Icon name="alert" size={16} /></div><div><div className="summary-label">Marked for review</div><div className="summary-value">{records.filter((item) => item.status === "Review").length}</div></div><div className="summary-aside">Illustrative workflow status</div></div>
        <div className="card inventory-summary"><div className="metric-icon amber-icon"><Icon name="shield" size={16} /></div><div><div className="summary-label">High risk</div><div className="summary-value">{records.filter((item) => item.risk === "High").length}</div></div><div className="summary-aside">Internal demo classifications</div></div>
      </div>
      <div className="card view-card">
        <ViewToolbar title={isSystem ? "Systems and platforms" : "Processing activity register"} count={filtered.length}>
          <button className="filter-button" type="button"><Icon name="filter" size={13} /> Filters</button>
          <button className="filter-button" type="button"><Icon name="dots" size={14} /> Columns</button>
        </ViewToolbar>
        {filtered.length === 0 ? (
          <EmptyState icon={isSystem ? "layers" : "list"} title={search ? "No matching records" : `No ${isSystem ? "systems" : "activities"} yet`} detail={search ? "Try a different search term." : "Create a fictional record to start your inventory."} />
        ) : isSystem ? (
          <div className="table-wrap"><table className="wide-table"><thead><tr><th>System / platform</th><th>Owner · business unit</th><th>Data categories</th><th>Purpose</th><th>Legal basis</th><th>Region</th><th>Risk</th><th>Status</th><th /></tr></thead><tbody>
            {(filtered as SystemItem[]).map((system) => <tr key={system.key}>
              <td><div className="system-cell"><span className="system-logo">{system.name.slice(0, 1)}</span><div className="stack-cell"><strong>{system.name}</strong><span>{system.key}</span></div></div></td>
              <td><div className="stack-cell"><strong>{system.owner}</strong><span>{system.businessUnit}</span></div></td>
              <td><div className="category-cell">{system.dataCategories.slice(0, 2).map((category) => <span className="category-chip" key={category}>{category}</span>)}{system.dataCategories.length > 2 && <span className="category-more">+{system.dataCategories.length - 2}</span>}</div></td>
              <td className="truncate-cell">{system.purpose}</td><td>{system.legalBasis}</td><td>{system.region}</td><td><StatusPill value={system.risk} /></td><td><StatusPill value={system.status} /></td>
              <td><button className="row-action" aria-label={`Edit ${system.name}`} onClick={() => openForm(system)} type="button"><Icon name="edit" size={14} /></button></td>
            </tr>)}
          </tbody></table></div>
        ) : (
          <div className="table-wrap"><table className="wide-table"><thead><tr><th>Processing activity</th><th>System</th><th>Owner</th><th>Purpose</th><th>Data categories</th><th>Legal basis</th><th>Retention</th><th>Transfer</th><th>Status</th><th /></tr></thead><tbody>
            {(filtered as ActivityItem[]).map((activity) => <tr key={activity.key}>
              <td><div className="stack-cell"><strong>{activity.name}</strong><span>{activity.key}</span></div></td><td>{activity.system}</td><td>{activity.owner}</td><td className="truncate-cell">{activity.purpose}</td><td>{activity.dataCategories.slice(0, 2).join(", ")}</td><td>{activity.legalBasis}</td><td>{activity.retention}</td><td>{activity.transfer}</td><td><StatusPill value={activity.status} /></td>
              <td><button className="row-action" aria-label={`Edit ${activity.name}`} onClick={() => openForm(activity)} type="button"><Icon name="edit" size={14} /></button></td>
            </tr>)}
          </tbody></table></div>
        )}
      </div>
      <div className="callout"><Icon name="globe" size={14} /><p><strong>Illustrative inventory only.</strong> Data categories, purposes, legal bases, regions, and retention periods are fictitious examples and should not be used as legal guidance.</p></div>
      {formOpen && <RecordForm key={editing?.key ?? "new"} kind={isSystem ? "system" : "activity"} initial={editing} systemNames={systems.map((item) => item.name)} onClose={() => setFormOpen(false)} onSave={async (values, key) => {
        await (isSystem ? onSaveSystem(values, key) : onSaveActivity(values, key));
        setFormOpen(false);
      }} />}
    </>
  );
}
