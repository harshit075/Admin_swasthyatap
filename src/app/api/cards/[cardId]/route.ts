import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';
import { NfcCard } from '@/lib/db/models/NfcCard';

export const PATCH = withAdmin(
  async (req, _session, context) => {
    const params = await context?.params;
    const cardId = params?.cardId as string;
    const body = await req.json();

    const card = await NfcCard.findOne({
      $or: [{ publicCardId: cardId }, { _id: cardId }],
    });

    if (!card) {
      return NextResponse.json(
        { success: false, message: 'NFC card not found.' },
        { status: 404 }
      );
    }

    const beforeObj = card.toObject();

    if (body.status && ['active', 'inactive', 'revoked', 'expired'].includes(body.status)) {
      card.status = body.status;
    }

    await card.save();

    return {
      data: {
        success: true,
        message: `NFC card status changed to ${card.status}.`,
        card,
      },
      auditBefore: beforeObj,
      auditAfter: card.toObject(),
      auditEntityId: card.publicCardId,
    };
  },
  {
    roles: ['superadmin', 'operator'],
    audit: {
      action: 'revoke',
      entity: 'nfcCard',
    },
  }
);
