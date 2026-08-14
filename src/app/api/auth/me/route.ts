import { NextResponse } from 'next/server';
import { withAdmin } from '@/lib/api/handler';

export const GET = withAdmin(async (_req, session) => {
  return NextResponse.json({
    success: true,
    admin: {
      adminId: session.adminId,
      name: session.name,
      role: session.role,
    },
  });
});
