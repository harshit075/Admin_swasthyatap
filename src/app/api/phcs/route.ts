import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Phc } from '@/lib/db/models/Phc';
import crypto from 'crypto';

export const GET = withAdmin(async (req) => {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const search = searchParams.get('search') || '';

  const query: Record<string, unknown> = {};
  if (search) {
    query.$or = [
      { phcId: { $regex: search, $options: 'i' } },
      { name: { $regex: search, $options: 'i' } },
      { city: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const [phcs, total] = await Promise.all([
    Phc.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Phc.countDocuments(query),
  ]);

  return NextResponse.json({
    success: true,
    phcs,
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
    const phcId = (data.phcId as string) || `phc_${crypto.randomBytes(3).toString('hex')}`;

    const phc = await Phc.create({
      ...data,
      phcId,
    });

    return {
      data: {
        success: true,
        message: 'Primary Health Centre registered.',
        phc,
      },
      status: 201,
      auditAfter: phc.toObject(),
      auditEntityId: phc.phcId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'create',
      entity: 'phc',
    },
  }
);
