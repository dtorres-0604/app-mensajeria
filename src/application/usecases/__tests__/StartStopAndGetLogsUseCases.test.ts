import { GetRecentLogsUseCase } from '../GetRecentLogsUseCase';
import { StartMonitoringUseCase } from '../StartMonitoringUseCase';
import { StopMonitoringUseCase } from '../StopMonitoringUseCase';
import { LogRepository } from '../../ports/LogRepository';
import { SmsGateway } from '../../ports/SmsGateway';
import { ProcessIncomingSmsUseCase } from '../ProcessIncomingSmsUseCase';
import { ProcessedSmsLog } from '../../../domain/entities/ProcessedSmsLog';
import { SmsMessage } from '../../../domain/entities/SmsMessage';

class InMemoryLogRepository implements LogRepository {
  constructor(private readonly logs: ProcessedSmsLog[] = []) {}

  async add(log: ProcessedSmsLog): Promise<void> {
    this.logs.unshift(log);
  }

  async getRecent(limit: number): Promise<ProcessedSmsLog[]> {
    return this.logs.slice(0, limit);
  }
}

class FakeSmsGateway implements SmsGateway {
  public granted = true;
  public started = false;

  async requestPermissions(): Promise<boolean> {
    return this.granted;
  }

  async startListening(): Promise<void> {
    this.started = true;
  }

  async stopListening(): Promise<void> {
    this.started = false;
  }

  isListening(): boolean {
    return this.started;
  }
}

class FakeProcessIncomingSmsUseCase extends ProcessIncomingSmsUseCase {
  constructor() {
    super(
      { getAll: async () => [], saveAll: async () => Promise.resolve() },
      { getTelegramConfig: async () => null, saveTelegramConfig: async () => Promise.resolve() },
      { add: async () => Promise.resolve(), getRecent: async () => [] },
      { sendMessage: async () => Promise.resolve() },
      { matches: () => false, matchesAnyActiveRule: () => false },
    );
  }

  async execute(_sms: SmsMessage) {
    return {
      id: 'x',
      sms: {
        id: 'x',
        sender: 'y',
        body: 'z',
        receivedAt: new Date().toISOString(),
      },
      processedAt: new Date().toISOString(),
      status: 'filtered' as const,
    };
  }
}

describe('StartMonitoringUseCase / StopMonitoringUseCase / GetRecentLogsUseCase', () => {
  it('retorna logs recientes', async () => {
    const repo = new InMemoryLogRepository([
      {
        id: '1',
        sms: { id: 's1', sender: 'a', body: 'b', receivedAt: new Date().toISOString() },
        processedAt: new Date().toISOString(),
        status: 'filtered',
      },
    ]);

    const useCase = new GetRecentLogsUseCase(repo);
    const result = await useCase.execute(50);

    expect(result).toHaveLength(1);
  });

  it('inicia y detiene monitoreo si hay permisos', async () => {
    const gateway = new FakeSmsGateway();
    const startUseCase = new StartMonitoringUseCase(gateway, new FakeProcessIncomingSmsUseCase());
    const stopUseCase = new StopMonitoringUseCase(gateway);

    await startUseCase.execute();
    expect(gateway.started).toBe(true);

    await stopUseCase.execute();
    expect(gateway.started).toBe(false);
  });

  it('falla si no hay permisos', async () => {
    const gateway = new FakeSmsGateway();
    gateway.granted = false;
    const startUseCase = new StartMonitoringUseCase(gateway, new FakeProcessIncomingSmsUseCase());

    await expect(startUseCase.execute()).rejects.toThrow('Permisos READ_SMS y RECEIVE_SMS no otorgados');
  });
});
