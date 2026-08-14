import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Citizen } from '@/lib/db/models/Citizen';
import { Order } from '@/lib/db/models/Order';
import { HealthReport } from '@/lib/db/models/HealthReport';

export const GET = withAdmin(async () => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [citizenSignups, ordersByStatus, bloodGroupDist, topDiseases] = await Promise.all([
    // Citizen signups last 30 days grouped by date YYYY-MM-DD
    Citizen.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),

    // Orders grouped by status
    Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    // Blood group distribution
    Citizen.aggregate([
      { $group: { _id: '$bloodGroup', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),

    // Top 10 reported diseases
    HealthReport.aggregate([
      { $group: { _id: '$disease', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
  ]);

  return NextResponse.json({
    success: true,
    timeseries: {
      signups: citizenSignups.map((item) => ({ date: item._id, count: item.count })),
      ordersStatus: ordersByStatus.map((item) => ({ status: item._id, count: item.count })),
      bloodGroups: bloodGroupDist.map((item) => ({ bloodGroup: item._id || 'Unknown', count: item.count })),
      topDiseases: topDiseases.map((item) => ({ disease: item._id, count: item.count })),
    },
  });
});
