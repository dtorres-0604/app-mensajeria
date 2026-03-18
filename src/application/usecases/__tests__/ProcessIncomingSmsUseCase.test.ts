import { ProcessIncomingSmsUseCase } from '../ProcessIncomingSmsUseCase';
import { RuleRepository } from '../../ports/RuleRepository';
import { ConfigRepository } from '../../ports/ConfigRepository';
import { LogRepository } from '../../ports/LogRepository';
import { TelegramGateway } from '../../ports/TelegramGateway';
import { RuleMatcher } from '../../../domain/services/RuleMatcher';
import { FilterRule } from '../../../domain/entities/FilterRule';
import { ProcessedSmsLog } from '../../../domain/entities/ProcessedSmsLog';
import { encode as b64Encode } from 'base-64';
import { SmsMessage } from '../../../domain/entities/SmsMessage';

class InMemoryRuleRepository implements RuleRepository {
  constructor(private readonly rules: FilterRule[]) {}

  async getAll(): Promise<FilterRule[]> {
    return this.rules;
  }

  async saveAll(): Promise<void> {
    return Promise.resolve();
  }
}

class InMemoryConfigRepository implements ConfigRepository {
  constructor(private config: { botTokenEncoded: string; chatId: string } | null) {}

  async getTelegramConfig() {
    return this.config;
  }

  async saveTelegramConfig(config: { botTokenEncoded: string; chatId: string }) {
    this.config = config;
  }
}

class InMemoryLogRepository implements LogRepository {
  public logs: ProcessedSmsLog[] = [];

  async add(log: ProcessedSmsLog): Promise<void> {
    this.logs.unshift(log);
  }

  async getRecent(limit: number): Promise<ProcessedSmsLog[]> {
    return this.logs.slice(0, limit);
  }
}

class SpyTelegramGateway implements TelegramGateway {
  public shouldFail = false;
  public sentCount = 0;

  async sendMessage(): Promise<void> {
    if (this.shouldFail) {
      throw new Error('Network offline');
    }
    this.sentCount += 1;
  }
}

const sms: SmsMessage = {
  id: 'sms-1',
  sender: 'BANCO',
  body: 'Tu codigo OTP es 1234',
  receivedAt: new Date().toISOString(),
};

describe('ProcessIncomingSmsUseCase', () => {
  it('marca como filtrado cuando no hay coincidencias', async () => {
    const rulesRepo = new InMemoryRuleRepository([
      { id: '1', name: 'Solo promo', field: 'body', patternType: 'text', pattern: 'promo', isActive: true },
    ]);
    const configRepo = new InMemoryConfigRepository({ botTokenEncoded: b64Encode('123:ABC'), chatId: '-100' });
    const logRepo = new InMemoryLogRepository();
    const telegram = new SpyTelegramGateway();

    const useCase = new ProcessIncomingSmsUseCase(rulesRepo, configRepo, logRepo, telegram, new RuleMatcher());
    const result = await useCase.execute(sms);

    expect(result.status).toBe('filtered');
    expect(telegram.sentCount).toBe(0);
    expect(logRepo.logs[0].status).toBe('filtered');
  });

  it('reenvia cuando hay coincidencia y configuracion valida', async () => {
    const rulesRepo = new InMemoryRuleRepository([
      { id: '1', name: 'OTP', field: 'body', patternType: 'regex', pattern: 'OTP', isActive: true },
    ]);
    const configRepo = new InMemoryConfigRepository({ botTokenEncoded: b64Encode('123:ABC'), chatId: '-100' });
    const logRepo = new InMemoryLogRepository();
    const telegram = new SpyTelegramGateway();

    const useCase = new ProcessIncomingSmsUseCase(rulesRepo, configRepo, logRepo, telegram, new RuleMatcher());
    const result = await useCase.execute(sms);

    expect(result.status).toBe('forwarded');
    expect(telegram.sentCount).toBe(1);
  });

  it('marca error si falta configuracion', async () => {
    const rulesRepo = new InMemoryRuleRepository([
      { id: '1', name: 'OTP', field: 'body', patternType: 'text', pattern: 'OTP', isActive: true },
    ]);
    const configRepo = new InMemoryConfigRepository(null);
    const logRepo = new InMemoryLogRepository();
    const telegram = new SpyTelegramGateway();

    const useCase = new ProcessIncomingSmsUseCase(rulesRepo, configRepo, logRepo, telegram, new RuleMatcher());
    const result = await useCase.execute(sms);

    expect(result.status).toBe('error');
    expect(result.errorReason).toContain('Configuracion de Telegram incompleta');
  });

  it('marca error si Telegram falla', async () => {
    const rulesRepo = new InMemoryRuleRepository([
      { id: '1', name: 'OTP', field: 'body', patternType: 'text', pattern: 'OTP', isActive: true },
    ]);
    const configRepo = new InMemoryConfigRepository({ botTokenEncoded: b64Encode('123:ABC'), chatId: '-100' });
    const logRepo = new InMemoryLogRepository();
    const telegram = new SpyTelegramGateway();
    telegram.shouldFail = true;

    const useCase = new ProcessIncomingSmsUseCase(rulesRepo, configRepo, logRepo, telegram, new RuleMatcher());
    const result = await useCase.execute(sms);

    expect(result.status).toBe('error');
    expect(result.errorReason).toContain('Network offline');
  });
});
