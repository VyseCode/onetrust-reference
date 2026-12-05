import { InferSchemaType, model, models, Schema } from "mongoose";

const activitySchema = new Schema({
  key: { type: String, required: true, unique: true, index: true },
  name: { type: String, required: true },
  system: { type: String, required: true },
  owner: { type: String, required: true },
  dataCategories: { type: [String], default: [] },
  purpose: { type: String, required: true },
  legalBasis: { type: String, required: true },
  retention: { type: String, required: true },
  transfer: { type: String, required: true },
  risk: { type: String, enum: ["Low", "Moderate", "High"], default: "Moderate" },
  status: { type: String, enum: ["Active", "Review"], default: "Active" },
}, { timestamps: true });

export type ActivityDocument = InferSchemaType<typeof activitySchema>;
export const ProcessingActivity = models.ProcessingActivity ?? model("ProcessingActivity", activitySchema);
