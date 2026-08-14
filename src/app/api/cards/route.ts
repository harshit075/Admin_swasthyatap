import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { NfcCard } from '@/lib/db/models/NfcCard';
import { Citizen } from '@/lib/db/models/Citizen';
import crypto from 'crypto';

export const GET = withAdmin(async (req) => {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '10', 10);
  const search = searchParams.get('search') || '';
  const status = searchParams.get('status') || '';

  const query: Record<string, unknown> = {};
  if (status) query.status = status;

  if (search) {
    const matchingCitizens = await Citizen.find({
      $or: [
        { fullName: { $regex: search, $options: 'i' } },
        { profileId: { $regex: search, $options: 'i' } },
      ],
    }).select('_id');

    const citizenObjectIds = matchingCitizens.map((c) => c._id);

    query.$or = [
      { publicCardId: { $regex: search, $options: 'i' } },
      { patientId: { $in: citizenObjectIds } },
    ];
  }

  const skip = (page - 1) * limit;

  const [cards, total] = await Promise.all([
    NfcCard.find(query)
      .populate('patientId', 'fullName profileId bloodGroup')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    NfcCard.countDocuments(query),
  ]);

  return NextResponse.json({
    success: true,
    cards,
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
    const data = body as { profileId?: string; patientId?: string };
    const { profileId, patientId } = data;

    if (!profileId && !patientId) {
      return NextResponse.json(
        { success: false, message: 'Citizen profileId or patientId is required.' },
        { status: 400 }
      );
    }

    const citizen = profileId
      ? await Citizen.findOne({ profileId })
      : await Citizen.findById(patientId);

    if (!citizen) {
      return NextResponse.json(
        { success: false, message: 'Citizen profile not found.' },
        { status: 404 }
      );
    }

    // Exact token generation matching Citizens backend routes
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    const publicCardId = `card-${citizen.profileId}-${Date.now()}`;

    const nfcCard = await NfcCard.create({
      patientId: citizen._id,
      hashedToken,
      rawToken,
      publicCardId,
      status: 'active',
      issuedAt: new Date(),
    });

    const nfcWriteUrl = `https://www.nfc.swasthyatap.in/card/${rawToken}`;

    return {
      data: {
        success: true,
        message: 'NFC Card issued successfully.',
        card: nfcCard,
        rawToken,
        nfcWriteUrl,
      },
      status: 201,
      auditAfter: {
        ...nfcCard.toObject(),
        rawToken: '[REDACTED]',
      },
      auditEntityId: publicCardId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'create',
      entity: 'nfcCard',
    },
  }
);
