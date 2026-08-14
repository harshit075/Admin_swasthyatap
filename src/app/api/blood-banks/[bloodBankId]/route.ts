import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { BloodBank } from '@/lib/db/models/BloodBank';

export const GET = withAdmin(async (_req, _session, context) => {
  const params = await context?.params;
  const bloodBankId = params?.bloodBankId as string;

  const bloodBank = await BloodBank.findOne({ bloodBankId }).lean();
  if (!bloodBank) {
    return NextResponse.json(
      { success: false, message: 'Blood Bank not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, bloodBank });
});

export const PATCH = withAdmin(
  async (req, _session, context) => {
    const params = await context?.params;
    const bloodBankId = params?.bloodBankId as string;
    const body = await req.json();

    const bloodBank = await BloodBank.findOne({ bloodBankId });
    if (!bloodBank) {
      return NextResponse.json(
        { success: false, message: 'Blood Bank not found.' },
        { status: 404 }
      );
    }

    const beforeObj = bloodBank.toObject();
    Object.assign(bloodBank, body);
    await bloodBank.save();

    return {
      data: {
        success: true,
        message: 'Blood Bank details updated.',
        bloodBank,
      },
      auditBefore: beforeObj,
      auditAfter: bloodBank.toObject(),
      auditEntityId: bloodBankId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'update',
      entity: 'bloodBank',
    },
  }
);

export const DELETE = withAdmin(
  async (_req, _session, context) => {
    const params = await context?.params;
    const bloodBankId = params?.bloodBankId as string;

    const bloodBank = await BloodBank.findOne({ bloodBankId });
    if (!bloodBank) {
      return NextResponse.json(
        { success: false, message: 'Blood Bank not found.' },
        { status: 404 }
      );
    }

    const beforeObj = bloodBank.toObject();
    await BloodBank.deleteOne({ bloodBankId });

    return {
      data: {
        success: true,
        message: 'Blood Bank removed successfully.',
      },
      auditBefore: beforeObj,
      auditEntityId: bloodBankId,
    };
  },
  {
    roles: ['superadmin'],
    audit: {
      action: 'delete',
      entity: 'bloodBank',
    },
  }
);
