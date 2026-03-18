import AsyncStorage from '@react-native-async-storage/async-storage';
import { LogRepository } from '../../application/ports/LogRepository';
import { ProcessedSmsLog } from '../../domain/entities/ProcessedSmsLog';
import { STORAGE_KEYS } from './storageKeys';

export class AsyncStorageLogRepository implements LogRepository {
  async add(log: ProcessedSmsLog): Promise<void> {
    const current = await this.getRecent(50);
    const next = [log, ...current].slice(0, 50);
    await AsyncStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(next));
  }

  async getRecent(limit: number): Promise<ProcessedSmsLog[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.logs);

    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw) as ProcessedSmsLog[];
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed.slice(0, limit);
    } catch {
      return [];
    }
  }
}
