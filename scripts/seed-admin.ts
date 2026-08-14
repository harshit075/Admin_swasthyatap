import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { connectToDatabase } from '../src/lib/db/mongoose';
import { Admin, AdminRole } from '../src/lib/db/models/Admin';
import crypto from 'crypto';

const formatE164 = (phone: string): string => {
  if (!phone) return '';
  const cleaned = String(phone).trim();
  const digits = cleaned.replace(/\D/g, '');
  if (cleaned.startsWith('+')) return `+${digits}`;
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return `+91${digits.slice(-10)}`;
};

async function seedAdmin() {
  const args = process.argv.slice(2);
  let phone = '9900112233';
  let name = 'Aditya';
  let role: AdminRole = 'superadmin';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--phone' && args[i + 1]) phone = args[i + 1];
    if (args[i] === '--name' && args[i + 1]) name = args[i + 1];
    if (args[i] === '--role' && args[i + 1]) role = args[i + 1] as AdminRole;
  }

  console.log(`🌱 Seeding Admin: ${name} (${phone}) as role: ${role}`);
  await connectToDatabase();

  const formattedPhone = formatE164(phone);
  const clean10Digit = formattedPhone.replace(/\D/g, '').slice(-10);

  const existing = await Admin.findOne({
    $or: [{ phone: clean10Digit }, { phone: formattedPhone }],
  });

  if (existing) {
    existing.name = name;
    existing.role = role;
    existing.isActive = true;
    await existing.save();
    console.log(`✅ Admin updated successfully: ${existing.adminId}`);
  } else {
    const adminId = `admin_${crypto.randomBytes(4).toString('hex')}`;
    const newAdmin = await Admin.create({
      adminId,
      name,
      phone: clean10Digit,
      email: `${name.toLowerCase()}@swasthyatap.in`,
      role,
      isActive: true,
    });
    console.log(`✅ Admin created successfully: ${newAdmin.adminId}`);
  }

  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('❌ Seed admin failed:', err);
  process.exit(1);
});
