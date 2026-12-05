"use client";

import type { WorkspaceData } from "@/lib/types";
import { Icon } from "./icons";
import { EmptyState, formatDate, PageHeader, StatusPill } from "./ui";
import type { ViewKey } from "./workspace";

function Metric({
  label,
  value,
  detail,
  icon,
  tint,
}: {
  label: string;
  value: string | number;
  detail: string;
  icon: "system" | "inbox" | "shield" | "file";
  tint: string;
}) {
  return (
    <div className="card metric-card">
      <div className="metric-top">{label}<span className="metric-icon" style={{ background: tint }}><Icon name={icon} size={16} /></span></div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot">{detail}</div>
    </div>
  );
}

export function Dashboard({
  data,
  onNavigate,
  search = "",
}: {
  data: WorkspaceData;
  onNavigate: (view: ViewKey) => void;
  search?: string;
}) {
  const metrics = data.overview?.metrics;
  const query = search.trim().toLowerCase();
  const visibleRequests = data.requests.filter((item) => !query || `${item.requestId} ${item.type} ${item.subjectLabel}`.toLowerCase().includes(query));
  const visibleSystems = data.systems.filter((item) => !query || JSON.stringify(item).toLowerCase().includes(query));
  const month = (offset: number) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - offset);
    return date.toLocaleDateString("en-US", { month: "short" });
  };
  return (
    <>
      <PageHeader
        eyebrow="Privacy program · Overview"
        title="Good morning, Alex"
        description="A clear view of your privacy program and the work that needs attention."
        action={<><button className="button button-secondary" type="button" onClick={() => onNavigate("audit")}><Icon name="download" size={14} /> Export activity</button><button className="button button-primary" type="button" onClick={() => onNavigate("inventory")}><Icon name="plus" size={14} /> Add record</button></>}
      />
      <div className="callout"><Icon name="spark" size={15} /><p><strong>Illustrative demo only.</strong> Records are fictional. This workspace does not process real personal data or provide legal or compliance advice.</p></div>
      <div className="metric-grid" style={{ marginTop: 15 }}>
        <Metric label="Systems tracked" value={metrics?.systems ?? "—"} detail="Across business units" icon="system" tint="#e8f4ef" />
        <Metric label="Open privacy requests" value={metrics?.openRequests ?? "—"} detail="Simulated intake queue" icon="inbox" tint="#fff3e4" />
        <Metric label="Assessments in progress" value={metrics?.pendingAssessments ?? "—"} detail="PIAs and vendor reviews" icon="shield" tint="#eef0fa" />
        <Metric label="Policy acknowledgments" value={`${metrics?.policyAcknowledgement ?? "—"}%`} detail="Across active policies" icon="file" tint="#eef4f7" />
      </div>
      <div className="dashboard-grid">
        <div className="card activity-card">
          <div className="card-heading"><div className="card-heading-copy"><h2 className="section-title">Privacy activity</h2><p className="section-subtitle">Illustrative requests and assessments · last 30 days</p></div><button className="filter-button" type="button"><Icon name="calendar" size={13} /> Last 30 days <Icon name="chevron" size={12} style={{ transform: "rotate(90deg)" }} /></button></div>
          <div className="chart-area">
            <div className="chart-legend"><span><i className="legend-dot" style={{ background: "#138f81" }} />Requests</span><span><i className="legend-dot" style={{ background: "#e0a148" }} />Assessments</span></div>
            <svg className="chart-svg" viewBox="0 0 600 145" role="img" aria-label="Illustrative request and assessment activity chart">
              <defs><linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#138f81" stopOpacity=".17" /><stop offset="1" stopColor="#138f81" stopOpacity="0" /></linearGradient></defs>
              <path className="chart-gridline" d="M0 25H600M0 65H600M0 105H600" />
              <path className="chart-fill" d="M0 111L52 98L104 106L156 72L208 84L260 57L312 70L364 43L416 54L468 31L520 48L572 21L600 30V145H0Z" />
              <path className="chart-line" d="M0 111L52 98L104 106L156 72L208 84L260 57L312 70L364 43L416 54L468 31L520 48L572 21L600 30" />
              <path className="chart-line-two" d="M0 126L52 118L104 121L156 109L208 114L260 91L312 101L364 93L416 98L468 83L520 92L572 70L600 77" />
            </svg>
            <div className="chart-labels">{[5, 4, 3, 2, 1, 0].map((offset) => <span key={offset}>{month(offset)}</span>)}</div>
          </div>
        </div>
        <div className="card queue-card">
          <div className="card-heading"><div className="card-heading-copy"><h2 className="section-title">Needs your attention</h2><p className="section-subtitle">Work moving through the program</p></div><button className="button button-quiet" onClick={() => onNavigate("requests")} type="button">View all <Icon name="arrow" size={13} /></button></div>
          {visibleRequests.length ? <div className="queue-list">{visibleRequests.slice(0, 4).map((request) => (
            <button className="queue-item queue-button" key={request.requestId} onClick={() => onNavigate("requests")} type="button">
              <div className="queue-mark"><Icon name="inbox" size={14} /></div>
              <div className="queue-copy"><div className="queue-name">{request.requestId}</div><div className="queue-detail">{request.type} request · {request.subjectLabel}</div></div>
              <div className="queue-time">Due {formatDate(request.dueAt, { month: "short", day: "numeric" })}</div>
            </button>
          ))}</div> : <EmptyState icon="inbox" title={query ? "No matching requests" : "No open requests"} detail={query ? "Try a different search term." : "New fictional requests will appear here."} />}
        </div>
      </div>
      <div className="lower-grid">
        <div className="card">
          <div className="card-heading"><div className="card-heading-copy"><h2 className="section-title">Data inventory</h2><p className="section-subtitle">Systems and data categories in scope</p></div><button className="button button-quiet" onClick={() => onNavigate("inventory")} type="button">View inventory <Icon name="arrow" size={13} /></button></div>
          {visibleSystems.length ? <div className="table-wrap"><table><thead><tr><th>System</th><th>Business unit</th><th>Data categories</th><th>Risk</th></tr></thead><tbody>{visibleSystems.slice(0, 5).map((system) => <tr key={system.key}><td><div className="system-cell"><span className="system-logo">{system.name.slice(0, 1)}</span><strong>{system.name}</strong></div></td><td>{system.businessUnit}</td><td>{system.dataCategories.slice(0, 2).join(", ")}</td><td><StatusPill value={system.risk} /></td></tr>)}</tbody></table></div> : <EmptyState icon="layers" title={query ? "No matching systems" : "No systems yet"} detail={query ? "Try a different search term." : "Add an illustrative system to start your inventory."} />}
        </div>
        <div className="card risk-card">
          <div className="card-heading"><div className="card-heading-copy"><h2 className="section-title">Program snapshot</h2><p className="section-subtitle">A few signals from your workspace</p></div><span className="metric-icon"><Icon name="spark" size={15} /></span></div>
          <div className="risk-list">
            <div className="risk-row"><span className="risk-icon"><Icon name="layers" size={14} /></span><div className="risk-copy"><div className="risk-title">Inventory status</div><div className="risk-caption">{data.systems.filter((item) => item.status === "Review").length} records marked for review</div></div><span className="risk-value">{data.systems.length} systems</span></div>
            <div className="risk-row"><span className="risk-icon"><Icon name="shield" size={14} /></span><div className="risk-copy"><div className="risk-title">High-risk systems</div><div className="risk-caption">Illustrative internal classification</div></div><span className="risk-value">{data.systems.filter((item) => item.risk === "High").length} records</span></div>
            <div className="risk-row"><span className="risk-icon"><Icon name="file" size={14} /></span><div className="risk-copy"><div className="risk-title">Policies to review</div><div className="risk-caption">Mock governance schedule</div></div><span className="risk-value">{data.policies.filter((item) => item.status === "Review").length} policies</span></div>
          </div>
          <div className="callout mini-callout"><Icon name="lock" size={14} /><p><strong>Local demo.</strong> No external systems or services are connected.</p></div>
        </div>
      </div>
      <div className="footer-note">Synthetic records for demonstration · No real personal information · Not legal or compliance advice</div>
    </>
  );
}
