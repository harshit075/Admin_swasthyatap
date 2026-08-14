import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { Citizen } from '@/lib/db/models/Citizen';
import { NfcCard } from '@/lib/db/models/NfcCard';
import { Order } from '@/lib/db/models/Order';
import { HealthReport } from '@/lib/db/models/HealthReport';
import { BloodRequest } from '@/lib/db/models/BloodRequest';

export const GET = withAdmin(async () => {
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalCitizens,
    newCitizens7d,
    activeNfcCards,
    pendingOrders,
    healthReports7d,
    activeBloodRequests,
    completenessAgg,
  ] = await Promise.all([
    Citizen.countDocuments(),
    Citizen.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    NfcCard.countDocuments({ status: 'active' }),
    Order.countDocuments({ status: { $ne: 'delivered' } }),
    HealthReport.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    BloodRequest.countDocuments({ status: 'active' }),
    Citizen.aggregate([
      { $group: { _id: null, avgCompleteness: { $avg: '$profileCompleteness' } } },
    ]),
  ]);

  const avgCompleteness =
    completenessAgg.length > 0 ? Math.round(completenessAgg[0].avgCompleteness || 0) : 0;

  return NextResponse.json({
    success: true,
    overview: {
      totalCitizens,
      newCitizens7d,
      activeNfcCards,
      pendingOrders,
      healthReports7d,
      activeBloodRequests,
      avgCompleteness,
    },
  });
});
