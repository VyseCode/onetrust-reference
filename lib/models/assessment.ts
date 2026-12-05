import { InferSchemaType, model, models, Schema } from "mongoose";

const assessmentSchema = new Schema({
  assessmentId: { type: String, required: true, unique: true, index: true },
  kind: { type: String, enum: ["PIA", "Vendor"], required: true },
  name: { type: String, required: true },
  owner: { type: String, required: true },
  status: { type: String, enum: ["Draft", "In review", "Approved"], default: "Draft" },
  risk: { type: String, enum: ["Low", "Moderate", "High"], default: "Moderate" },
  description: { type: String, default: "" },
  sections: { type: [String], default: [] },
}, { timestamps: true });

assessmentSchema.index({ kind: 1, status: 1 });
export type AssessmentDocument = InferSchemaType<typeof assessmentSchema>;
export const Assessment = models.Assessment ?? model("Assessment", assessmentSchema);
