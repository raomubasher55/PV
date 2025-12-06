import mongoose, { Schema, Document, Model } from 'mongoose';

export interface Tenant extends Document {
  name: string;
  code: string;
  users?: Array<mongoose.Types.ObjectId | string>;
  createdAt: Date;
  updatedAt: Date;
}

const TenantSchema = new Schema<Tenant>(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    users: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

export const TenantModel: Model<Tenant> = mongoose.model<Tenant>('Tenant', TenantSchema, 'tenants');
