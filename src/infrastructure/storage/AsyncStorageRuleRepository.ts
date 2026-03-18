import AsyncStorage from '@react-native-async-storage/async-storage';
import { RuleRepository } from '../../application/ports/RuleRepository';
import { FilterRule } from '../../domain/entities/FilterRule';
import { STORAGE_KEYS } from './storageKeys';

export class AsyncStorageRuleRepository implements RuleRepository {
  async getAll(): Promise<FilterRule[]> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.rules);

    if (!raw) {
      return [];
    }

    try {
      const parsed = JSON.parse(raw) as FilterRule[];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  async saveAll(rules: FilterRule[]): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.rules, JSON.stringify(rules));
  }
}
