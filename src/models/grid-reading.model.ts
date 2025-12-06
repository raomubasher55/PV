import mongoose, { Schema, Document, Model } from 'mongoose';

export interface GridReading extends Document {
  tenantId: mongoose.Types.ObjectId | string;
  hmiId: mongoose.Types.ObjectId | string;
  timestamp: Date;
  voltage?: number;
  current?: number;
  frequency?: number;
  power?: number;
  createdAt: Date;
  updatedAt: Date;
}

const GridReadingSchema = new Schema<GridReading>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    hmiId: { type: Schema.Types.ObjectId, ref: 'Hmi', required: true },
    timestamp: { type: Date, required: true },
    voltage: Number,
    current: Number,
    frequency: Number,
    power: Number,
  },
  { timestamps: true }
);

export const GridReadingModel: Model<GridReading> = mongoose.model<GridReading>(
  'GridReading',
  GridReadingSchema,
  'grid_readings'
);
