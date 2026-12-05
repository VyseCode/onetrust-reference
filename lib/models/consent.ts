import { InferSchemaType, model, models, Schema } from "mongoose";

const categorySchema = new Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, default: "" },
  required: { type: Boolean, default: false },
  enabled: { type: Boolean, default: false },
}, { _id: false });

const consentConfigSchema = new Schema({
  key: { type: String, unique: true, default: "primary" },
  title: { type: String, default: "Your privacy choices" },
  description: { type: String, default: "Choose how optional cookies are used in this fictional demo." },
  categories: { type: [categorySchema], default: [] },
}, { timestamps: true });

const consentEventSchema = new Schema({
  eventId: { type: String, required: true, unique: true, index: true },
  action: { type: String, enum: ["Preferences saved", "All accepted", "Optional declined"], required: true },
  categories: { type: [String], default: [] },
  source: { type: String, enum: ["Consent center", "Preference panel"], required: true },
  occurredAt: { type: Date, required: true },
  visitorLabel: { type: String, required: true, match: /^DEMO-[A-Z0-9-]+$/ },
}, { timestamps: true });

export type ConsentConfigDocument = InferSchemaType<typeof consentConfigSchema>;
export type ConsentEventDocument = InferSchemaType<typeof consentEventSchema>;
export const ConsentConfig = models.ConsentConfig ?? model("ConsentConfig", consentConfigSchema);
export const ConsentEvent = models.ConsentEvent ?? model("ConsentEvent", consentEventSchema);
