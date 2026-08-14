import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Order } from '@/lib/db/models/Order';

const STATUS_STEPS: Record<string, number> = {
  ordered: 0,
  programmed: 1,
  shipped: 2,
  delivered: 3,
};

export const GET = withAdmin(async (_req, _session, context) => {
  const params = await context?.params;
  const orderId = params?.orderId as string;

  const order = await Order.findOne({ orderId }).lean();
  if (!order) {
    return NextResponse.json(
      { success: false, message: 'Order not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, order });
});

export const PATCH = withAdmin(
  async (req, _session, context) => {
    const params = await context?.params;
    const orderId = params?.orderId as string;
    const body = await req.json();

    const order = await Order.findOne({ orderId });
    if (!order) {
      return NextResponse.json(
        { success: false, message: 'Order not found.' },
        { status: 404 }
      );
    }

    const beforeObj = order.toObject();

    if (body.status && body.status in STATUS_STEPS) {
      order.status = body.status;
      order.statusStep = STATUS_STEPS[body.status];
      if (body.status === 'delivered' && !order.deliveredAt) {
        order.deliveredAt = new Date();
      }
    }

    if (body.deliveryAddress) order.deliveryAddress = body.deliveryAddress;
    if (body.estimatedDelivery) order.estimatedDelivery = new Date(body.estimatedDelivery);

    await order.save();

    return {
      data: {
        success: true,
        message: `Order status advanced to ${order.status}.`,
        order,
      },
      auditBefore: beforeObj,
      auditAfter: order.toObject(),
      auditEntityId: orderId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'update',
      entity: 'order',
    },
  }
);
