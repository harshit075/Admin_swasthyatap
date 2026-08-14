import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { AdminAuditLog } from '@/lib/db/models/AdminAuditLog';

export const GET = withAdmin(
  async (req) => {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '15', 10);
    const search = searchParams.get('search') || '';
    const entity = searchParams.get('entity') || '';
    const action = searchParams.get('action') || '';
    const adminId = searchParams.get('adminId') || '';

    const query: Record<string, unknown> = {};

    if (search) {
      query.$or = [
        { adminName: { $regex: search, $options: 'i' } },
        { entityId: { $regex: search, $options: 'i' } },
        { diffKeys: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    if (entity) query.entity = entity;
    if (action) query.action = action;
    if (adminId) query.adminId = adminId;

    const skip = (page - 1) * limit;

    const [logs, total] = await Promise.all([
      AdminAuditLog.find(query).sort({ at: -1 }).skip(skip).limit(limit).lean(),
      AdminAuditLog.countDocuments(query),
    ]);

    return NextResponse.json({
      success: true,
      logs,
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
