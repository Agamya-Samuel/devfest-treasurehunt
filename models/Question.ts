import mongoose, { Document, Schema } from 'mongoose';

export interface IQuestion extends Document {
  text: string;
  type: string;
  answerSpec: {
    type: 'exact' | 'regex' | 'custom';
    value: string;
  };
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema: Schema = new Schema({
  text: { type: String, required: true },
  type: { type: String, required: true },
  answerSpec: {
    type: { type: String, required: true, enum: ['exact', 'regex', 'custom'] },
    value: { type: String, required: true }
  },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, {
  timestamps: true
});

export default mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema);