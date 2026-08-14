import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Phc } from '@/lib/db/models/Phc';

export const GET = withAdmin(async (_req, _session, context) => {
  const params = await context?.params;
  const phcId = params?.phcId as string;

  const phc = await Phc.findOne({ phcId }).lean();
  if (!phc) {
    return NextResponse.json(
      { success: false, message: 'PHC not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, phc });
});

export const PATCH = withAdmin(
  async (req, _session, context) => {
    const params = await context?.params;
    const phcId = params?.phcId as string;
    const body = await req.json();

    const phc = await Phc.findOne({ phcId });
    if (!phc) {
      return NextResponse.json(
        { success: false, message: 'PHC not found.' },
        { status: 404 }
      );
    }

    const beforeObj = phc.toObject();
    Object.assign(phc, body);
    await phc.save();

    return {
      data: {
        success: true,
        message: 'PHC details updated.',
        phc,
      },
      auditBefore: beforeObj,
      auditAfter: phc.toObject(),
      auditEntityId: phcId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'update',
      entity: 'phc',
    },
  }
);

export const DELETE = withAdmin(
  async (_req, _session, context) => {
    const params = await context?.params;
    const phcId = params?.phcId as string;

    const phc = await Phc.findOne({ phcId });
    if (!phc) {
      return NextResponse.json(
        { success: false, message: 'PHC not found.' },
        { status: 404 }
      );
    }

    const beforeObj = phc.toObject();
    await Phc.deleteOne({ phcId });

    return {
      data: {
        success: true,
        message: 'PHC removed successfully.',
      },
      auditBefore: beforeObj,
      auditEntityId: phcId,
    };
  },
  {
    roles: ['superadmin'],
    audit: {
      action: 'delete',
      entity: 'phc',
    },
  }
);
