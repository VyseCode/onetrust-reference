import { InferSchemaType, model, models, Schema } from "mongoose";

const auditSchema = new Schema({
  eventId: { type: String, required: true, unique: true, index: true },
  actor: { type: String, required: true },
  action: { type: String, required: true },
  entityType: { type: String, required: true },
  entityLabel: { type: String, required: true },
  detail: { type: String, required: true },
  occurredAt: { type: Date, required: true },
}, { timestamps: true });

auditSchema.index({ occurredAt: -1 });
export type AuditDocument = InferSchemaType<typeof auditSchema>;
export const AuditEvent = models.AuditEvent ?? model("AuditEvent", auditSchema);
