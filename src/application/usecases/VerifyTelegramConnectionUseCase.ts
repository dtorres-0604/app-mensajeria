import { ConfigRepository } from '../ports/ConfigRepository';
import { TelegramGateway } from '../ports/TelegramGateway';
import { decode as b64Decode } from 'base-64';

export class VerifyTelegramConnectionUseCase {
  constructor(
    private readonly configRepository: ConfigRepository,
    private readonly telegramGateway: TelegramGateway,
  ) {}

  async execute(): Promise<void> {
    const config = await this.configRepository.getTelegramConfig();

    if (!config) {
      throw new Error('No existe configuracion de Telegram');
    }

    const botToken = b64Decode(config.botTokenEncoded);
    await this.telegramGateway.sendMessage(
      botToken,
      config.chatId,
      'SMS Forwarder MVP: mensaje de prueba exitoso.',
    );
  }
}
