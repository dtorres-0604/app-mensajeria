import { FilterRule } from '../../domain/entities/FilterRule';

export interface RuleRepository {
  getAll(): Promise<FilterRule[]>;
  saveAll(rules: FilterRule[]): Promise<void>;
}
