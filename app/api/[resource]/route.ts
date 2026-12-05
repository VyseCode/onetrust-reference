import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import {
  activityInput,
  assessmentInput,
  assessmentUpdate,
  consentConfigInput,
  consentEventInput,
  policyAckInput,
  policyInput,
  requestInput,
  requestUpdate,
  systemInput,
} from "@/lib/schemas";
import { ServiceError } from "@/lib/services/privacy";
import * as privacy from "@/lib/services/privacy";

type RouteContext = { params: Promise<{ resource: string }> };

async function bodyOf(request: Request) {
  try {
    return await request.json() as unknown;
  } catch {
    throw new ServiceError("Request body must be valid JSON.");
  }
}

function parse<T>(schema: { safeParse: (input: unknown) => { success: true; data: T } | { success: false; error: { issues: Array<{ message: string; path: PropertyKey[] }> } } }, data: unknown): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const message = result.error.issues.map((issue) => `${issue.path.join(".") || "record"}: ${issue.message}`).join("; ");
    throw new ServiceError(message);
  }
  return result.data;
}

function failure(error: unknown) {
  if (error instanceof ServiceError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof Error && error.name === "ZodError") {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  console.error("API request failed:", error);
  return NextResponse.json(
    { error: "The local privacy workspace could not complete this request. Check that MongoDB is running and try again." },
    { status: 503 },
  );
}

export async function GET(request: Request, context: RouteContext) {
  try {
    await connectToDatabase();
    const { resource } = await context.params;
    switch (resource) {
      case "overview": return NextResponse.json(await privacy.getOverview());
      case "systems": return NextResponse.json(await privacy.listSystems());
      case "activities": return NextResponse.json(await privacy.listActivities());
      case "requests": return NextResponse.json(await privacy.listRequests());
      case "assessments": return NextResponse.json(await privacy.listAssessments());
      case "consent": return NextResponse.json(await privacy.getConsent());
      case "policies": return NextResponse.json(await privacy.listPolicies());
      case "audit": return NextResponse.json(await privacy.listAuditEvents());
      default: return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
    }
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: Request, context: RouteContext) {
  try {
    await connectToDatabase();
    const { resource } = await context.params;
    const body = await bodyOf(request);
    switch (resource) {
      case "systems": return NextResponse.json(await privacy.createSystem(parse(systemInput, body)), { status: 201 });
      case "activities": return NextResponse.json(await privacy.createActivity(parse(activityInput, body)), { status: 201 });
      case "requests": return NextResponse.json(await privacy.createRequest(parse(requestInput, body)), { status: 201 });
      case "assessments": return NextResponse.json(await privacy.createAssessment(parse(assessmentInput, body)), { status: 201 });
      case "consent": return NextResponse.json(await privacy.saveConsentPreferences(parse(consentEventInput, body)), { status: 201 });
      case "policies": return NextResponse.json(await privacy.createPolicy(parse(policyInput, body)), { status: 201 });
      default: return NextResponse.json({ error: "This resource does not accept new records." }, { status: 405 });
    }
  } catch (error) {
    return failure(error);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    await connectToDatabase();
    const { resource } = await context.params;
    if (resource !== "consent") return NextResponse.json({ error: "This resource cannot be replaced." }, { status: 405 });
    return NextResponse.json(await privacy.updateConsentConfig(parse(consentConfigInput, await bodyOf(request))));
  } catch (error) {
    return failure(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    await connectToDatabase();
    const { resource } = await context.params;
    const body = await bodyOf(request);
    const key = new URL(request.url).searchParams.get("key");
    if (!key) throw new ServiceError("A record key is required.");
    switch (resource) {
      case "systems": return NextResponse.json(await privacy.updateSystem(key, parse(systemInput, { ...(body as object), key })));
      case "activities": return NextResponse.json(await privacy.updateActivity(key, parse(activityInput, { ...(body as object), key })));
      case "requests": return NextResponse.json(await privacy.updateRequest(key, parse(requestUpdate, body)));
      case "assessments": return NextResponse.json(await privacy.updateAssessment(key, parse(assessmentUpdate, body)));
      case "policies": return NextResponse.json(await privacy.setPolicyAcknowledged(key, parse(policyAckInput, body).acknowledged));
      default: return NextResponse.json({ error: "This resource cannot be updated." }, { status: 405 });
    }
  } catch (error) {
    return failure(error);
  }
}
