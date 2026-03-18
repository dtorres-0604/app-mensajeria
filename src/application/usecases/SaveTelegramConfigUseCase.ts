import { ConfigRepository } from '../ports/ConfigRepository';
import { TelegramConfig } from '../../domain/entities/TelegramConfig';
import { encode as b64Encode } from 'base-64';

export type SaveTelegramConfigInput = {
  botToken: string;
  chatId: string;
};

export class SaveTelegramConfigUseCase {
  constructor(private readonly configRepository: ConfigRepository) {}

  async execute(input: SaveTelegramConfigInput): Promise<TelegramConfig> {
    const botToken = input.botToken.trim();
    const chatId = input.chatId.trim();

    if (!botToken) {
      throw new Error('El botToken es obligatorio');
    }

    if (!chatId) {
      throw new Error('El chatId es obligatorio');
    }

    const config: TelegramConfig = {
      botTokenEncoded: b64Encode(botToken),
      chatId,
    };

    await this.configRepository.saveTelegramConfig(config);
    return config;
  }
}
