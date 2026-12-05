import { loadEnvConfig } from "@next/env";
import { connectToDatabase } from "../lib/db";
import { ProcessingActivity } from "../lib/models/activity";
import { Assessment } from "../lib/models/assessment";
import { AuditEvent } from "../lib/models/audit";
import { ConsentConfig, ConsentEvent } from "../lib/models/consent";
import { Policy } from "../lib/models/policy";
import { PrivacyRequest } from "../lib/models/request";
import { SystemRecord } from "../lib/models/system";

const now = new Date();
const ago = (days: number) => new Date(now.getTime() - days * 86_400_000);
const ahead = (days: number) => new Date(now.getTime() + days * 86_400_000);

const systems = [
  { key: "sys-crm", name: "Northstar CRM", owner: "Customer Experience", businessUnit: "Growth", dataCategories: ["Contact details", "Support history"], purpose: "Customer relationship management", legalBasis: "Contract", region: "United States", risk: "Moderate", status: "Active" },
  { key: "sys-analytics", name: "Signal Analytics", owner: "Data Platform", businessUnit: "Product", dataCategories: ["Usage events", "Device identifiers"], purpose: "Product analytics", legalBasis: "Legitimate interests", region: "United States", risk: "Moderate", status: "Active" },
  { key: "sys-people", name: "People Portal", owner: "People Operations", businessUnit: "People", dataCategories: ["Employment records", "Benefits selections"], purpose: "Workforce administration", legalBasis: "Contract", region: "United States", risk: "High", status: "Review" },
  { key: "sys-billing", name: "Ledger Cloud", owner: "Finance Systems", businessUnit: "Finance", dataCategories: ["Billing history", "Payment tokens"], purpose: "Subscription billing", legalBasis: "Contract", region: "United States", risk: "Moderate", status: "Active" },
  { key: "sys-support", name: "Helpdesk Hub", owner: "Customer Care", businessUnit: "Support", dataCategories: ["Contact details", "Support history"], purpose: "Customer support", legalBasis: "Contract", region: "Canada", risk: "Low", status: "Active" },
  { key: "sys-campaigns", name: "Campaign Studio", owner: "Lifecycle Marketing", businessUnit: "Growth", dataCategories: ["Contact details", "Marketing preferences"], purpose: "Campaign delivery", legalBasis: "Consent", region: "European Union", risk: "Moderate", status: "Active" },
  { key: "sys-docs", name: "Papertrail Docs", owner: "Legal Operations", businessUnit: "Legal", dataCategories: ["Contracts", "Contact details"], purpose: "Document management", legalBasis: "Legal obligation", region: "United Kingdom", risk: "Low", status: "Active" },
  { key: "sys-research", name: "Fieldnotes Research", owner: "Research Ops", businessUnit: "Product", dataCategories: ["Research feedback", "Usage events"], purpose: "User research", legalBasis: "Consent", region: "United States", risk: "High", status: "Review" },
];

const activities = [
  { key: "act-customer-insights", name: "Customer insights", system: "Signal Analytics", owner: "Data Platform", dataCategories: ["Usage events", "Device identifiers"], purpose: "Understand product adoption patterns", legalBasis: "Legitimate interests", retention: "13 months", transfer: "United States only", risk: "Moderate", status: "Active" },
  { key: "act-support", name: "Customer support operations", system: "Helpdesk Hub", owner: "Customer Care", dataCategories: ["Contact details", "Support history"], purpose: "Respond to customer questions", legalBasis: "Contract", retention: "24 months after closure", transfer: "Canada", risk: "Low", status: "Active" },
  { key: "act-billing", name: "Subscription billing", system: "Ledger Cloud", owner: "Finance Systems", dataCategories: ["Billing history", "Payment tokens"], purpose: "Manage recurring subscriptions", legalBasis: "Contract", retention: "7 years", transfer: "United States only", risk: "Moderate", status: "Active" },
  { key: "act-campaigns", name: "Lifecycle communications", system: "Campaign Studio", owner: "Lifecycle Marketing", dataCategories: ["Contact details", "Marketing preferences"], purpose: "Send requested product updates", legalBasis: "Consent", retention: "Until preference withdrawn", transfer: "United Kingdom", risk: "Moderate", status: "Review" },
  { key: "act-workforce", name: "Workforce operations", system: "People Portal", owner: "People Operations", dataCategories: ["Employment records", "Benefits selections"], purpose: "Administer workforce services", legalBasis: "Contract", retention: "6 years after departure", transfer: "United States only", risk: "High", status: "Active" },
  { key: "act-research", name: "Product research sessions", system: "Fieldnotes Research", owner: "Research Ops", dataCategories: ["Research feedback"], purpose: "Improve product usability", legalBasis: "Consent", retention: "12 months", transfer: "United States only", risk: "High", status: "Review" },
];

const requests = [
  { requestId: "DSAR-2048", type: "Access", subjectLabel: "DEMO-SUBJECT-2048", source: "Web form", status: "In progress", receivedAt: ago(5), dueAt: ahead(20), checklist: [true, true, false, false] },
  { requestId: "DSAR-2047", type: "Delete", subjectLabel: "DEMO-SUBJECT-2047", source: "Email", status: "Review", receivedAt: ago(12), dueAt: ahead(13), checklist: [true, true, true, false] },
  { requestId: "DSAR-2046", type: "Export", subjectLabel: "DEMO-SUBJECT-2046", source: "Support", status: "Received", receivedAt: ago(3), dueAt: ahead(22), checklist: [false, false, false, false] },
  { requestId: "DSAR-2045", type: "Access", subjectLabel: "DEMO-SUBJECT-2045", source: "Web form", status: "In progress", receivedAt: ago(18), dueAt: ahead(7), checklist: [true, false, false, false] },
  { requestId: "DSAR-2044", type: "Correct", subjectLabel: "DEMO-SUBJECT-2044", source: "Email", status: "Completed", receivedAt: ago(25), dueAt: ago(2), checklist: [true, true, true, true] },
  { requestId: "DSAR-2043", type: "Delete", subjectLabel: "DEMO-SUBJECT-2043", source: "Web form", status: "In progress", receivedAt: ago(9), dueAt: ahead(16), checklist: [true, true, false, false] },
  { requestId: "DSAR-2042", type: "Export", subjectLabel: "DEMO-SUBJECT-2042", source: "Support", status: "Received", receivedAt: ago(1), dueAt: ahead(24), checklist: [false, false, false, false] },
];

const assessments = [
  { assessmentId: "PIA-0082", kind: "PIA", name: "Customer analytics refresh", owner: "Jordan Lee", status: "In review", risk: "High", description: "Illustrative review of new event categories and retention.", sections: ["Purpose", "Data map", "Necessity", "Safeguards"] },
  { assessmentId: "PIA-0081", kind: "PIA", name: "Research feedback workspace", owner: "Morgan Chen", status: "Draft", risk: "Moderate", description: "Map synthetic research notes and access controls.", sections: ["Purpose", "Data map"] },
  { assessmentId: "PIA-0080", kind: "PIA", name: "Lifecycle preference changes", owner: "Casey Patel", status: "Approved", risk: "Low", description: "Review of mock preference center categories.", sections: ["Purpose", "Data map", "Necessity", "Safeguards"] },
  { assessmentId: "VND-0124", kind: "Vendor", name: "Cloud hosting provider", owner: "Riley Brooks", status: "In review", risk: "Moderate", description: "Fictional provider review with no external vendor connection.", sections: ["Data access", "Security", "Retention"] },
  { assessmentId: "VND-0123", kind: "Vendor", name: "Email delivery service", owner: "Avery Kim", status: "Draft", risk: "Moderate", description: "Illustrative review record for outbound email delivery.", sections: ["Data access", "Security"] },
  { assessmentId: "VND-0122", kind: "Vendor", name: "Support platform", owner: "Taylor Reed", status: "Approved", risk: "Low", description: "Fictional assessment for the demo support platform.", sections: ["Data access", "Security", "Retention"] },
];

const policies = [
  { policyId: "POL-001", title: "Privacy & Data Handling", version: "3.2", owner: "Privacy Office", audienceCount: 64, acknowledgedCount: 59, demoAcknowledged: false, status: "Active", reviewedAt: ago(32) },
  { policyId: "POL-002", title: "Records Retention Standard", version: "2.4", owner: "Legal Operations", audienceCount: 42, acknowledgedCount: 40, demoAcknowledged: false, status: "Active", reviewedAt: ago(64) },
  { policyId: "POL-003", title: "Cookie & Consent Guidance", version: "1.8", owner: "Digital Experience", audienceCount: 36, acknowledgedCount: 28, demoAcknowledged: false, status: "Review", reviewedAt: ago(91) },
  { policyId: "POL-004", title: "Privacy Request Playbook", version: "2.1", owner: "Privacy Office", audienceCount: 18, acknowledgedCount: 17, demoAcknowledged: false, status: "Active", reviewedAt: ago(21) },
];

const initialConsent = {
  key: "primary",
  title: "Your privacy choices",
  description: "Choose how optional cookies are used in this fictional demo.",
  categories: [
    { id: "essential", name: "Essential", description: "Needed for core site functions and security.", required: true, enabled: true },
    { id: "analytics", name: "Analytics", description: "Helps us understand how the demo experience is used.", required: false, enabled: true },
    { id: "personalization", name: "Personalization", description: "Remembers a few interface preferences.", required: false, enabled: false },
    { id: "marketing", name: "Marketing", description: "Illustrative preference for campaign measurement.", required: false, enabled: false },
  ],
};

const seedEvents = [
  ["Preferences saved", ["Essential", "Analytics"], 1],
  ["All accepted", ["Essential", "Analytics", "Personalization", "Marketing"], 2],
  ["Optional declined", ["Essential"], 3],
  ["Preferences saved", ["Essential", "Analytics", "Personalization"], 4],
  ["All accepted", ["Essential", "Analytics", "Personalization", "Marketing"], 5],
];

const seedAudit = [
  ["AUD-1001", "Alex Rivera", "Updated processing activity", "Activity", "Customer insights", "Reviewed retention details.", 0],
  ["AUD-1002", "Jordan Lee", "Created privacy assessment", "Assessment", "PIA-0082", "Started customer analytics review.", 1],
  ["AUD-1003", "Alex Rivera", "Advanced privacy request", "Request", "DSAR-2047", "Moved request to review.", 2],
  ["AUD-1004", "Morgan Chen", "Acknowledged policy", "Policy", "POL-001", "Recorded fictional acknowledgment.", 3],
  ["AUD-1005", "Alex Rivera", "Saved consent preferences", "Consent", "Consent center", "Updated illustrative category settings.", 4],
  ["AUD-1006", "Riley Brooks", "Updated vendor assessment", "Assessment", "VND-0124", "Added review notes to mock vendor record.", 5],
];

async function seed() {
  loadEnvConfig(process.cwd());
  await connectToDatabase();
  await SystemRecord.bulkWrite(systems.map((item) => ({
    updateOne: { filter: { key: item.key }, update: { $setOnInsert: item }, upsert: true },
  })));
  await ProcessingActivity.bulkWrite(activities.map((item) => ({
    updateOne: { filter: { key: item.key }, update: { $setOnInsert: item }, upsert: true },
  })));
  await PrivacyRequest.bulkWrite(requests.map((item) => ({
    updateOne: { filter: { requestId: item.requestId }, update: { $setOnInsert: item }, upsert: true },
  })));
  await Assessment.bulkWrite(assessments.map((item) => ({
    updateOne: { filter: { assessmentId: item.assessmentId }, update: { $setOnInsert: item }, upsert: true },
  })));
  await ConsentConfig.updateOne({ key: "primary" }, { $setOnInsert: initialConsent }, { upsert: true });
  await ConsentEvent.bulkWrite(seedEvents.map(([action, categories, days], index) => ({
    updateOne: {
      filter: { eventId: `CONSENT-${index + 1}` },
      update: { $setOnInsert: { eventId: `CONSENT-${index + 1}`, action, categories, source: "Consent center", occurredAt: ago(Number(days)), visitorLabel: `DEMO-VISITOR-${200 + index}` } },
      upsert: true,
    },
  })));
  await Policy.bulkWrite(policies.map((item) => ({
    updateOne: { filter: { policyId: item.policyId }, update: { $setOnInsert: item }, upsert: true },
  })));
  await AuditEvent.bulkWrite(seedAudit.map(([eventId, actor, action, entityType, entityLabel, detail, days]) => ({
    updateOne: {
      filter: { eventId },
      update: { $setOnInsert: { eventId, actor, action, entityType, entityLabel, detail, occurredAt: ago(Number(days)) } },
      upsert: true,
    },
  })));
  const counts = await Promise.all([
    SystemRecord.countDocuments(),
    ProcessingActivity.countDocuments(),
    PrivacyRequest.countDocuments(),
    Assessment.countDocuments(),
    ConsentEvent.countDocuments(),
    Policy.countDocuments(),
    AuditEvent.countDocuments(),
  ]);
  console.log(`Seed complete (safe upserts): systems=${counts[0]}, activities=${counts[1]}, requests=${counts[2]}, assessments=${counts[3]}, consentEvents=${counts[4]}, policies=${counts[5]}, auditEvents=${counts[6]}`);
}

seed()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect();
  });
