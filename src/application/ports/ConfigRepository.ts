import { TelegramConfig } from '../../domain/entities/TelegramConfig';

export interface ConfigRepository {
  getTelegramConfig(): Promise<TelegramConfig | null>;
  saveTelegramConfig(config: TelegramConfig): Promise<void>;
}
