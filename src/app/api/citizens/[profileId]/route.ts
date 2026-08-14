import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Citizen, calculateProfileCompleteness } from '@/lib/db/models/Citizen';
import { NfcCard } from '@/lib/db/models/NfcCard';
import { Order } from '@/lib/db/models/Order';
import { HealthReport } from '@/lib/db/models/HealthReport';
import { sanitizeCitizenForRole } from '@/lib/auth/rbac';

export const GET = withAdmin(async (_req, session, context) => {
  const params = await context?.params;
  const profileId = params?.profileId as string;

  const citizenDoc = await Citizen.findOne({ profileId }).lean();
  if (!citizenDoc) {
    return NextResponse.json(
      { success: false, message: 'Citizen profile not found.' },
      { status: 404 }
    );
  }

  // Fetch associated orders, NFC cards, and filed health reports
  const [orders, cards, healthReports] = await Promise.all([
    Order.find({ citizenId: profileId }).sort({ createdAt: -1 }).lean(),
    NfcCard.find({ patientId: citizenDoc._id }).sort({ createdAt: -1 }).lean(),
    HealthReport.find({ citizenId: profileId }).sort({ createdAt: -1 }).lean(),
  ]);

  const sanitizedCitizen = sanitizeCitizenForRole(
    citizenDoc as unknown as Record<string, any>,
    session.role
  );

  return NextResponse.json({
    success: true,
    citizen: sanitizedCitizen,
    orders,
    cards,
    healthReports,
  });
});

export const PATCH = withAdmin(
  async (req, _session, context) => {
    const params = await context?.params;
    const profileId = params?.profileId as string;
    const body = await req.json();

    const existing = await Citizen.findOne({ profileId });
    if (!existing) {
      return NextResponse.json(
        { success: false, message: 'Citizen profile not found.' },
        { status: 404 }
      );
    }

    const beforeObj = existing.toObject();

    // Allowlisted updatable fields
    const allowedFields = [
      'fullName',
      'bloodGroup',
      'age',
      'address',
      'allergies',
      'medications',
      'chronicConditions',
      'specialInstructions',
      'isDnr',
      'emergencyContacts',
      'organPledge',
      'insuranceCompany',
      'insurancePolicyNumber',
      'isBloodDonor',
      'donorRadiusKm',
      'selectedLanguage',
    ];

    for (const key of allowedFields) {
      if (key in body) {
        (existing as unknown as Record<string, unknown>)[key] = body[key];
      }
    }

    existing.profileCompleteness = calculateProfileCompleteness(existing);
    await existing.save();

    const afterObj = existing.toObject();

    return {
      data: {
        success: true,
        message: 'Citizen profile updated successfully.',
        citizen: existing,
      },
      auditBefore: beforeObj,
      auditAfter: afterObj,
      auditEntityId: profileId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'update',
      entity: 'citizen',
    },
  }
);
