import { ConfigRepository } from '../ports/ConfigRepository';
import { TelegramConfig } from '../../domain/entities/TelegramConfig';

export class GetTelegramConfigUseCase {
  constructor(private readonly configRepository: ConfigRepository) {}

  async execute(): Promise<TelegramConfig | null> {
    return this.configRepository.getTelegramConfig();
  }
}
