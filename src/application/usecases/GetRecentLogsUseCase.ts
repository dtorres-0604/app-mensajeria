import { ProcessedSmsLog } from '../../domain/entities/ProcessedSmsLog';
import { LogRepository } from '../ports/LogRepository';

export class GetRecentLogsUseCase {
  constructor(private readonly logRepository: LogRepository) {}

  async execute(limit = 50): Promise<ProcessedSmsLog[]> {
    return this.logRepository.getRecent(limit);
  }
}
