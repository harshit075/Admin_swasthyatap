import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { BloodBank } from '@/lib/db/models/BloodBank';
import crypto from 'crypto';

export const GET = withAdmin(async (req) => {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const search = searchParams.get('search') || '';

  const query: Record<string, unknown> = {};
  if (search) {
    query.$or = [
      { bloodBankId: { $regex: search, $options: 'i' } },
      { name: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [bloodBanks, total] = await Promise.all([
    BloodBank.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    BloodBank.countDocuments(query),
  ]);

  return NextResponse.json({
    success: true,
    bloodBanks,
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
    const bloodBankId =
      (data.bloodBankId as string) || `bb_${crypto.randomBytes(3).toString('hex')}`;

    const bloodBank = await BloodBank.create({
      ...data,
      bloodBankId,
    });

    return {
      data: {
        success: true,
        message: 'Blood Bank registered.',
        bloodBank,
      },
      status: 201,
      auditAfter: bloodBank.toObject(),
      auditEntityId: bloodBank.bloodBankId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'create',
      entity: 'bloodBank',
    },
  }
);
