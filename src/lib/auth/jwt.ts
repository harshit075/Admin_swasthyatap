import { SignJWT, jwtVerify } from 'jose';

export interface AdminJwtPayload {
  adminId: string;
  role: 'superadmin' | 'operator' | 'viewer';
  name: string;
}

const getSecretKey = () => {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret) {
    throw new Error('ADMIN_JWT_SECRET environment variable is missing.');
  }
  return new TextEncoder().encode(secret);
};

export async function signAdminJwt(payload: AdminJwtPayload): Promise<string> {
  const secretKey = getSecretKey();
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h')
    .sign(secretKey);
}

export async function verifyAdminJwt(token: string): Promise<AdminJwtPayload | null> {
  try {
    const secretKey = getSecretKey();
    const { payload } = await jwtVerify(token, secretKey);
    return payload as unknown as AdminJwtPayload;
  } catch {
    return null;
  }
}
