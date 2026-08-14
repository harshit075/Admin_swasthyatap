import mongoose, { Schema, Document, Model } from 'mongoose';

export type AdminRole = 'superadmin' | 'operator' | 'viewer';

export interface IAdmin extends Document {
  adminId: string;
  name: string;
  phone: string;
  email?: string;
  passwordHash?: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt?: Date;
  failedOtpAttempts: number;
  lockedUntil?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    adminId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true, index: true },
    email: { type: String, default: '' },
    passwordHash: { type: String, default: '' },
    role: {
      type: String,
      enum: ['superadmin', 'operator', 'viewer'],
      default: 'viewer',
    },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    failedOtpAttempts: { type: Number, default: 0 },
    lockedUntil: { type: Date },
  },
  {
    collection: 'admins',
    strict: false,
    timestamps: true,
  }
);

export const Admin: Model<IAdmin> =
  mongoose.models.Admin || mongoose.model<IAdmin>('Admin', AdminSchema);
