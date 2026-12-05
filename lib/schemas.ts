import { z } from "zod";

const shortText = z.string().trim().min(1).max(120);
const tags = z.array(shortText).max(12);

export const systemInput = z.object({
  key: z.string().trim().min(2).max(40).optional(),
  name: shortText,
  owner: shortText,
  businessUnit: shortText,
  dataCategories: tags,
  purpose: shortText,
  legalBasis: shortText,
  region: shortText,
  risk: z.enum(["Low", "Moderate", "High"]),
  status: z.enum(["Active", "Review"]).default("Active"),
});

export const activityInput = z.object({
  key: z.string().trim().min(2).max(40).optional(),
  name: shortText,
  system: shortText,
  owner: shortText,
  dataCategories: tags,
  purpose: shortText,
  legalBasis: shortText,
  retention: shortText,
  transfer: shortText,
  risk: z.enum(["Low", "Moderate", "High"]).default("Moderate"),
  status: z.enum(["Active", "Review"]).default("Active"),
});

export const requestInput = z.object({
  type: z.enum(["Access", "Delete", "Export", "Correct"]),
  subjectLabel: z.string().trim().regex(/^DEMO-[A-Z0-9-]{3,24}$/),
  source: z.enum(["Web form", "Email", "Support"]),
});

export const requestUpdate = z.object({
  status: z.enum(["Received", "In progress", "Review", "Completed"]),
  checklist: z.array(z.boolean()).length(4),
});

export const assessmentInput = z.object({
  kind: z.enum(["PIA", "Vendor"]),
  name: shortText,
  owner: shortText,
  status: z.enum(["Draft", "In review", "Approved"]).default("Draft"),
  risk: z.enum(["Low", "Moderate", "High"]).default("Moderate"),
  description: z.string().trim().max(300).default(""),
});

export const assessmentUpdate = z.object({
  name: shortText,
  owner: shortText,
  status: z.enum(["Draft", "In review", "Approved"]),
  risk: z.enum(["Low", "Moderate", "High"]),
  description: z.string().trim().max(300),
});

export const consentConfigInput = z.object({
  categories: z.array(z.object({
    id: z.string().trim().min(2).max(40),
    name: shortText,
    description: z.string().trim().max(240),
    required: z.boolean(),
    enabled: z.boolean(),
  })).min(2).max(8),
});

export const consentEventInput = z.object({
  action: z.enum(["Preferences saved", "All accepted", "Optional declined"]),
  categories: tags,
  source: z.enum(["Consent center", "Preference panel"]),
});

export const policyInput = z.object({
  title: shortText,
  version: z.string().trim().min(1).max(30),
  owner: shortText,
  audienceCount: z.number().int().min(1).max(10000).default(60),
  acknowledgedCount: z.number().int().min(0).max(10000).default(0),
  status: z.enum(["Active", "Review"]).default("Active"),
});

export const policyAckInput = z.object({
  acknowledged: z.boolean(),
});

export type SystemInput = z.infer<typeof systemInput>;
export type ActivityInput = z.infer<typeof activityInput>;
export type RequestInput = z.infer<typeof requestInput>;
export type RequestUpdate = z.infer<typeof requestUpdate>;
export type AssessmentInput = z.infer<typeof assessmentInput>;
export type ConsentConfigInput = z.infer<typeof consentConfigInput>;
export type ConsentEventInput = z.infer<typeof consentEventInput>;
export type PolicyInput = z.infer<typeof policyInput>;
