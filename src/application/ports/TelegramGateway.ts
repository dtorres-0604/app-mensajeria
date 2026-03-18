export interface TelegramGateway {
  sendMessage(botToken: string, chatId: string, text: string): Promise<void>;
}
