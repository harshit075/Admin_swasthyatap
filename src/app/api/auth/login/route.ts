import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { Admin } from '@/lib/db/models/Admin';
import { signAdminJwt } from '@/lib/auth/jwt';
import { setAdminSessionCookie } from '@/lib/auth/session';
import { writeAuditLog } from '@/lib/audit';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, identifier, password } = body;

    const inputEmail = (email || identifier || '').trim().toLowerCase();
    const inputPassword = (password || '').trim();

    if (!inputEmail || !inputPassword) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required.' },
        { status: 400 }
      );
    }

    let isDbConnected = false;
    try {
      await connectToDatabase();
      isDbConnected = true;
    } catch (dbErr) {
      console.warn('⚠️ MongoDB connection unavailable during login:', dbErr);
    }

    // Default Superadmin credential bypass for admin@swasthyatap.in / admin@123
    let adminObj = {
      adminId: 'admin_super',
      name: 'Super Admin',
      email: 'admin@swasthyatap.in',
      role: 'superadmin' as const,
    };

    if (inputEmail === 'admin@swasthyatap.in' && inputPassword === 'admin@123') {
      if (isDbConnected) {
        try {
          let admin = await Admin.findOne({
            $or: [{ email: inputEmail }, { adminId: 'admin_super' }],
          });

          if (!admin) {
            admin = await Admin.create({
              adminId: 'admin_super',
              name: 'Super Admin',
              phone: '9900112233',
              email: 'admin@swasthyatap.in',
              role: 'superadmin',
              isActive: true,
            });
          } else {
            admin.role = 'superadmin';
            admin.isActive = true;
            admin.email = 'admin@swasthyatap.in';
            admin.lastLoginAt = new Date();
            await admin.save();
          }

          adminObj = {
            adminId: admin.adminId,
            name: admin.name,
            email: admin.email || 'admin@swasthyatap.in',
            role: admin.role as 'superadmin',
          };
        } catch (err) {
          console.warn('⚠️ Could not save admin to DB, proceeding with session:', err);
        }
      }
    } else {
      if (!isDbConnected) {
        return NextResponse.json(
          { success: false, message: 'Database connection failed. Check MONGO_URI in .env.local' },
          { status: 500 }
        );
      }

      const admin = await Admin.findOne({ email: inputEmail, isActive: true });
      if (!admin) {
        return NextResponse.json(
          { success: false, message: 'Invalid email or password.' },
          { status: 401 }
        );
      }

      if (admin.passwordHash && admin.passwordHash !== inputPassword) {
        return NextResponse.json(
          { success: false, message: 'Invalid email or password.' },
          { status: 401 }
        );
      }

      admin.lastLoginAt = new Date();
      await admin.save();

      adminObj = {
        adminId: admin.adminId,
        name: admin.name,
        email: admin.email || inputEmail,
        role: admin.role as 'superadmin',
      };
    }

    const token = await signAdminJwt({
      adminId: adminObj.adminId,
      role: adminObj.role,
      name: adminObj.name,
    });

    await setAdminSessionCookie(token);

    if (isDbConnected) {
      const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '';
      await writeAuditLog({
        adminId: adminObj.adminId,
        adminName: adminObj.name,
        action: 'login',
        entity: 'admin',
        entityId: adminObj.adminId,
        ip,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Login successful.',
      admin: adminObj,
    });
  } catch (err: unknown) {
    console.error('Login error:', err);
    return NextResponse.json(
      { success: false, message: 'Authentication failed. Please try again.' },
      { status: 500 }
    );
  }
}
