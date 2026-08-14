import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAdminOtpSession extends Document {
  phone: string;
  otp: string;
  expiresAt: Date;
  used: boolean;
  attempts: number;
  ip?: string;
  userAgent?: string;
  createdAt: Date;
  updatedAt: Date;
}

const AdminOtpSessionSchema = new Schema<IAdminOtpSession>(
  {
    phone: { type: String, required: true, index: true },
    otp: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    used: { type: Boolean, default: false },
    attempts: { type: Number, default: 0 },
    ip: { type: String },
    userAgent: { type: String },
  },
  {
    collection: 'admin_otp_sessions',
    strict: false,
    timestamps: true,
  }
);

AdminOtpSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AdminOtpSession: Model<IAdminOtpSession> =
  mongoose.models.AdminOtpSession ||
  mongoose.model<IAdminOtpSession>('AdminOtpSession', AdminOtpSessionSchema);
