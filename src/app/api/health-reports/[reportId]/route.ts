import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { HealthReport } from '@/lib/db/models/HealthReport';

export const PATCH = withAdmin(
  async (req, _session, context) => {
    const params = await context?.params;
    const reportId = params?.reportId as string;
    const body = await req.json();

    const report = await HealthReport.findById(reportId);
    if (!report) {
      return NextResponse.json(
        { success: false, message: 'Health report not found.' },
        { status: 404 }
      );
    }

    const beforeObj = report.toObject();

    if (body.status && ['submitted', 'reviewed', 'resolved'].includes(body.status)) {
      report.status = body.status;
    }
    if (body.additionalNotes !== undefined) {
      report.additionalNotes = body.additionalNotes;
    }

    await report.save();

    return {
      data: {
        success: true,
        message: `Health report status updated to ${report.status}.`,
        report,
      },
      auditBefore: beforeObj,
      auditAfter: report.toObject(),
      auditEntityId: reportId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'update',
      entity: 'healthReport',
    },
  }
);
