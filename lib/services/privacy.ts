import { randomUUID } from "node:crypto";
import { connectToDatabase } from "../db";
import { ProcessingActivity } from "../models/activity";
import { Assessment } from "../models/assessment";
import { AuditEvent } from "../models/audit";
import { ConsentConfig, ConsentEvent } from "../models/consent";
import { Policy } from "../models/policy";
import { PrivacyRequest } from "../models/request";
import { SystemRecord } from "../models/system";
import type {
  ActivityInput,
  AssessmentInput,
  ConsentConfigInput,
  ConsentEventInput,
  PolicyInput,
  RequestInput,
  RequestUpdate,
  SystemInput,
} from "../schemas";

export class ServiceError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
    this.name = "ServiceError";
  }
}

function freshId(prefix: string) {
  return `${prefix}-${randomUUID().replaceAll("-", "").slice(0, 8).toUpperCase()}`;
}

async function logEvent(action: string, entityType: string, entityLabel: string, detail: string, actor = "Alex Rivera") {
  await AuditEvent.create({
    eventId: freshId("AUD"),
    actor,
    action,
    entityType,
    entityLabel,
    detail,
    occurredAt: new Date(),
  });
}

export async function getOverview() {
  await connectToDatabase();
  const [systems, activities, requests, assessments, policies, recentEvents] = await Promise.all([
    SystemRecord.find().sort({ name: 1 }).lean(),
    ProcessingActivity.find().sort({ updatedAt: -1 }).lean(),
    PrivacyRequest.find().sort({ receivedAt: -1 }).lean(),
    Assessment.find().sort({ updatedAt: -1 }).lean(),
    Policy.find().lean(),
    AuditEvent.find().sort({ occurredAt: -1 }).limit(6).lean(),
  ]);
  const openRequests = requests.filter((request) => request.status !== "Completed");
  const pendingAssessments = assessments.filter((assessment) => assessment.status !== "Approved");
  const audience = policies.reduce((sum, policy) => sum + policy.audienceCount, 0);
  const acknowledgements = policies.reduce((sum, policy) => sum + policy.acknowledgedCount, 0);
  return {
    metrics: {
      systems: systems.length,
      openRequests: openRequests.length,
      pendingAssessments: pendingAssessments.length,
      policyAcknowledgement: audience ? Math.round((acknowledgements / audience) * 100) : 0,
    },
    systems: systems.slice(0, 5),
    activities: activities.slice(0, 5),
    requests: openRequests.slice(0, 5),
    assessments: pendingAssessments.slice(0, 5),
    recentEvents,
  };
}

export async function listSystems() {
  await connectToDatabase();
  return SystemRecord.find().sort({ name: 1 }).lean();
}

export async function createSystem(input: SystemInput) {
  await connectToDatabase();
  const key = input.key ?? freshId("sys").toLowerCase();
  const data = { ...input };
  delete data.key;
  const result = await SystemRecord.create({ ...data, key });
  await logEvent("Added data system", "System", result.name, `Added to the ${result.businessUnit} inventory.`);
  return result;
}

export async function updateSystem(key: string, input: SystemInput) {
  await connectToDatabase();
  const data = { ...input };
  delete data.key;
  const result = await SystemRecord.findOneAndUpdate({ key }, { $set: data }, { returnDocument: "after", runValidators: true });
  if (!result) throw new ServiceError("System not found.", 404);
  await logEvent("Updated data system", "System", result.name, "Updated inventory details.");
  return result;
}

export async function listActivities() {
  await connectToDatabase();
  return ProcessingActivity.find().sort({ name: 1 }).lean();
}

export async function createActivity(input: ActivityInput) {
  await connectToDatabase();
  const key = input.key ?? freshId("act").toLowerCase();
  const data = { ...input };
  delete data.key;
  const result = await ProcessingActivity.create({ ...data, key });
  await logEvent("Added processing activity", "Activity", result.name, `Recorded purpose and basis: ${result.legalBasis}.`);
  return result;
}

export async function updateActivity(key: string, input: ActivityInput) {
  await connectToDatabase();
  const data = { ...input };
  delete data.key;
  const result = await ProcessingActivity.findOneAndUpdate({ key }, { $set: data }, { returnDocument: "after", runValidators: true });
  if (!result) throw new ServiceError("Processing activity not found.", 404);
  await logEvent("Updated processing activity", "Activity", result.name, "Updated illustrative processing details.");
  return result;
}

export async function listRequests() {
  await connectToDatabase();
  return PrivacyRequest.find().sort({ receivedAt: -1 }).lean();
}

export async function createRequest(input: RequestInput) {
  await connectToDatabase();
  const id = freshId("DSAR");
  const result = await PrivacyRequest.create({
    requestId: id,
    ...input,
    status: "Received",
    receivedAt: new Date(),
    dueAt: new Date(Date.now() + 30 * 86_400_000),
    checklist: [false, false, false, false],
  });
  await logEvent("Logged privacy request", "Request", id, `${input.type} request received from a synthetic demo label.`);
  return result;
}

export async function updateRequest(requestId: string, input: RequestUpdate) {
  await connectToDatabase();
  if (input.status === "Completed" && !input.checklist.every(Boolean)) {
    throw new ServiceError("Complete all four fictional checklist steps before marking the request complete.");
  }
  const result = await PrivacyRequest.findOneAndUpdate(
    { requestId },
    { $set: input },
    { returnDocument: "after", runValidators: true },
  );
  if (!result) throw new ServiceError("Privacy request not found.", 404);
  await logEvent("Updated privacy request", "Request", requestId, `Status changed to ${input.status}.`);
  return result;
}

export async function listAssessments() {
  await connectToDatabase();
  return Assessment.find().sort({ updatedAt: -1 }).lean();
}

export async function createAssessment(input: AssessmentInput) {
  await connectToDatabase();
  const id = freshId(input.kind === "PIA" ? "PIA" : "VND");
  const sections = input.kind === "PIA"
    ? ["Purpose", "Data map", "Necessity", "Safeguards"]
    : ["Data access", "Security", "Retention"];
  const result = await Assessment.create({ ...input, assessmentId: id, sections });
  await logEvent(`Created ${input.kind === "PIA" ? "privacy impact assessment" : "vendor assessment"}`, "Assessment", id, input.name);
  return result;
}

export async function updateAssessment(
  assessmentId: string,
  input: Pick<AssessmentInput, "name" | "owner" | "status" | "risk" | "description">,
) {
  await connectToDatabase();
  const result = await Assessment.findOneAndUpdate(
    { assessmentId },
    { $set: input },
    { returnDocument: "after", runValidators: true },
  );
  if (!result) throw new ServiceError("Assessment not found.", 404);
  await logEvent("Updated assessment", "Assessment", assessmentId, `Status is now ${input.status}.`);
  return result;
}

export async function getConsent() {
  await connectToDatabase();
  const [config, events] = await Promise.all([
    ConsentConfig.findOne({ key: "primary" }).lean(),
    ConsentEvent.find().sort({ occurredAt: -1 }).limit(25).lean(),
  ]);
  return { config, events };
}

export async function updateConsentConfig(input: ConsentConfigInput) {
  await connectToDatabase();
  const result = await ConsentConfig.findOneAndUpdate(
    { key: "primary" },
    { $set: { categories: input.categories } },
    { returnDocument: "after", upsert: true, runValidators: true },
  );
  await logEvent("Updated consent center", "Consent", "Consent categories", "Updated mock consent category configuration.");
  return result;
}

export async function saveConsentPreferences(input: ConsentEventInput) {
  await connectToDatabase();
  const selected = new Set(input.categories);
  const config = await ConsentConfig.findOne({ key: "primary" });
  if (!config) throw new ServiceError("Consent center configuration is unavailable.", 404);
  config.categories.forEach((category: { required: boolean; name: string; enabled: boolean }) => {
    category.enabled = category.required || selected.has(category.name);
  });
  await config.save();
  const eventId = freshId("CONSENT");
  const result = await ConsentEvent.create({
    eventId,
    ...input,
    occurredAt: new Date(),
    visitorLabel: freshId("DEMO-VISITOR"),
  });
  await logEvent("Recorded consent choice", "Consent", eventId, input.action);
  return result;
}

export async function listPolicies() {
  await connectToDatabase();
  return Policy.find().sort({ title: 1 }).lean();
}

export async function createPolicy(input: PolicyInput) {
  await connectToDatabase();
  const policyId = freshId("POL");
  const result = await Policy.create({ ...input, policyId, reviewedAt: new Date() });
  await logEvent("Added policy", "Policy", policyId, input.title);
  return result;
}

export async function setPolicyAcknowledged(policyId: string, acknowledged: boolean) {
  await connectToDatabase();
  const policy = await Policy.findOne({ policyId });
  if (!policy) throw new ServiceError("Policy not found.", 404);
  const isAcknowledged = Boolean(policy.demoAcknowledged);
  if (isAcknowledged !== acknowledged) {
    const filter = isAcknowledged
      ? { policyId, demoAcknowledged: true }
      : { policyId, $or: [{ demoAcknowledged: false }, { demoAcknowledged: { $exists: false } }] };
    const updated = await Policy.findOneAndUpdate(
      filter,
      {
        $set: { demoAcknowledged: acknowledged },
        $inc: { acknowledgedCount: acknowledged ? 1 : -1 },
      },
      { returnDocument: "after", runValidators: true },
    );
    if (!updated) throw new ServiceError("Policy changed concurrently. Refresh and retry.", 409);
  }
  await logEvent(acknowledged ? "Acknowledged policy" : "Reopened policy acknowledgment", "Policy", policyId, "Recorded a fictional demo acknowledgment.");
  return Policy.findOne({ policyId }).lean();
}

export async function listAuditEvents() {
  await connectToDatabase();
  return AuditEvent.find().sort({ occurredAt: -1 }).limit(100).lean();
}
