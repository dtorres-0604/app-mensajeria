import { RuleRepository } from '../ports/RuleRepository';
import { FilterRule, RuleField, RulePatternType } from '../../domain/entities/FilterRule';
import { createId } from '../../shared/id';

export type UpsertRuleInput = {
  id?: string;
  name: string;
  field: RuleField;
  patternType: RulePatternType;
  pattern: string;
  isActive: boolean;
};

export class ManageRulesUseCase {
  constructor(private readonly ruleRepository: RuleRepository) {}

  async list(): Promise<FilterRule[]> {
    return this.ruleRepository.getAll();
  }

  async upsert(input: UpsertRuleInput): Promise<FilterRule[]> {
    const current = await this.ruleRepository.getAll();
    const normalizedName = input.name.trim();
    const normalizedPattern = input.pattern.trim();

    if (!normalizedName) {
      throw new Error('El nombre de la regla es obligatorio');
    }

    if (!normalizedPattern) {
      throw new Error('El patron de la regla es obligatorio');
    }

    const id = input.id ?? createId();
    const rule: FilterRule = {
      id,
      name: normalizedName,
      field: input.field,
      patternType: input.patternType,
      pattern: normalizedPattern,
      isActive: input.isActive,
    };

    const next = current.some((item) => item.id === id)
      ? current.map((item) => (item.id === id ? rule : item))
      : [rule, ...current];

    await this.ruleRepository.saveAll(next);
    return next;
  }

  async delete(ruleId: string): Promise<FilterRule[]> {
    const current = await this.ruleRepository.getAll();
    const next = current.filter((item) => item.id !== ruleId);
    await this.ruleRepository.saveAll(next);
    return next;
  }

  async toggle(ruleId: string, isActive: boolean): Promise<FilterRule[]> {
    const current = await this.ruleRepository.getAll();
    const next = current.map((item) => (item.id === ruleId ? { ...item, isActive } : item));
    await this.ruleRepository.saveAll(next);
    return next;
  }
}
