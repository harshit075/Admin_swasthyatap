import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Admin } from '@/lib/db/models/Admin';
import { AdminOtpSession } from '@/lib/db/models/AdminOtpSession';
import { signAdminJwt } from '@/lib/auth/jwt';
import { setAdminSessionCookie } from '@/lib/auth/session';
import { writeAuditLog } from '@/lib/audit';
import twilio from 'twilio';

const formatE164 = (phone: string): string => {
  if (!phone) return '';
  const cleaned = String(phone).trim();
  const digits = cleaned.replace(/\D/g, '');
  if (cleaned.startsWith('+')) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return `+91${digits.slice(-10)}`;
};

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { phone, otp } = body;

    if (!phone || !otp) {
      return NextResponse.json(
        { success: false, message: 'Phone number and OTP are required.' },
        { status: 400 }
      );
    }

    const formattedPhone = formatE164(phone);
    const clean10Digit = formattedPhone.replace(/\D/g, '').slice(-10);

    const admin = await Admin.findOne({
      $or: [{ phone: clean10Digit }, { phone: formattedPhone }],
      isActive: true,
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Invalid or inactive admin account.' },
        { status: 401 }
      );
    }

    if (admin.lockedUntil && admin.lockedUntil > new Date()) {
      return NextResponse.json(
        { success: false, message: 'Account is locked. Please try again later.' },
        { status: 429 }
      );
    }

    let isValid = false;
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

    const twilioClient = accountSid && authToken ? twilio(accountSid, authToken) : null;

    if (twilioClient && verifyServiceSid) {
      try {
        const check = await twilioClient.verify.v2
          .services(verifyServiceSid)
          .verificationChecks.create({ to: formattedPhone, code: otp });

        if (check.status === 'approved') {
          isValid = true;
        }
      } catch (err) {
        console.warn('⚠️ Twilio Verify check failed, checking local session:', err);
      }
    }

    if (!isValid) {
      const session = await AdminOtpSession.findOne({
        phone: clean10Digit,
        used: false,
        expiresAt: { $gt: new Date() },
      }).sort({ createdAt: -1 });

      if (session && session.otp === String(otp).trim()) {
        isValid = true;
        session.used = true;
        await session.save();
      }
    }

    if (!isValid) {
      admin.failedOtpAttempts = (admin.failedOtpAttempts || 0) + 1;
      if (admin.failedOtpAttempts >= 5) {
        admin.lockedUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 mins lock
      }
      await admin.save();

      return NextResponse.json(
        { success: false, message: 'Invalid or expired OTP code.' },
        { status: 401 }
      );
    }

    // Success path
    admin.failedOtpAttempts = 0;
    admin.lockedUntil = undefined;
    admin.lastLoginAt = new Date();
    await admin.save();

    const token = await signAdminJwt({
      adminId: admin.adminId,
      role: admin.role,
      name: admin.name,
    });

    await setAdminSessionCookie(token);

    const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '';
    await writeAuditLog({
      adminId: admin.adminId,
      adminName: admin.name,
      action: 'login',
      entity: 'admin',
      entityId: admin.adminId,
      ip,
    });

    return NextResponse.json({
      success: true,
      message: 'Login successful.',
      admin: {
        adminId: admin.adminId,
        name: admin.name,
        phone: admin.phone,
        role: admin.role,
      },
    });
  } catch (err: unknown) {
    console.error('verify-otp error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to verify OTP.' },
      { status: 500 }
    );
  }
}
