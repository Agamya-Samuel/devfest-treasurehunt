import mongoose, { Document, Schema } from 'mongoose';

export interface IQRCode extends Document {
  collegeId: mongoose.Types.ObjectId;
  descriptiveName: string;
  qrToken: string;
  qrTokenIssuedAt: Date;
  coordinates?: {
    lat: number;
    lon: number;
  };
  radiusMeters?: number;
  startAt?: Date;
  endAt?: Date;
  questionId: mongoose.Types.ObjectId;
  scanLimit: number;
  scanCount: number;
  isActive: boolean;
  lastModifiedBy: mongoose.Types.ObjectId;
  lastModifiedAt: Date;
  printablePdfUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const QRCodeSchema: Schema = new Schema({
  collegeId: { type: Schema.Types.ObjectId, ref: 'College', required: true },
  descriptiveName: { type: String, required: true },
  qrToken: { type: String, required: true, unique: true },
  qrTokenIssuedAt: { type: Date, required: true },
  coordinates: {
    lat: { type: Number },
    lon: { type: Number }
  },
  radiusMeters: { type: Number },
  startAt: { type: Date },
  endAt: { type: Date },
  questionId: { type: Schema.Types.ObjectId, ref: 'Question', required: true },
  scanLimit: { type: Number, required: true },
  scanCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  lastModifiedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  lastModifiedAt: { type: Date, required: true },
  printablePdfUrl: { type: String }
}, {
  timestamps: true
});

// Indexes
QRCodeSchema.index({ qrToken: 1 });
QRCodeSchema.index({ collegeId: 1, descriptiveName: 1 });

export default mongoose.models.QRCode || mongoose.model<IQRCode>('QRCode', QRCodeSchema);