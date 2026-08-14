import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { HealthReport } from '@/lib/db/models/HealthReport';

export const GET = withAdmin(async (req) => {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const disease = searchParams.get('disease') || '';
  const severity = searchParams.get('severity') || '';
  const status = searchParams.get('status') || '';

  const query: Record<string, unknown> = {};
  if (disease) query.disease = { $regex: disease, $options: 'i' };
  if (severity) query.severityLevel = severity;
  if (status) query.status = status;

  const skip = (page - 1) * limit;

  const [reports, total] = await Promise.all([
    HealthReport.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    HealthReport.countDocuments(query),
  ]);

  // Server-side Anonymity Protection: strip citizenId if submitAnonymously is true
  const sanitizedReports = reports.map((doc) => {
    if (doc.submitAnonymously) {
      const copy = { ...doc };
      delete (copy as Record<string, unknown>).citizenId;
      return copy;
    }
    return doc;
  });

  return NextResponse.json({
    success: true,
    healthReports: sanitizedReports,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  });
});
