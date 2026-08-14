import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Order } from '@/lib/db/models/Order';
import crypto from 'crypto';

export const GET = withAdmin(async (req) => {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';
  const cardType = searchParams.get('cardType') || '';
  const city = searchParams.get('city') || '';

  const query: Record<string, unknown> = {};

  if (search) {
    query.$or = [
      { orderId: { $regex: search, $options: 'i' } },
      { citizenName: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
      { citizenId: { $regex: search, $options: 'i' } },
    ];
  }
  if (status) query.status = status;
  if (cardType) query.cardType = cardType;
  if (city) query.city = { $regex: city, $options: 'i' };

  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(query),
  ]);

  return NextResponse.json({
    success: true,
    orders,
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
    const orderId = (data.orderId as string) || `ord_${crypto.randomBytes(4).toString('hex')}`;

    const order = await Order.create({
      ...data,
      orderId,
      status: 'ordered',
      statusStep: 0,
    });

    return {
      data: {
        success: true,
        message: 'Order created successfully.',
        order,
      },
      status: 201,
      auditAfter: order.toObject(),
      auditEntityId: order.orderId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'create',
      entity: 'order',
    },
  }
);
