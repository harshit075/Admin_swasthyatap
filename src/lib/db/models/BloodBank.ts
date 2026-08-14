import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IBloodBank extends Document {
  bloodBankId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  phone: string;
  rating: number;
  reviews: number;
  status: string;
  statusDetails: string;
  availableGroups: string[];
  badges: string[];
  hasPlateletApheresis: boolean;
  isGovernment: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BloodBankSchema = new Schema<IBloodBank>(
  {
    bloodBankId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, default: 'Bangalore' },
    state: { type: String, default: 'Karnataka' },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    phone: { type: String, required: true },
    rating: { type: Number, default: 4.5 },
    reviews: { type: Number, default: 220 },
    status: { type: String, default: 'Open Now' },
    statusDetails: { type: String, default: '24x7 Emergency Blood Supply' },
    availableGroups: [{ type: String }],
    badges: [{ type: String }],
    hasPlateletApheresis: { type: Boolean, default: true },
    isGovernment: { type: Boolean, default: false },
  },
  {
    collection: 'bloodbanks',
    strict: false,
    timestamps: true,
  }
);

export const BloodBank: Model<IBloodBank> =
  mongoose.models.BloodBank || mongoose.model<IBloodBank>('BloodBank', BloodBankSchema);
