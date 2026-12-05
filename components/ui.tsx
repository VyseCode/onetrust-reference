import type { ReactNode } from "react";
import { Icon, type IconName } from "./icons";

export function StatusPill({ value }: { value: string }) {
  const lowered = value.toLowerCase();
  const color = lowered.includes("complete") || lowered === "active" || lowered === "approved" || lowered.includes("saved")
    ? "pill-green"
    : lowered.includes("review") || lowered.includes("progress") || lowered.includes("moderate")
      ? "pill-amber"
      : lowered.includes("high") || lowered.includes("overdue")
        ? "pill-red"
        : lowered.includes("received") || lowered.includes("draft") || lowered.includes("low")
          ? "pill-blue"
          : "pill-gray";
  return <span className={`pill ${color}`}><i className="pill-dot" />{value}</span>;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p className="page-description">{description}</p>
      </div>
      {action ? <div className="heading-actions">{action}</div> : null}
    </div>
  );
}

export function EmptyState({ icon = "layers", title, detail }: { icon?: IconName; title: string; detail: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name={icon} size={19} /></div>
      <strong>{title}</strong>
      <span>{detail}</span>
    </div>
  );
}

export function LoadingState() {
  return <div className="loading-box"><span className="spinner" />Loading your fictional privacy workspace…</div>;
}

export function formatDate(value: string | Date | undefined, options?: Intl.DateTimeFormatOptions) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", options ?? { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export function ViewToolbar({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children?: ReactNode;
}) {
  return (
    <div className="view-toolbar">
      <div className="toolbar-left"><span className="table-title">{title}</span><span className="table-count">{count} records</span></div>
      <div className="toolbar-right">{children}</div>
    </div>
  );
}
