import mongoose, { Document, Schema } from 'mongoose';

export interface ICollege extends Document {
  name: string;
  timezone: string;
  defaultStart?: Date;
  defaultEnd?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const CollegeSchema: Schema = new Schema({
  name: { type: String, required: true },
  timezone: { type: String, required: true },
  defaultStart: { type: Date },
  defaultEnd: { type: Date }
}, {
  timestamps: true
});

export default mongoose.models.College || mongoose.model<ICollege>('College', CollegeSchema);