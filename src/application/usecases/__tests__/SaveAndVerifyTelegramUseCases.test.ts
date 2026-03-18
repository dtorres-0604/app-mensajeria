import { ConfigRepository } from '../../ports/ConfigRepository';
import { TelegramGateway } from '../../ports/TelegramGateway';
import { SaveTelegramConfigUseCase } from '../SaveTelegramConfigUseCase';
import { VerifyTelegramConnectionUseCase } from '../VerifyTelegramConnectionUseCase';
import { GetTelegramConfigUseCase } from '../GetTelegramConfigUseCase';

class InMemoryConfigRepository implements ConfigRepository {
  private config: { botTokenEncoded: string; chatId: string } | null = null;

  async getTelegramConfig() {
    return this.config;
  }

  async saveTelegramConfig(config: { botTokenEncoded: string; chatId: string }) {
    this.config = config;
  }
}

class SpyTelegramGateway implements TelegramGateway {
  public sent: Array<{ botToken: string; chatId: string; text: string }> = [];

  async sendMessage(botToken: string, chatId: string, text: string): Promise<void> {
    this.sent.push({ botToken, chatId, text });
  }
}

describe('SaveTelegramConfigUseCase / VerifyTelegramConnectionUseCase', () => {
  it('guarda token ofuscado y chatId', async () => {
    const repository = new InMemoryConfigRepository();
    const saveUseCase = new SaveTelegramConfigUseCase(repository);

    const saved = await saveUseCase.execute({
      botToken: '123:ABC',
      chatId: '-1001',
    });

    expect(saved.chatId).toBe('-1001');
    expect(saved.botTokenEncoded).not.toBe('123:ABC');
  });

  it('envia mensaje de prueba con token decodificado', async () => {
    const repository = new InMemoryConfigRepository();
    const gateway = new SpyTelegramGateway();
    const saveUseCase = new SaveTelegramConfigUseCase(repository);
    await saveUseCase.execute({ botToken: '123:ABC', chatId: '-1001' });

    const verifyUseCase = new VerifyTelegramConnectionUseCase(repository, gateway);
    await verifyUseCase.execute();

    expect(gateway.sent).toHaveLength(1);
    expect(gateway.sent[0].botToken).toBe('123:ABC');
    expect(gateway.sent[0].chatId).toBe('-1001');
  });

  it('falla cuando no hay configuracion', async () => {
    const repository = new InMemoryConfigRepository();
    const gateway = new SpyTelegramGateway();
    const verifyUseCase = new VerifyTelegramConnectionUseCase(repository, gateway);

    await expect(verifyUseCase.execute()).rejects.toThrow('No existe configuracion de Telegram');
  });

  it('valida botToken obligatorio', async () => {
    const repository = new InMemoryConfigRepository();
    const saveUseCase = new SaveTelegramConfigUseCase(repository);

    await expect(saveUseCase.execute({ botToken: ' ', chatId: '-1001' })).rejects.toThrow(
      'El botToken es obligatorio',
    );
  });

  it('valida chatId obligatorio', async () => {
    const repository = new InMemoryConfigRepository();
    const saveUseCase = new SaveTelegramConfigUseCase(repository);

    await expect(saveUseCase.execute({ botToken: '123:ABC', chatId: ' ' })).rejects.toThrow(
      'El chatId es obligatorio',
    );
  });

  it('lee configuracion actual', async () => {
    const repository = new InMemoryConfigRepository();
    const saveUseCase = new SaveTelegramConfigUseCase(repository);
    await saveUseCase.execute({ botToken: '123:ABC', chatId: '-1001' });

    const getUseCase = new GetTelegramConfigUseCase(repository);
    const config = await getUseCase.execute();

    expect(config?.chatId).toBe('-1001');
    expect(config?.botTokenEncoded).toBeTruthy();
  });
});
