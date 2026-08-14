import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Admin } from '@/lib/db/models/Admin';
import { AdminOtpSession } from '@/lib/db/models/AdminOtpSession';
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

const generateOtp = () => Math.floor(1000 + Math.random() * 9000).toString();

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { phone } = body;

    if (!phone) {
      return NextResponse.json(
        { success: false, message: 'Phone number is required.' },
        { status: 400 }
      );
    }

    const formattedPhone = formatE164(phone);
    const clean10Digit = formattedPhone.replace(/\D/g, '').slice(-10);

    if (clean10Digit.length < 10) {
      return NextResponse.json(
        { success: false, message: 'Please provide a valid 10-digit mobile number.' },
        { status: 400 }
      );
    }

    // Lookup active admin
    const admin = await Admin.findOne({
      $or: [{ phone: clean10Digit }, { phone: formattedPhone }],
      isActive: true,
    });

    // Oracle mitigation: return generic success even if phone not registered as admin
    if (!admin) {
      console.warn(`[Send-OTP] Non-admin phone attempt: ${formattedPhone}`);
      return NextResponse.json({
        success: true,
        message: `OTP sent via SMS to ${formattedPhone}`,
      });
    }

    // Check account lockout
    if (admin.lockedUntil && admin.lockedUntil > new Date()) {
      const remainingMinutes = Math.ceil((admin.lockedUntil.getTime() - Date.now()) / (60 * 1000));
      return NextResponse.json(
        {
          success: false,
          message: `Account locked due to multiple failed OTP attempts. Try again in ${remainingMinutes} minute(s).`,
        },
        { status: 429 }
      );
    }

    let devOtp: string | null = null;
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const verifyServiceSid = process.env.TWILIO_VERIFY_SERVICE_SID;

    const twilioClient = accountSid && authToken ? twilio(accountSid, authToken) : null;

    if (twilioClient && verifyServiceSid) {
      try {
        await twilioClient.verify.v2
          .services(verifyServiceSid)
          .verifications.create({ to: formattedPhone, channel: 'sms' });
        console.log(`📱 [Twilio Verify] Sent Admin SMS OTP to ${formattedPhone}`);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        console.error('❌ Twilio Verify Error:', errorMsg);
        devOtp = generateOtp();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
        await AdminOtpSession.deleteMany({ phone: clean10Digit });
        await AdminOtpSession.create({ phone: clean10Digit, otp: devOtp, expiresAt });
      }
    } else if (twilioClient && process.env.TWILIO_PHONE_NUMBER) {
      const otp = generateOtp();
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
      await AdminOtpSession.deleteMany({ phone: clean10Digit });
      await AdminOtpSession.create({ phone: clean10Digit, otp, expiresAt });

      try {
        await twilioClient.messages.create({
          body: `Your SwasthyaTap Admin OTP is ${otp}. Valid for 5 minutes.`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: formattedPhone,
        });
        console.log(`📱 [Twilio SMS] Sent Admin OTP to ${formattedPhone}`);
      } catch (err: unknown) {
        const errorMsg = err instanceof Error ? err.message : String(err);
        console.error('❌ Twilio Programmable SMS Error:', errorMsg);
        devOtp = otp;
      }
    } else {
      const otp = generateOtp();
      devOtp = otp;
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
      await AdminOtpSession.deleteMany({ phone: clean10Digit });
      await AdminOtpSession.create({ phone: clean10Digit, otp, expiresAt });
      console.log(`📱 [Terminal Dev Mode] Admin SMS OTP for ${formattedPhone}: ${otp}`);
    }

    const showDevOtp =
      devOtp &&
      process.env.NODE_ENV !== 'production' &&
      process.env.SHOW_DEV_OTP === 'true';

    return NextResponse.json({
      success: true,
      message: `OTP sent via SMS to ${formattedPhone}`,
      ...(showDevOtp && { devOtp }),
    });
  } catch (err: unknown) {
    console.error('send-otp error:', err);
    return NextResponse.json(
      { success: false, message: 'Failed to send OTP.' },
      { status: 500 }
    );
  }
}
