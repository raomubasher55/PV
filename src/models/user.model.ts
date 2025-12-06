import mongoose, { Schema, Document, Model } from 'mongoose';

export type UserRole = 'admin' | 'viewer';

export interface User extends Document {
  tenantIds?: Array<mongoose.Types.ObjectId | string>;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<User>(
  {
    tenantIds: [{ type: Schema.Types.ObjectId, ref: 'Tenant' }],
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'viewer'], default: 'viewer' },
  },
  { timestamps: true }
);

export const UserModel: Model<User> = mongoose.model<User>('User', UserSchema, 'users');
