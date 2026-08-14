export type AdminRole = 'superadmin' | 'operator' | 'viewer';

export function hasRolePermission(
  currentRole: AdminRole,
  allowedRoles: AdminRole[]
): boolean {
  if (!allowedRoles || allowedRoles.length === 0) return true;
  return allowedRoles.includes(currentRole);
}

export function maskPhoneNumber(phone?: string): string {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length < 10) return '******' + cleaned.slice(-4);
  return `+91 ***** ${cleaned.slice(-4)}`;
}

export function maskEmail(email?: string): string {
  if (!email || !email.includes('@')) return '*****@***.com';
  const [local, domain] = email.split('@');
  const maskedLocal = local.length > 2 ? `${local[0]}***${local[local.length - 1]}` : '***';
  return `${maskedLocal}@${domain}`;
}

export function maskAddress(address?: string): string {
  if (!address) return '';
  const parts = address.split(',');
  if (parts.length > 1) {
    return `[Protected Location], ${parts[parts.length - 1].trim()}`;
  }
  return '[Protected Address]';
}

export function sanitizeCitizenForRole<T extends Record<string, any>>(
  citizen: T,
  role: AdminRole
): T {
  if (role !== 'viewer') return citizen;
  const copy: any = { ...citizen };
  if ('phoneNumber' in copy && typeof copy.phoneNumber === 'string') {
    copy.phoneNumber = maskPhoneNumber(copy.phoneNumber);
  }
  if ('email' in copy && typeof copy.email === 'string') {
    copy.email = maskEmail(copy.email);
  }
  if ('address' in copy && typeof copy.address === 'string') {
    copy.address = maskAddress(copy.address);
  }
  return copy as T;
}
