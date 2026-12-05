import assert from "node:assert/strict";
import test from "node:test";
import {
  assessmentInput,
  consentConfigInput,
  consentEventInput,
  policyInput,
  requestInput,
  requestUpdate,
  systemInput,
} from "../lib/schemas";

test("system inventory accepts a complete synthetic record", () => {
  const parsed = systemInput.parse({
    name: "Fictional CRM",
    owner: "Demo Operations",
    businessUnit: "Product",
    dataCategories: ["Usage events"],
    purpose: "Illustrative product analytics",
    legalBasis: "Consent",
    region: "United States",
    risk: "Moderate",
  });
  assert.equal(parsed.status, "Active");
  assert.deepEqual(parsed.dataCategories, ["Usage events"]);
});

test("system inventory rejects invalid risk classifications", () => {
  assert.equal(systemInput.safeParse({
    name: "Fictional system",
    owner: "Demo team",
    businessUnit: "Product",
    dataCategories: [],
    purpose: "Illustrative",
    legalBasis: "Consent",
    region: "Nowhere",
    risk: "Severe",
  }).success, false);
});

test("privacy request input only accepts synthetic subject labels", () => {
  const accepted = requestInput.safeParse({ type: "Access", subjectLabel: "DEMO-SUBJECT-2048", source: "Web form" });
  const rejected = requestInput.safeParse({ type: "Access", subjectLabel: "SUBJECT-2048", source: "Web form" });
  assert.equal(accepted.success, true);
  assert.equal(rejected.success, false);
});

test("request checklist updates require four explicit steps", () => {
  assert.equal(requestUpdate.safeParse({ status: "In progress", checklist: [true, false, false, false] }).success, true);
  assert.equal(requestUpdate.safeParse({ status: "Completed", checklist: [true] }).success, false);
});

test("assessment inputs default to draft and moderate risk", () => {
  const parsed = assessmentInput.parse({ kind: "PIA", name: "Demo review", owner: "Demo reviewer" });
  assert.equal(parsed.status, "Draft");
  assert.equal(parsed.risk, "Moderate");
});

test("consent config requires multiple bounded categories", () => {
  const category = { id: "essential", name: "Essential", description: "Core demo features", required: true, enabled: true };
  assert.equal(consentConfigInput.safeParse({ categories: [category, { ...category, id: "analytics", name: "Analytics", required: false }] }).success, true);
  assert.equal(consentConfigInput.safeParse({ categories: [category] }).success, false);
});

test("consent event and policy schemas constrain illustrative records", () => {
  assert.equal(consentEventInput.safeParse({ action: "Optional declined", categories: ["Essential"], source: "Consent center" }).success, true);
  assert.equal(consentEventInput.safeParse({ action: "Collected identity", categories: [], source: "Consent center" }).success, false);
  assert.equal(policyInput.safeParse({ title: "Demo policy", version: "1.0", owner: "Demo office" }).success, true);
  assert.equal(policyInput.safeParse({ title: "Demo policy", version: "1.0", owner: "Demo office", audienceCount: -1 }).success, false);
});
