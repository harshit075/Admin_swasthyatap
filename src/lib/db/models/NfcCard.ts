import mongoose, { Schema, Document, Model } from 'mongoose';

export interface INfcCard extends Document {
  patientId: mongoose.Types.ObjectId;
  hashedToken: string;
  rawToken?: string;
  publicCardId: string;
  status: 'active' | 'inactive' | 'revoked' | 'expired';
  issuedAt: Date;
  scanCount: number;
  lastScannedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const NfcCardSchema = new Schema<INfcCard>(
  {
    patientId: {
      type: Schema.Types.ObjectId,
      ref: 'Citizen',
      required: true,
      index: true,
    },
    hashedToken: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    rawToken: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
    publicCardId: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ['active', 'inactive', 'revoked', 'expired'],
      default: 'active',
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    scanCount: {
      type: Number,
      default: 0,
    },
    lastScannedAt: {
      type: Date,
    },
  },
  {
    collection: 'nfccards',
    strict: false,
    timestamps: true,
  }
);

export const NfcCard: Model<INfcCard> =
  mongoose.models.NfcCard || mongoose.model<INfcCard>('NfcCard', NfcCardSchema);
