"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Dashboard } from "./dashboard";
import { InventoryView } from "./inventory";
import { Icon } from "./icons";
import { EmptyState, LoadingState, PageHeader } from "./ui";
import { Workspace, type ViewKey } from "./workspace";
import { emptyWorkspace, type WorkspaceData } from "@/lib/types";

async function api<T>(resource: string, method = "GET", body?: unknown, key?: string): Promise<T> {
  const suffix = key ? `?key=${encodeURIComponent(key)}` : "";
  const response = await fetch(`/api/${resource}${suffix}`, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(result.error ?? `Request failed (${response.status}).`);
  return result;
}

const sectionCopy: Record<Exclude<ViewKey, "overview" | "inventory" | "activities">, { eyebrow: string; title: string; description: string }> = {
  requests: { eyebrow: "Privacy operations · Intake", title: "Privacy requests", description: "Track simulated access, deletion, export, and correction requests." },
  assessments: { eyebrow: "Privacy operations · Reviews", title: "Assessments", description: "Create and track illustrative privacy impact and vendor reviews." },
  consent: { eyebrow: "Privacy operations · Preferences", title: "Consent center", description: "Configure mock preference categories and view synthetic history." },
  policies: { eyebrow: "Governance · Policy register", title: "Policies", description: "Track fictional policy versions and acknowledgment progress." },
  audit: { eyebrow: "Governance · Activity log", title: "Audit history", description: "Review illustrative events recorded in this local workspace." },
};

export default function AppClient() {
  const [active, setActive] = useState<ViewKey>("overview");
  const [search, setSearch] = useState("");
  const [data, setData] = useState<WorkspaceData>(emptyWorkspace);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const refresh = useCallback(async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const [overview, systems, activities, requests, assessments, consent, policies, audit] = await Promise.all([
        api<NonNullable<WorkspaceData["overview"]>>("overview"),
        api<WorkspaceData["systems"]>("systems"),
        api<WorkspaceData["activities"]>("activities"),
        api<WorkspaceData["requests"]>("requests"),
        api<WorkspaceData["assessments"]>("assessments"),
        api<WorkspaceData["consent"]>("consent"),
        api<WorkspaceData["policies"]>("policies"),
        api<WorkspaceData["audit"]>("audit"),
      ]);
      setData({ overview, systems, activities, requests, assessments, consent, policies, audit });
      setError("");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load the local demo workspace.");
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void refresh(); }, 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  const mutate = useCallback(async (resource: string, method: string, body: unknown, key?: string) => {
    try {
      await api(resource, method, body, key);
      await refresh(true);
      const label = method === "PATCH" ? "Changes saved" : "Demo record saved";
      setToast(label);
      window.setTimeout(() => setToast(""), 2600);
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The change could not be saved.");
      return false;
    }
  }, [refresh]);

  const openRequests = useMemo(() => data.requests.filter((item) => item.status !== "Completed").length, [data.requests]);
  return (
    <Workspace active={active} requestCount={openRequests} search={search} onNavigate={setActive} onSearch={setSearch}>
      {error && <div className="error-banner" role="alert"><div><strong>Workspace notice</strong><br />{error}</div><button className="button button-secondary" onClick={() => void refresh()} type="button"><Icon name="refresh" size={13} /> Retry</button></div>}
      {loading ? <LoadingState /> : active === "overview" ? (
        <Dashboard data={data} onNavigate={setActive} />
      ) : active === "inventory" || active === "activities" ? (
        <InventoryView
          mode={active === "inventory" ? "systems" : "activities"}
          systems={data.systems}
          activities={data.activities}
          search={search}
          onSaveSystem={async (values, key) => {
            const ok = await mutate("systems", key ? "PATCH" : "POST", values, key);
            if (!ok) throw new Error("Unable to save system record.");
          }}
          onSaveActivity={async (values, key) => {
            const ok = await mutate("activities", key ? "PATCH" : "POST", values, key);
            if (!ok) throw new Error("Unable to save processing activity.");
          }}
        />
      ) : (
        <section>
          <PageHeader eyebrow={sectionCopy[active].eyebrow} title={sectionCopy[active].title} description={sectionCopy[active].description} />
          <div className="card"><EmptyState icon="shield" title="Workflow tools next" detail="These views are being wired to the local demo services." /></div>
        </section>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </Workspace>
  );
}
