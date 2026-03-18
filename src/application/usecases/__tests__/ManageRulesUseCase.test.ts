import { ManageRulesUseCase } from '../ManageRulesUseCase';
import { FilterRule } from '../../../domain/entities/FilterRule';
import { RuleRepository } from '../../ports/RuleRepository';

class InMemoryRuleRepository implements RuleRepository {
  constructor(private rules: FilterRule[] = []) {}

  async getAll(): Promise<FilterRule[]> {
    return [...this.rules];
  }

  async saveAll(rules: FilterRule[]): Promise<void> {
    this.rules = [...rules];
  }
}

describe('ManageRulesUseCase', () => {
  it('crea una nueva regla', async () => {
    const repo = new InMemoryRuleRepository();
    const useCase = new ManageRulesUseCase(repo);

    const result = await useCase.upsert({
      name: 'OTP banco',
      field: 'body',
      patternType: 'text',
      pattern: 'codigo',
      isActive: true,
    });

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('OTP banco');
  });

  it('actualiza regla existente', async () => {
    const repo = new InMemoryRuleRepository([
      {
        id: '1',
        name: 'Vieja',
        field: 'sender',
        patternType: 'text',
        pattern: 'BANK',
        isActive: true,
      },
    ]);
    const useCase = new ManageRulesUseCase(repo);

    const result = await useCase.upsert({
      id: '1',
      name: 'Nueva',
      field: 'body',
      patternType: 'regex',
      pattern: 'OTP\\d+',
      isActive: false,
    });

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      id: '1',
      name: 'Nueva',
      patternType: 'regex',
      isActive: false,
    });
  });

  it('lanza error si nombre vacio', async () => {
    const repo = new InMemoryRuleRepository();
    const useCase = new ManageRulesUseCase(repo);

    await expect(
      useCase.upsert({
        name: ' ',
        field: 'sender',
        patternType: 'text',
        pattern: 'abc',
        isActive: true,
      }),
    ).rejects.toThrow('El nombre de la regla es obligatorio');
  });

  it('lanza error si patron vacio', async () => {
    const repo = new InMemoryRuleRepository();
    const useCase = new ManageRulesUseCase(repo);

    await expect(
      useCase.upsert({
        name: 'Regla',
        field: 'sender',
        patternType: 'text',
        pattern: ' ',
        isActive: true,
      }),
    ).rejects.toThrow('El patron de la regla es obligatorio');
  });

  it('elimina y desactiva reglas', async () => {
    const repo = new InMemoryRuleRepository([
      {
        id: '1',
        name: 'Regla',
        field: 'sender',
        patternType: 'text',
        pattern: 'x',
        isActive: true,
      },
    ]);
    const useCase = new ManageRulesUseCase(repo);

    const toggled = await useCase.toggle('1', false);
    expect(toggled[0].isActive).toBe(false);

    const deleted = await useCase.delete('1');
    expect(deleted).toHaveLength(0);
  });
});
