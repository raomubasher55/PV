import mongoose, { Schema, Document, Model } from 'mongoose';

export interface GeneratorReading extends Document {
  tenantId: mongoose.Types.ObjectId | string;
  hmiId: mongoose.Types.ObjectId | string;
  timestamp: Date;
  voltage?: number;
  current?: number;
  frequency?: number;
  power?: number;
  fuelLevel?: number;
  createdAt: Date;
  updatedAt: Date;
}

const GeneratorReadingSchema = new Schema<GeneratorReading>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    hmiId: { type: Schema.Types.ObjectId, ref: 'Hmi', required: true },
    timestamp: { type: Date, required: true },
    voltage: Number,
    current: Number,
    frequency: Number,
    power: Number,
    fuelLevel: Number,
  },
  { timestamps: true }
);

export const GeneratorReadingModel: Model<GeneratorReading> = mongoose.model<GeneratorReading>(
  'GeneratorReading',
  GeneratorReadingSchema,
  'generator_readings'
);
