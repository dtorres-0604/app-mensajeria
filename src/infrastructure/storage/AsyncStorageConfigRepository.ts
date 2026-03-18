import AsyncStorage from '@react-native-async-storage/async-storage';
import { ConfigRepository } from '../../application/ports/ConfigRepository';
import { TelegramConfig } from '../../domain/entities/TelegramConfig';
import { STORAGE_KEYS } from './storageKeys';

export class AsyncStorageConfigRepository implements ConfigRepository {
  async getTelegramConfig(): Promise<TelegramConfig | null> {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.telegramConfig);

    if (!raw) {
      return null;
    }

    try {
      const parsed = JSON.parse(raw) as TelegramConfig;

      if (!parsed.botTokenEncoded || !parsed.chatId) {
        return null;
      }

      return parsed;
    } catch {
      return null;
    }
  }

  async saveTelegramConfig(config: TelegramConfig): Promise<void> {
    await AsyncStorage.setItem(STORAGE_KEYS.telegramConfig, JSON.stringify(config));
  }
}
