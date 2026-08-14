import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Hospital } from '@/lib/db/models/Hospital';
import crypto from 'crypto';

export const GET = withAdmin(async (req) => {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const search = searchParams.get('search') || '';

  const query: Record<string, unknown> = {};
  if (search) {
    query.$or = [
      { hospitalId: { $regex: search, $options: 'i' } },
      { name: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
      { registeredPhone: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [hospitals, total] = await Promise.all([
    Hospital.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Hospital.countDocuments(query),
  ]);

  return NextResponse.json({
    success: true,
    hospitals,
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
    const hospitalId =
      (data.hospitalId as string) || `hosp_${crypto.randomBytes(3).toString('hex')}`;

    const hospital = await Hospital.create({
      ...data,
      hospitalId,
    });

    return {
      data: {
        success: true,
        message: 'Hospital registered successfully.',
        hospital,
      },
      status: 201,
      auditAfter: hospital.toObject(),
      auditEntityId: hospital.hospitalId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'create',
      entity: 'hospital',
    },
  }
);
