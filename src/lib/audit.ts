import { AdminAuditLog, AuditAction, AuditEntity } from '@/lib/db/models/AdminAuditLog';

const REDACT_KEYS = new Set(['rawToken', 'token', 'hashedToken', 'secret', 'password']);

function sanitizeObject<T>(obj: T): T {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    return obj.map(sanitizeObject) as unknown as T;
  }
  const copy: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
    if (REDACT_KEYS.has(key)) {
      copy[key] = '[REDACTED]';
    } else if (value && typeof value === 'object') {
      copy[key] = sanitizeObject(value);
    } else {
      copy[key] = value;
    }
  }
  return copy as T;
}

export function computeDiffKeys(
  before?: any,
  after?: any
): string[] {
  if (!before && !after) return [];
  if (!before && after) return Object.keys(after);
  if (before && !after) return Object.keys(before);

  const keys = new Set([...Object.keys(before || {}), ...Object.keys(after || {})]);
  const diffs: string[] = [];

  for (const k of keys) {
    const valB = JSON.stringify(before?.[k]);
    const valA = JSON.stringify(after?.[k]);
    if (valB !== valA) {
      diffs.push(k);
    }
  }
  return diffs;
}

export async function writeAuditLog(params: {
  adminId: string;
  adminName: string;
  action: AuditAction;
  entity: AuditEntity;
  entityId: string;
  before?: any;
  after?: any;
  ip?: string;
}): Promise<void> {
  try {
    const sanitizedBefore = params.before ? sanitizeObject(params.before) : undefined;
    const sanitizedAfter = params.after ? sanitizeObject(params.after) : undefined;
    const diffKeys = computeDiffKeys(sanitizedBefore, sanitizedAfter);

    await AdminAuditLog.create({
      adminId: params.adminId,
      adminName: params.adminName,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId,
      before: sanitizedBefore,
      after: sanitizedAfter,
      diffKeys,
      ip: params.ip || '',
      at: new Date(),
    });
  } catch (err) {
    console.error('❌ Failed to write audit log:', err);
  }
}
