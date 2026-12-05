export type Risk = "Low" | "Moderate" | "High";
export type WorkflowStatus = "Draft" | "In review" | "Approved";

export interface SystemItem {
  key: string;
  name: string;
  owner: string;
  businessUnit: string;
  dataCategories: string[];
  purpose: string;
  legalBasis: string;
  region: string;
  risk: Risk;
  status: "Active" | "Review";
}

export interface ActivityItem {
  key: string;
  name: string;
  system: string;
  owner: string;
  dataCategories: string[];
  purpose: string;
  legalBasis: string;
  retention: string;
  transfer: string;
  risk: Risk;
  status: "Active" | "Review";
}

export interface RequestItem {
  requestId: string;
  type: "Access" | "Delete" | "Export" | "Correct";
  subjectLabel: string;
  source: "Web form" | "Email" | "Support";
  status: "Received" | "In progress" | "Review" | "Completed";
  receivedAt: string;
  dueAt: string;
  checklist: boolean[];
}

export interface AssessmentItem {
  assessmentId: string;
  kind: "PIA" | "Vendor";
  name: string;
  owner: string;
  status: WorkflowStatus;
  risk: Risk;
  description: string;
  sections: string[];
  updatedAt?: string;
}

export interface ConsentCategory {
  id: string;
  name: string;
  description: string;
  required: boolean;
  enabled: boolean;
}

export interface ConsentConfig {
  title: string;
  description: string;
  categories: ConsentCategory[];
}

export interface ConsentEventItem {
  eventId: string;
  action: string;
  categories: string[];
  source: string;
  occurredAt: string;
  visitorLabel: string;
}

export interface PolicyItem {
  policyId: string;
  title: string;
  version: string;
  owner: string;
  audienceCount: number;
  acknowledgedCount: number;
  demoAcknowledged?: boolean;
  status: "Active" | "Review";
  reviewedAt: string;
}

export interface AuditItem {
  eventId: string;
  actor: string;
  action: string;
  entityType: string;
  entityLabel: string;
  detail: string;
  occurredAt: string;
}

export interface WorkspaceData {
  systems: SystemItem[];
  activities: ActivityItem[];
  requests: RequestItem[];
  assessments: AssessmentItem[];
  consent: { config: ConsentConfig | null; events: ConsentEventItem[] };
  policies: PolicyItem[];
  audit: AuditItem[];
  overview: {
    metrics: {
      systems: number;
      openRequests: number;
      pendingAssessments: number;
      policyAcknowledgement: number;
    };
  } | null;
}

export const emptyWorkspace: WorkspaceData = {
  systems: [],
  activities: [],
  requests: [],
  assessments: [],
  consent: { config: null, events: [] },
  policies: [],
  audit: [],
  overview: null,
};
