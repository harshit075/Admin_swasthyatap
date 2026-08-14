import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IDonorResponse {
  donorId?: string;
  donorName?: string;
  phone?: string;
  status: 'pending' | 'accepted' | 'declined';
  etaMinutes?: number;
  lat?: number;
  lng?: number;
  respondedAt?: Date;
}

export interface IBloodRequest extends Document {
  requestId: string;
  requesterHospitalId?: string;
  hospitalName: string;
  hospitalAddress?: string;
  bloodGroup: string;
  unitsNeeded: number;
  urgencyLevel?: string;
  locationLat?: number;
  locationLng?: number;
  contactPhone?: string;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  status: 'active' | 'fulfilled' | 'cancelled';
  notifiedDonorsCount?: number;
  matchedDonors?: any[];
  responses: IDonorResponse[];
  declaredBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const DonorResponseSchema = new Schema<IDonorResponse>({
  donorId: String,
  donorName: String,
  phone: String,
  status: {
    type: String,
    enum: ['pending', 'accepted', 'declined'],
    default: 'pending',
  },
  etaMinutes: { type: Number, default: 0 },
  lat: Number,
  lng: Number,
  respondedAt: Date,
});

const BloodRequestSchema = new Schema<IBloodRequest>(
  {
    requestId: { type: String, required: true, unique: true, index: true },
    requesterHospitalId: String,
    hospitalName: { type: String, required: true },
    hospitalAddress: { type: String, default: '' },
    bloodGroup: { type: String, required: true },
    unitsNeeded: { type: Number, required: true },
    urgencyLevel: { type: String, default: 'high' },
    locationLat: Number,
    locationLng: Number,
    contactPhone: String,
    lat: { type: Number },
    lng: { type: Number },
    radiusKm: { type: Number, default: 10 },
    status: {
      type: String,
      enum: ['active', 'fulfilled', 'cancelled'],
      default: 'active',
    },
    notifiedDonorsCount: { type: Number, default: 0 },
    matchedDonors: [Schema.Types.Mixed],
    responses: [DonorResponseSchema],
    declaredBy: String,
  },
  {
    collection: 'bloodrequests',
    strict: false,
    timestamps: true,
  }
);

export const BloodRequest: Model<IBloodRequest> =
  mongoose.models.BloodRequest || mongoose.model<IBloodRequest>('BloodRequest', BloodRequestSchema);
