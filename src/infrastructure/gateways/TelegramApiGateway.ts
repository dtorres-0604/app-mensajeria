import { TelegramGateway } from '../../application/ports/TelegramGateway';

type TelegramSendMessageResponse = {
  ok: boolean;
  description?: string;
};

export class TelegramApiGateway implements TelegramGateway {
  async sendMessage(botToken: string, chatId: string, text: string): Promise<void> {
    const endpoint = `https://api.telegram.org/bot${botToken}/sendMessage`;
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
      }),
    });

    const json = (await response.json()) as TelegramSendMessageResponse;

    if (!response.ok || !json.ok) {
      const reason = json.description ?? `HTTP ${response.status}`;
      throw new Error(`Fallo al enviar a Telegram: ${reason}`);
    }
  }
}
