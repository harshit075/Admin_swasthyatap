import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongoose';
import { getAdminSession } from '@/lib/auth/session';
import { AdminRole, hasRolePermission } from '@/lib/auth/rbac';
import { writeAuditLog } from '@/lib/audit';
import { AuditAction, AuditEntity } from '@/lib/db/models/AdminAuditLog';
import { ZodSchema } from 'zod';

export interface AuditConfig {
  action: AuditAction;
  entity: AuditEntity;
  getEntityId?: (body: unknown, result: unknown) => string;
}

export interface WithAdminOptions {
  roles?: AdminRole[];
  schema?: ZodSchema;
  audit?: AuditConfig;
}

export type RouteHandlerContext = {
  params: Promise<Record<string, string | string[]>>;
};

export type AdminHandlerFunction = (
  req: NextRequest,
  session: { adminId: string; role: AdminRole; name: string },
  context?: RouteHandlerContext,
  validatedBody?: unknown
) => Promise<NextResponse | { data: unknown; status?: number; auditBefore?: any; auditAfter?: any; auditEntityId?: string }>;

export function withAdmin(
  handler: AdminHandlerFunction,
  options: WithAdminOptions = {}
) {
  return async (req: NextRequest, context?: RouteHandlerContext): Promise<NextResponse> => {
    try {
      try {
        await connectToDatabase();
      } catch (dbErr) {
        console.warn('⚠️ MongoDB connection warning in Route Handler:', dbErr);
      }

      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json(
          { success: false, message: 'Unauthorized. Admin session required.' },
          { status: 401 }
        );
      }

      if (options.roles && !hasRolePermission(session.role, options.roles)) {
        return NextResponse.json(
          { success: false, message: `Forbidden. Role '${session.role}' lacks permission.` },
          { status: 403 }
        );
      }

      let validatedBody: unknown = undefined;
      if (options.schema && (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH')) {
        try {
          const json = await req.json();
          const parseResult = options.schema.safeParse(json);
          if (!parseResult.success) {
            return NextResponse.json(
              {
                success: false,
                message: 'Validation error',
                errors: parseResult.error.flatten(),
              },
              { status: 400 }
            );
          }
          validatedBody = parseResult.data;
        } catch {
          return NextResponse.json(
            { success: false, message: 'Invalid JSON request body.' },
            { status: 400 }
          );
        }
      }

      const result = await handler(req, session, context, validatedBody);

      if (result instanceof NextResponse) {
        return result;
      }

      const { data, status = 200, auditBefore, auditAfter, auditEntityId } = result;

      if (options.audit) {
        const entityId =
          auditEntityId ||
          (options.audit.getEntityId ? options.audit.getEntityId(validatedBody, data) : 'unknown');

        const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || '';

        try {
          await writeAuditLog({
            adminId: session.adminId,
            adminName: session.name,
            action: options.audit.action,
            entity: options.audit.entity,
            entityId,
            before: auditBefore,
            after: auditAfter,
            ip,
          });
        } catch (auditErr) {
          console.warn('⚠️ Audit log write warning:', auditErr);
        }
      }

      return NextResponse.json(data, { status });
    } catch (err: unknown) {
      console.error('API Handler Error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Internal Server Error';
      return NextResponse.json(
        { success: false, message: errorMessage },
        { status: 500 }
      );
    }
  };
}
