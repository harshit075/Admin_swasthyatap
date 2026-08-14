import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IAuthorizedPersonnel {
  personnelId?: string;
  name?: string;
  designation?: string;
}

export interface IHospital extends Document {
  hospitalId: string;
  name: string;
  address: string;
  city: string;
  state: string;
  lat: number;
  lng: number;
  authorizedPersonnel: IAuthorizedPersonnel[];
  registeredPhone: string;
  phone: string;
  rating: number;
  reviews: number;
  status: string;
  statusDetails: string;
  isVerified: boolean;
  specialties: string[];
  badges: string[];
  bedCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const HospitalSchema = new Schema<IHospital>(
  {
    hospitalId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, default: 'Bangalore' },
    state: { type: String, default: 'Karnataka' },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    authorizedPersonnel: [
      {
        personnelId: String,
        name: String,
        designation: String,
      },
    ],
    registeredPhone: { type: String, required: true },
    phone: { type: String, default: '+91 80 2699 5000' },
    rating: { type: Number, default: 4.6 },
    reviews: { type: Number, default: 1250 },
    status: { type: String, default: 'Open Now' },
    statusDetails: { type: String, default: '24x7 Emergency Services' },
    isVerified: { type: Boolean, default: true },
    specialties: [{ type: String }],
    badges: [{ type: String }],
    bedCount: { type: Number, default: 0 },
  },
  {
    collection: 'hospitals',
    strict: false,
    timestamps: true,
  }
);

export const Hospital: Model<IHospital> =
  mongoose.models.Hospital || mongoose.model<IHospital>('Hospital', HospitalSchema);
