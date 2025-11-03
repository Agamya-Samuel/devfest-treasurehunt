import mongoose, { Document, Schema } from 'mongoose';

export interface ISubmissionSession extends Document {
  submissionToken: string;
  qrId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  expiresAt: Date;
  createdAt: Date;
}

const SubmissionSessionSchema: Schema = new Schema({
  submissionToken: { type: String, required: true, unique: true },
  qrId: { type: Schema.Types.ObjectId, ref: 'QRCode', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  expiresAt: { type: Date, required: true }
}, {
  timestamps: true
});

export default mongoose.models.SubmissionSession || mongoose.model<ISubmissionSession>('SubmissionSession', SubmissionSessionSchema);