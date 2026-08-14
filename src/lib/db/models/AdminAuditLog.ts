import mongoose, { Schema, Document, Model } from 'mongoose';

export type AuditAction = 'create' | 'update' | 'delete' | 'login' | 'export' | 'revoke';
export type AuditEntity =
  | 'citizen'
  | 'hospital'
  | 'phc'
  | 'bloodBank'
  | 'order'
  | 'nfcCard'
  | 'healthReport'
  | 'admin';

export interface IAdminAuditLog extends Document {
  adminId: string;
  adminName: string;
  action: AuditAction;
  entity: AuditEntity;
  entityId: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  diffKeys: string[];
  ip?: string;
  at: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AdminAuditLogSchema = new Schema<IAdminAuditLog>(
  {
    adminId: { type: String, required: true, index: true },
    adminName: { type: String, required: true },
    action: {
      type: String,
      enum: ['create', 'update', 'delete', 'login', 'export', 'revoke'],
      required: true,
      index: true,
    },
    entity: {
      type: String,
      enum: ['citizen', 'hospital', 'phc', 'bloodBank', 'order', 'nfcCard', 'healthReport', 'admin'],
      required: true,
      index: true,
    },
    entityId: { type: String, required: true, index: true },
    before: { type: Schema.Types.Mixed },
    after: { type: Schema.Types.Mixed },
    diffKeys: [{ type: String }],
    ip: { type: String, default: '' },
    at: { type: Date, default: Date.now, index: true },
  },
  {
    collection: 'admin_audit_logs',
    strict: false,
    timestamps: true,
  }
);

export const AdminAuditLog: Model<IAdminAuditLog> =
  mongoose.models.AdminAuditLog ||
  mongoose.model<IAdminAuditLog>('AdminAuditLog', AdminAuditLogSchema);
