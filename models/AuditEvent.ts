import mongoose, { Document, Schema } from 'mongoose';

export interface IAuditEvent extends Document {
  type: string;
  details: Record<string, unknown>;
  createdAt: Date;
}

const AuditEventSchema: Schema = new Schema({
  type: { type: String, required: true },
  details: { type: Schema.Types.Mixed, required: true }
}, {
  timestamps: true
});

export default mongoose.models.AuditEvent || mongoose.model<IAuditEvent>('AuditEvent', AuditEventSchema);