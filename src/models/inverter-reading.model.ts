import mongoose, { Schema, Document, Model } from 'mongoose';

export interface InverterReading extends Document {
  tenantId: mongoose.Types.ObjectId | string;
  hmiId: mongoose.Types.ObjectId | string;
  timestamp: Date;
  power?: number;
  voltage?: number;
  current?: number;
  frequency?: number;
  energyToday?: number;
  energyTotal?: number;
  createdAt: Date;
  updatedAt: Date;
}

const InverterReadingSchema = new Schema<InverterReading>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    hmiId: { type: Schema.Types.ObjectId, ref: 'Hmi', required: true },
    timestamp: { type: Date, required: true },
    power: Number,
    voltage: Number,
    current: Number,
    frequency: Number,
    energyToday: Number,
    energyTotal: Number,
  },
  { timestamps: true }
);

export const InverterReadingModel: Model<InverterReading> = mongoose.model<InverterReading>(
  'InverterReading',
  InverterReadingSchema,
  'inverter_readings'
);
