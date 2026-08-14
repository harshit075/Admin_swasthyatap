import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IHealthReport extends Document {
  citizenId: string;
  disease: string;
  reportingFor: string;
  duration?: string;
  submitAnonymously: boolean;
  symptoms: string[];
  severityLevel: 'mild' | 'moderate' | 'severe';
  lat?: number;
  lng?: number;
  locationDescription?: string;
  additionalNotes: string;
  status: 'submitted' | 'reviewed' | 'resolved';
  createdAt: Date;
  updatedAt: Date;
}

const HealthReportSchema = new Schema<IHealthReport>(
  {
    citizenId: { type: String, required: true },
    disease: { type: String, required: true },
    reportingFor: { type: String, default: 'self' },
    duration: String,
    submitAnonymously: { type: Boolean, default: false },
    symptoms: [String],
    severityLevel: {
      type: String,
      enum: ['mild', 'moderate', 'severe'],
      default: 'mild',
    },
    lat: Number,
    lng: Number,
    locationDescription: String,
    additionalNotes: { type: String, default: '' },
    status: {
      type: String,
      enum: ['submitted', 'reviewed', 'resolved'],
      default: 'submitted',
    },
  },
  {
    collection: 'healthreports',
    strict: false,
    timestamps: true,
  }
);

export const HealthReport: Model<IHealthReport> =
  mongoose.models.HealthReport || mongoose.model<IHealthReport>('HealthReport', HealthReportSchema);
