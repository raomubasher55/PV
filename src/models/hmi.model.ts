import mongoose, { Schema, Document, Model } from 'mongoose';

export interface Hmi extends Document {
  name: string;
  tenantId: mongoose.Types.ObjectId | string;
  apiKey: string;
  location?: string;
  createdAt: Date;
  updatedAt: Date;
}

const HmiSchema = new Schema<Hmi>(
  {
    name: { type: String, required: true },
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    apiKey: { type: String, required: true, unique: true },
    location: { type: String },
  },
  { timestamps: true }
);

export const HmiModel: Model<Hmi> = mongoose.model<Hmi>('Hmi', HmiSchema, 'hmis');
