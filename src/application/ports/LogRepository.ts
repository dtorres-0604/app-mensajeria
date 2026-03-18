import { ProcessedSmsLog } from '../../domain/entities/ProcessedSmsLog';

export interface LogRepository {
  add(log: ProcessedSmsLog): Promise<void>;
  getRecent(limit: number): Promise<ProcessedSmsLog[]>;
}
