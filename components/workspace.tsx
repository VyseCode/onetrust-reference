"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";

export type ViewKey =
  | "overview"
  | "inventory"
  | "activities"
  | "requests"
  | "assessments"
  | "consent"
  | "policies"
  | "audit";

const groups: Array<{ label: string; links: Array<{ id: ViewKey; name: string; icon: IconName }> }> = [
  { label: "Privacy program", links: [
    { id: "overview", name: "Overview", icon: "grid" },
    { id: "inventory", name: "Data inventory", icon: "layers" },
    { id: "activities", name: "Processing activities", icon: "list" },
  ] },
  { label: "Privacy operations", links: [
    { id: "requests", name: "Privacy requests", icon: "inbox" },
    { id: "assessments", name: "Assessments", icon: "shield" },
    { id: "consent", name: "Consent center", icon: "cookie" },
  ] },
  { label: "Governance", links: [
    { id: "policies", name: "Policies", icon: "file" },
    { id: "audit", name: "Audit history", icon: "clock" },
  ] },
];

const titles: Record<ViewKey, string> = {
  overview: "Overview",
  inventory: "Data inventory",
  activities: "Processing activities",
  requests: "Privacy requests",
  assessments: "Assessments",
  consent: "Consent center",
  policies: "Policies",
  audit: "Audit history",
};

export function Workspace({
  active,
  requestCount,
  search,
  onNavigate,
  onSearch,
  children,
}: {
  active: ViewKey;
  requestCount: number;
  search: string;
  onNavigate: (view: ViewKey) => void;
  onSearch: (value: string) => void;
  children: ReactNode;
}) {
  const searchInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true"><Icon name="shield" size={19} /></div>
          <div className="brand-copy"><div className="brand-title">Trust Center</div><div className="brand-subtitle">Privacy operations</div></div>
        </div>
        <button className="workspace-switch" type="button" aria-label="Demo workspace">
          <span className="workspace-avatar">N</span>
          <span className="workspace-name">Northstar Labs<span className="workspace-caption">Demo workspace</span></span>
          <Icon name="chevron" size={13} style={{ transform: "rotate(90deg)" }} />
        </button>
        {groups.map((group) => (
          <div key={group.label}>
            <div className="side-label">{group.label}</div>
            <nav className="nav-list" aria-label={group.label}>
              {group.links.map((link) => (
                <button
                  aria-current={active === link.id ? "page" : undefined}
                  className={`nav-item ${active === link.id ? "active" : ""}`}
                  key={link.id}
                  onClick={() => onNavigate(link.id)}
                  type="button"
                >
                  <Icon name={link.icon} size={16} />
                  <span>{link.name}</span>
                  {link.id === "requests" && requestCount > 0 ? <span className="nav-count">{requestCount}</span> : null}
                </button>
              ))}
            </nav>
          </div>
        ))}
        <div className="sidebar-bottom">
          <div className="demo-note"><span className="demo-badge"><span /> DEMO ENVIRONMENT</span><br />Fictional records only. No real personal data is used in this workspace.</div>
          <div className="user-row"><div className="user-avatar">AR</div><div><div className="user-name">Alex Rivera</div><div className="user-role">Privacy administrator</div></div><button className="top-icon user-menu" aria-label="Account options" type="button"><Icon name="dots" size={16} /></button></div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Northstar Labs</span><Icon name="chevron" size={12} /><strong>{titles[active]}</strong></div>
          <div className="top-actions">
            <label className="search-box"><Icon name="search" size={15} /><input aria-label="Search this view" onChange={(event) => onSearch(event.target.value)} placeholder="Search anything..." ref={searchInput} value={search} /><kbd>Ctrl K</kbd></label>
            <button className="top-icon" aria-label="Notifications (demo)" type="button"><Icon name="bell" size={17} /><span className="notification-dot" /></button>
            <div className="user-avatar top-user">AR</div>
          </div>
        </header>
        <div className="main-content">{children}</div>
      </main>
    </div>
  );
}
