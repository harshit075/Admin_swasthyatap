import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Admin } from '@/lib/db/models/Admin';

export const PATCH = withAdmin(
  async (req, session, context) => {
    const params = await context?.params;
    const adminId = params?.adminId as string;
    const body = await req.json();

    const targetAdmin = await Admin.findOne({ adminId });
    if (!targetAdmin) {
      return NextResponse.json(
        { success: false, message: 'Admin user not found.' },
        { status: 404 }
      );
    }

    // Self-demotion protection
    if (session.adminId === adminId && body.role && body.role !== 'superadmin') {
      return NextResponse.json(
        { success: false, message: 'Self-demotion from superadmin is not permitted.' },
        { status: 400 }
      );
    }

    const beforeObj = targetAdmin.toObject();

    if (body.name) targetAdmin.name = body.name;
    if (body.email !== undefined) targetAdmin.email = body.email;
    if (body.role && ['superadmin', 'operator', 'viewer'].includes(body.role)) {
      targetAdmin.role = body.role;
    }
    if (body.isActive !== undefined) {
      targetAdmin.isActive = Boolean(body.isActive);
    }

    await targetAdmin.save();

    return {
      data: {
        success: true,
        message: 'Admin account updated.',
        admin: targetAdmin,
      },
      auditBefore: beforeObj,
      auditAfter: targetAdmin.toObject(),
      auditEntityId: adminId,
    };
  },
  {
    roles: ['superadmin'],
    audit: {
      action: 'update',
      entity: 'admin',
    },
  }
);

export const DELETE = withAdmin(
  async (_req, session, context) => {
    const params = await context?.params;
    const adminId = params?.adminId as string;

    if (session.adminId === adminId) {
      return NextResponse.json(
        { success: false, message: 'You cannot delete your own admin account.' },
        { status: 400 }
      );
    }

    const superadminCount = await Admin.countDocuments({ role: 'superadmin', isActive: true });
    const targetAdmin = await Admin.findOne({ adminId });

    if (!targetAdmin) {
      return NextResponse.json(
        { success: false, message: 'Admin user not found.' },
        { status: 404 }
      );
    }

    if (targetAdmin.role === 'superadmin' && superadminCount <= 1) {
      return NextResponse.json(
        { success: false, message: 'Cannot delete the system superadmin account.' },
        { status: 400 }
      );
    }

    const beforeObj = targetAdmin.toObject();
    await Admin.deleteOne({ adminId });

    return {
      data: {
        success: true,
        message: 'Admin account deleted.',
      },
      auditBefore: beforeObj,
      auditEntityId: adminId,
    };
  },
  {
    roles: ['superadmin'],
    audit: {
      action: 'delete',
      entity: 'admin',
    },
  }
);
