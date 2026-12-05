import { InferSchemaType, model, models, Schema } from "mongoose";

const requestSchema = new Schema({
  requestId: { type: String, required: true, unique: true, index: true },
  type: { type: String, enum: ["Access", "Delete", "Export", "Correct"], required: true },
  subjectLabel: { type: String, required: true, match: /^DEMO-[A-Z0-9-]+$/ },
  source: { type: String, enum: ["Web form", "Email", "Support"], required: true },
  status: { type: String, enum: ["Received", "In progress", "Review", "Completed"], default: "Received" },
  receivedAt: { type: Date, required: true },
  dueAt: { type: Date, required: true },
  checklist: { type: [Boolean], default: [false, false, false, false] },
}, { timestamps: true });

requestSchema.index({ status: 1, dueAt: 1 });
export type RequestDocument = InferSchemaType<typeof requestSchema>;
export const PrivacyRequest = models.PrivacyRequest ?? model("PrivacyRequest", requestSchema);
