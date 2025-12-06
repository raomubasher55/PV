import { InverterRepository } from '../repositories/inverter.repository.js';
import { GridRepository } from '../repositories/grid.repository.js';
import { GeneratorRepository } from '../repositories/generator.repository.js';

export class MeasurementsQueryService {
  constructor(
    private inverterRepository: InverterRepository,
    private gridRepository: GridRepository,
    private generatorRepository: GeneratorRepository
  ) {}

  async getInverterReadings(tenantId: string, hmiId?: string, limit?: number) {
    return this.inverterRepository.listByTenant(tenantId, hmiId, limit);
  }

  async getGridReadings(tenantId: string, hmiId?: string, limit?: number) {
    return this.gridRepository.listByTenant(tenantId, hmiId, limit);
  }

  async getGeneratorReadings(tenantId: string, hmiId?: string, limit?: number) {
    return this.generatorRepository.listByTenant(tenantId, hmiId, limit);
  }
}
