import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IEmergencyContact {
  name: string;
  relation: string;
  phone: string;
}

export interface IOrganPledge {
  pledgeId?: string;
  pledgedOrgans?: string[];
  signedDate?: string;
  signatureHash?: string;
  nottoVerified?: boolean;
}

export interface ICitizenReport {
  name?: string;
  url?: string;
  uploadedAt?: Date;
  title_key?: string;
  issuer_key?: string;
  date?: string;
  status_key?: string;
  doctor_key?: string;
  department?: string;
  bloodGroup?: string;
  tags?: string[];
  category?: string;
  uploadedBy?: string;
  fileType?: string;
  notes?: string;
  isAbnormal?: boolean;
  isFavorite?: boolean;
  fileSize?: string;
  referenceId?: string;
  version?: string;
}

export interface ICitizenPrescription {
  prescriptionId?: string;
  doctorName?: string;
  qualification?: string;
  hospitalName?: string;
  date?: string;
  diagnosis?: string;
  doctorNotes?: string;
  pdfUrl?: string;
  status?: string;
  doctorPhoto?: string;
  validUntil?: string;
  testsRecommended?: string[];
  isFavorite?: boolean;
  rxList?: Array<{
    medicineName?: string;
    dosage?: string;
    frequency?: string;
    duration?: string;
    instructions?: string;
    morning?: boolean;
    afternoon?: boolean;
    night?: boolean;
    beforeFood?: boolean;
    afterFood?: boolean;
    quantity?: string;
    purpose?: string;
    sideEffects?: string;
    storage?: string;
    alternatives?: string;
    isTakenToday?: boolean;
  }>;
}

export interface ICitizen extends Document {
  profileId: string;
  phoneNumber?: string;
  email?: string;
  fullName: string;
  bloodGroup: string;
  age?: number;
  address: string;
  allergies: string;
  medications: string;
  chronicConditions: string;
  specialInstructions: string;
  isDnr: boolean;
  emergencyContacts: IEmergencyContact[];
  organPledge?: IOrganPledge;
  insuranceCompany: string;
  insurancePolicyNumber: string;
  medicalReports: ICitizenReport[];
  receipts: Array<{
    title_key?: string;
    issuer_key?: string;
    date?: string;
    amount?: string;
    status_key?: string;
  }>;
  prescriptions: ICitizenPrescription[];
  isBloodDonor: boolean;
  donorRadiusKm: number;
  homeLat: number;
  homeLng: number;
  lifeCredits: number;
  selectedLanguage: string;
  profileCompleteness: number;
  createdAt: Date;
  updatedAt: Date;
}

const EmergencyContactSchema = new Schema<IEmergencyContact>({
  name: { type: String, required: true },
  relation: { type: String, required: true },
  phone: { type: String, required: true },
});

const OrganPledgeSchema = new Schema<IOrganPledge>({
  pledgeId: String,
  pledgedOrgans: [String],
  signedDate: String,
  signatureHash: String,
  nottoVerified: { type: Boolean, default: false },
});

const CitizenSchema = new Schema<ICitizen>(
  {
    profileId: { type: String, required: true, unique: true, index: true },
    phoneNumber: { type: String, unique: true, sparse: true, index: true },
    email: { type: String, unique: true, sparse: true, index: true },
    fullName: { type: String, required: true },
    bloodGroup: { type: String, default: 'Unknown' },
    age: { type: Number, default: null },
    address: { type: String, default: '' },
    allergies: { type: String, default: 'None' },
    medications: { type: String, default: 'None' },
    chronicConditions: { type: String, default: 'None' },
    specialInstructions: { type: String, default: 'None' },
    isDnr: { type: Boolean, default: false },
    emergencyContacts: [EmergencyContactSchema],
    organPledge: OrganPledgeSchema,
    insuranceCompany: { type: String, default: '' },
    insurancePolicyNumber: { type: String, default: '' },
    medicalReports: [Schema.Types.Mixed],
    receipts: [Schema.Types.Mixed],
    prescriptions: [Schema.Types.Mixed],
    isBloodDonor: { type: Boolean, default: false },
    donorRadiusKm: { type: Number, default: 5.0 },
    homeLat: { type: Number, default: 12.9716 },
    homeLng: { type: Number, default: 77.5946 },
    lifeCredits: { type: Number, default: 0 },
    selectedLanguage: { type: String, default: 'English' },
    profileCompleteness: { type: Number, default: 0 },
  },
  {
    collection: 'citizens',
    strict: false,
    timestamps: true,
  }
);

export function calculateProfileCompleteness(citizen: Partial<ICitizen>): number {
  let score = 0;
  if (citizen.fullName) score += 15;
  if (citizen.bloodGroup && citizen.bloodGroup !== 'Unknown') score += 15;
  if (citizen.age) score += 10;
  if (citizen.address) score += 10;
  if (citizen.allergies && citizen.allergies !== 'None') score += 10;
  if (citizen.medications && citizen.medications !== 'None') score += 10;
  if (citizen.emergencyContacts && citizen.emergencyContacts.length > 0) score += 15;
  if (citizen.organPledge) score += 10;
  if (citizen.insuranceCompany) score += 5;
  return score;
}

export const Citizen: Model<ICitizen> =
  mongoose.models.Citizen || mongoose.model<ICitizen>('Citizen', CitizenSchema);
