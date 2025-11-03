import mongoose, { Document, Schema } from 'mongoose';

export interface ISubmission extends Document {
  qrId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  selfieUrl: string;
  selfieHash: string;
  name: string;
  email: string;
  mobile?: string;
  collegeRoll?: string;
  answer: string;
  isCorrect: boolean;
  ipAddress?: string;
  userAgent?: string;
  location?: {
    lat: number;
    lon: number;
  };
  createdAt: Date;
}

const SubmissionSchema: Schema = new Schema({
  qrId: { type: Schema.Types.ObjectId, ref: 'QRCode', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  selfieUrl: { type: String, required: true },
  selfieHash: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  mobile: { type: String },
  collegeRoll: { type: String },
  answer: { type: String, required: true },
  isCorrect: { type: Boolean, required: true },
  ipAddress: { type: String },
  userAgent: { type: String },
  location: {
    lat: { type: Number },
    lon: { type: Number }
  }
}, {
  timestamps: true
});

// Indexes
SubmissionSchema.index({ qrId: 1 });
SubmissionSchema.index({ userId: 1 });
SubmissionSchema.index({ selfieHash: 1 });

export default mongoose.models.Submission || mongoose.model<ISubmission>('Submission', SubmissionSchema);