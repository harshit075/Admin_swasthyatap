import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Citizen, calculateProfileCompleteness } from '@/lib/db/models/Citizen';
import { sanitizeCitizenForRole } from '@/lib/auth/rbac';
import crypto from 'crypto';

export const GET = withAdmin(async (req, session) => {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const search = searchParams.get('search') || '';
  const bloodGroup = searchParams.get('bloodGroup') || '';
  const isDonor = searchParams.get('isDonor');
  const isDnr = searchParams.get('isDnr');

  const query: Record<string, unknown> = {};

  if (search) {
    query.$or = [
      { profileId: { $regex: search, $options: 'i' } },
      { fullName: { $regex: search, $options: 'i' } },
      { phoneNumber: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  if (bloodGroup) {
    query.bloodGroup = bloodGroup;
  }
  if (isDonor === 'true') {
    query.isBloodDonor = true;
  }
  if (isDnr === 'true') {
    query.isDnr = true;
  }

  const skip = (page - 1) * limit;

  const [citizens, total] = await Promise.all([
    Citizen.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Citizen.countDocuments(query),
  ]);

  const sanitized = citizens.map((doc) =>
    sanitizeCitizenForRole(doc as unknown as Record<string, any>, session.role)
  );

  return NextResponse.json({
    success: true,
    citizens: sanitized,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});

export const POST = withAdmin(
  async (req, _session, _context, body) => {
    const data = body as Record<string, unknown>;

    const profileId =
      (data.profileId as string) || `x${crypto.randomBytes(3).toString('hex')}`;

    const newCitizen = new Citizen({
      ...data,
      profileId,
    });

    newCitizen.profileCompleteness = calculateProfileCompleteness(newCitizen);
    await newCitizen.save();

    return {
      data: {
        success: true,
        message: 'Citizen created successfully.',
        citizen: newCitizen,
      },
      status: 201,
      auditBefore: undefined,
      auditAfter: newCitizen.toObject(),
      auditEntityId: newCitizen.profileId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'create',
      entity: 'citizen',
    },
  }
);
