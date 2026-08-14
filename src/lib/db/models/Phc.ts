import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPhc extends Document {
  phcId: string;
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
  badges: string[];
  inchargeDoctor: string;
  bedCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const PhcSchema = new Schema<IPhc>(
  {
    phcId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, default: 'Bangalore' },
    state: { type: String, default: 'Karnataka' },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    phone: { type: String, required: true },
    rating: { type: Number, default: 4.2 },
    reviews: { type: Number, default: 150 },
    status: { type: String, default: 'Open Now' },
    statusDetails: { type: String, default: 'General OPD, Maternal Care' },
    badges: [{ type: String }],
    inchargeDoctor: { type: String, default: 'Medical Officer Incharge' },
    bedCount: { type: Number, default: 10 },
  },
  {
    collection: 'phcs',
    strict: false,
    timestamps: true,
  }
);

export const Phc: Model<IPhc> =
  mongoose.models.Phc || mongoose.model<IPhc>('Phc', PhcSchema);
