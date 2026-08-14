import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Admin, AdminRole } from '@/lib/db/models/Admin';
import crypto from 'crypto';

const formatE164 = (phone: string): string => {
  if (!phone) return '';
  const cleaned = String(phone).trim();
  const digits = cleaned.replace(/\D/g, '');
  if (cleaned.startsWith('+')) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return `+91${digits.slice(-10)}`;
};

export const GET = withAdmin(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);
    const search = searchParams.get('search') || '';

    const query: Record<string, unknown> = {};
    if (search) {
      query.$or = [
        { adminId: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;

    const [admins, total] = await Promise.all([
      Admin.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Admin.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      admins,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  },
  { roles: ['superadmin'] }
);

export const POST = withAdmin(
  async (req, _session, _context, body) => {
    const data = body as { name: string; phone: string; role?: AdminRole; email?: string };
    const { name, phone, role = 'operator', email = '' } = data;

    if (!name || !phone) {
      return NextResponse.json(
        { success: false, message: 'Name and phone number are required.' },
        { status: 400 }
      );
    }

    const formattedPhone = formatE164(phone);
    const clean10Digit = formattedPhone.replace(/\D/g, '').slice(-10);

    const existing = await Admin.findOne({
      $or: [{ phone: clean10Digit }, { phone: formattedPhone }],
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: 'An admin with this phone number already exists.' },
        { status: 400 }
      );
    }

    const adminId = `admin_${crypto.randomBytes(4).toString('hex')}`;

    const newAdmin = await Admin.create({
      adminId,
      name,
      phone: clean10Digit,
      email,
      role,
      isActive: true,
    });

    return {
      data: {
        success: true,
        message: 'Admin account created successfully.',
        admin: newAdmin,
      },
      status: 201,
      auditAfter: newAdmin.toObject(),
      auditEntityId: newAdmin.adminId,
    };
  },
  {
    roles: ['superadmin'],
    audit: {
      action: 'create',
      entity: 'admin',
    },
  }
);
