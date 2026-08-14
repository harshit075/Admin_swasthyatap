import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Hospital } from '@/lib/db/models/Hospital';

export const GET = withAdmin(async (_req, _session, context) => {
  const params = await context?.params;
  const hospitalId = params?.hospitalId as string;

  const hospital = await Hospital.findOne({ hospitalId }).lean();
  if (!hospital) {
    return NextResponse.json(
      { success: false, message: 'Hospital not found.' },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, hospital });
});

export const PATCH = withAdmin(
  async (req, _session, context) => {
    const params = await context?.params;
    const hospitalId = params?.hospitalId as string;
    const body = await req.json();

    const hospital = await Hospital.findOne({ hospitalId });
    if (!hospital) {
      return NextResponse.json(
        { success: false, message: 'Hospital not found.' },
        { status: 404 }
      );
    }

    const beforeObj = hospital.toObject();
    Object.assign(hospital, body);
    await hospital.save();

    return {
      data: {
        success: true,
        message: 'Hospital details updated.',
        hospital,
      },
      auditBefore: beforeObj,
      auditAfter: hospital.toObject(),
      auditEntityId: hospitalId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'update',
      entity: 'hospital',
    },
  }
);

export const DELETE = withAdmin(
  async (_req, _session, context) => {
    const params = await context?.params;
    const hospitalId = params?.hospitalId as string;

    const hospital = await Hospital.findOne({ hospitalId });
    if (!hospital) {
      return NextResponse.json(
        { success: false, message: 'Hospital not found.' },
        { status: 404 }
      );
    }

    const beforeObj = hospital.toObject();
    await Hospital.deleteOne({ hospitalId });

    return {
      data: {
        success: true,
        message: 'Hospital removed successfully.',
      },
      auditBefore: beforeObj,
      auditEntityId: hospitalId,
    };
  },
  {
    roles: ['superadmin'],
    audit: {
      action: 'delete',
      entity: 'hospital',
    },
  }
);
