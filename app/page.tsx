"use client";

import { useState } from "react";

const navigation = [
  ["Overview", "◫"],
  ["Data inventory", "⌘"],
  ["Processing activities", "▤"],
  ["Privacy requests", "↗"],
  ["Assessments", "◌"],
  ["Consent center", "◎"],
  ["Policies", "▣"],
  ["Audit history", "◷"],
];

export default function Home() {
  const [active, setActive] = useState("Overview");
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">◈</div>
          <div className="brand-copy">
            <div className="brand-title">Trust Center</div>
            <div className="brand-subtitle">Privacy operations</div>
          </div>
        </div>
        <button className="workspace-switch" type="button">
          <span className="workspace-avatar">N</span>
          <span className="workspace-name">Northstar Labs<span className="workspace-caption">Demo workspace</span></span>
          <span aria-hidden="true">⌄</span>
        </button>
        <div className="side-label">Privacy program</div>
        <nav className="nav-list" aria-label="Privacy program">
          {navigation.map(([label, icon]) => (
            <button className={`nav-item ${active === label ? "active" : ""}`} key={label} onClick={() => setActive(label)} type="button">
              <span className="icon" aria-hidden="true">{icon}</span><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-note">A fictional workspace for exploring privacy operations.</div>
          <div className="user-row"><div className="user-avatar">AR</div><div><div className="user-name">Alex Rivera</div><div className="user-role">Privacy administrator</div></div></div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">Northstar Labs <span>›</span> <strong>{active}</strong></div>
          <div className="top-actions">
            <label className="search-box"><span aria-hidden="true">⌕</span><input aria-label="Search" placeholder="Search anything..." /></label>
            <button className="top-icon" aria-label="Notifications" type="button">♧<span className="notification-dot" /></button>
            <div className="user-avatar">AR</div>
          </div>
        </header>
        <section className="main-content">
          <div className="page-heading">
            <div><div className="eyebrow">Privacy program · Overview</div><h1>Good morning, Alex</h1><p className="page-description">Here’s a clear view of your privacy program and the work that needs attention.</p></div>
            <div className="heading-actions"><button className="button button-secondary" type="button">↗ Export report</button><button className="button button-primary" type="button">＋ Create record</button></div>
          </div>
          <div className="callout"><span aria-hidden="true">ⓘ</span><p><strong>Illustrative demo only.</strong> Records are fictional; this workspace does not process real personal data or provide legal or compliance advice.</p></div>
          <div className="metric-grid" style={{ marginTop: 16 }}>
            {[["Systems tracked", "24", "Across 6 business units"], ["Open privacy requests", "08", "2 due this week"], ["Assessments in progress", "06", "4 PIAs · 2 vendors"], ["Policy acknowledgments", "92%", "Across 3 active policies"]].map(([label, value, detail]) => (
              <div className="card metric-card" key={label}><div className="metric-top">{label}<span className="metric-icon">◈</span></div><div className="metric-value">{value}</div><div className="metric-foot">{detail}</div></div>
            ))}
          </div>
          <div className="dashboard-grid">
            <div className="card activity-card"><div className="card-heading"><div className="card-heading-copy"><h2 className="section-title">Privacy activity</h2><p className="section-subtitle">Requests and assessments over the last 30 days</p></div><button className="filter-button">Last 30 days⌄</button></div>
              <div className="chart-area"><div className="chart-legend"><span><i className="legend-dot" style={{ background: "#138f81" }} />Requests</span><span><i className="legend-dot" style={{ background: "#e0a148" }} />Assessments</span></div>
                <svg className="chart-svg" viewBox="0 0 600 145" role="img" aria-label="Illustrative request and assessment activity chart"><defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#138f81" stopOpacity=".17" /><stop offset="1" stopColor="#138f81" stopOpacity="0" /></linearGradient></defs><path className="chart-gridline" d="M0 25H600M0 65H600M0 105H600" /><path className="chart-fill" d="M0 111L52 98L104 106L156 72L208 84L260 57L312 70L364 43L416 54L468 31L520 48L572 21L600 30V145H0Z" /><path className="chart-line" d="M0 111L52 98L104 106L156 72L208 84L260 57L312 70L364 43L416 54L468 31L520 48L572 21L600 30" /><path className="chart-line-two" d="M0 126L52 118L104 121L156 109L208 114L260 91L312 101L364 93L416 98L468 83L520 92L572 70L600 77" /></svg>
                <div className="chart-labels"><span>May 01</span><span>May 06</span><span>May 11</span><span>May 16</span><span>May 21</span><span>May 26</span><span>May 31</span></div>
              </div>
            </div>
            <div className="card queue-card"><div className="card-heading"><div className="card-heading-copy"><h2 className="section-title">Needs your attention</h2><p className="section-subtitle">Items moving through your program</p></div><button className="button button-quiet">View all →</button></div>
              <div className="queue-list">{[["DSAR-2048", "Access request · 3 days left", "Due Jun 04"], ["PIA-0082", "Customer analytics refresh", "Review"], ["VND-0124", "Cloud provider assessment", "Due Jun 06"]].map(([id, name, due]) => <div className="queue-item" key={id}><div className="queue-mark">◷</div><div className="queue-copy"><div className="queue-name">{id}</div><div className="queue-detail">{name}</div></div><div className="queue-time">{due}</div></div>)}</div>
            </div>
          </div>
          <div className="footer-note">Fictional data for demonstration · No real personal information · Not legal or compliance advice</div>
        </section>
      </main>
    </div>
  );
}
