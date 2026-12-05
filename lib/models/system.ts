import { InferSchemaType, model, models, Schema } from "mongoose";

const systemSchema = new Schema({
  key: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  owner: { type: String, required: true },
  businessUnit: { type: String, required: true },
  dataCategories: { type: [String], default: [] },
  purpose: { type: String, required: true },
  legalBasis: { type: String, required: true },
  region: { type: String, required: true },
  risk: { type: String, enum: ["Low", "Moderate", "High"], required: true },
  status: { type: String, enum: ["Active", "Review"], default: "Active" },
}, { timestamps: true });

export type SystemDocument = InferSchemaType<typeof systemSchema>;
export const SystemRecord = models.SystemRecord ?? model("SystemRecord", systemSchema);
