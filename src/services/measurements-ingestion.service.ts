import { ValidationError } from '../errors/validation-error.js';
import { InverterRepository } from '../repositories/inverter.repository.js';
import { GridRepository } from '../repositories/grid.repository.js';
import { GeneratorRepository } from '../repositories/generator.repository.js';

export interface IngestionPayload {
  tenantId: string;
  hmiId: string;
  timestamp?: string | Date;
  inverter?: Record<string, unknown>;
  grid?: Record<string, unknown>;
  generator?: Record<string, unknown>;
}

export class MeasurementsIngestionService {
  constructor(
    private inverterRepository: InverterRepository,
    private gridRepository: GridRepository,
    private generatorRepository: GeneratorRepository
  ) {}

  async ingest(payload: IngestionPayload): Promise<void> {
    const { tenantId, hmiId } = payload;
    if (!tenantId || !hmiId) {
      throw new ValidationError('tenantId and hmiId are required');
    }

    const timestamp = payload.timestamp ? new Date(payload.timestamp) : new Date();
    if (payload.inverter) {
      await this.inverterRepository.create({
        ...payload.inverter,
        tenantId,
        hmiId,
        timestamp,
      } as never);
    }

    if (payload.grid) {
      await this.gridRepository.create({
        ...payload.grid,
        tenantId,
        hmiId,
        timestamp,
      } as never);
    }

    if (payload.generator) {
      await this.generatorRepository.create({
        ...payload.generator,
        tenantId,
        hmiId,
        timestamp,
      } as never);
    }
  }
}
