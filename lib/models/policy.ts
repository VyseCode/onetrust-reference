import { InferSchemaType, model, models, Schema } from "mongoose";

const policySchema = new Schema({
  policyId: { type: String, required: true, unique: true, index: true },
  title: { type: String, required: true },
  version: { type: String, required: true },
  owner: { type: String, required: true },
  audienceCount: { type: Number, min: 1, default: 60 },
  acknowledgedCount: { type: Number, min: 0, default: 0 },
  demoAcknowledged: { type: Boolean, default: false },
  status: { type: String, enum: ["Active", "Review"], default: "Active" },
  reviewedAt: { type: Date, required: true },
}, { timestamps: true });

export type PolicyDocument = InferSchemaType<typeof policySchema>;
export const Policy = models.Policy ?? model("Policy", policySchema);
