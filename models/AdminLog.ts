import mongoose, { Document, Schema } from 'mongoose';

export interface IAdminLog extends Document {
  adminId: mongoose.Types.ObjectId;
  actionType: string;
  details: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}


const AdminLogSchema: Schema = new Schema({
  adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  actionType: { type: String, required: true },
  details: { type: Schema.Types.Mixed, required: true },
  ipAddress: { type: String },
  userAgent: { type: String }
}, {
  timestamps: { createdAt: 'timestamp', updatedAt: false }
});

// Indexes
AdminLogSchema.index({ adminId: 1, timestamp: -1 });

export default mongoose.models.AdminLog || mongoose.model<IAdminLog>('AdminLog', AdminLogSchema);