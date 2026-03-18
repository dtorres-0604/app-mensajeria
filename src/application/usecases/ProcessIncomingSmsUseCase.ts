import { ConfigRepository } from '../ports/ConfigRepository';
import { LogRepository } from '../ports/LogRepository';
import { RuleRepository } from '../ports/RuleRepository';
import { TelegramGateway } from '../ports/TelegramGateway';
import { ProcessedSmsLog } from '../../domain/entities/ProcessedSmsLog';
import { SmsMessage } from '../../domain/entities/SmsMessage';
import { RuleMatcher } from '../../domain/services/RuleMatcher';
import { createId } from '../../shared/id';
import { decode as b64Decode } from 'base-64';

export class ProcessIncomingSmsUseCase {
  constructor(
    private readonly ruleRepository: RuleRepository,
    private readonly configRepository: ConfigRepository,
    private readonly logRepository: LogRepository,
    private readonly telegramGateway: TelegramGateway,
    private readonly ruleMatcher: RuleMatcher,
  ) {}

  async execute(sms: SmsMessage): Promise<ProcessedSmsLog> {
    const rules = await this.ruleRepository.getAll();
    const matches = this.ruleMatcher.matchesAnyActiveRule(rules, sms);

    if (!matches) {
      const filtered: ProcessedSmsLog = {
        id: createId(),
        sms,
        processedAt: new Date().toISOString(),
        status: 'filtered',
      };

      await this.logRepository.add(filtered);
      return filtered;
    }

    const config = await this.configRepository.getTelegramConfig();

    if (!config || !config.botTokenEncoded || !config.chatId) {
      const missingConfigError: ProcessedSmsLog = {
        id: createId(),
        sms,
        processedAt: new Date().toISOString(),
        status: 'error',
        errorReason: 'Configuracion de Telegram incompleta',
      };

      await this.logRepository.add(missingConfigError);
      return missingConfigError;
    }

    try {
      const botToken = b64Decode(config.botTokenEncoded);
      const formattedMessage = [
        'Nuevo SMS capturado',
        `Remitente: ${sms.sender}`,
        `Fecha: ${new Date(sms.receivedAt).toLocaleString()}`,
        `Mensaje: ${sms.body}`,
      ].join('\n');

      await this.telegramGateway.sendMessage(botToken, config.chatId, formattedMessage);

      const success: ProcessedSmsLog = {
        id: createId(),
        sms,
        processedAt: new Date().toISOString(),
        status: 'forwarded',
      };

      await this.logRepository.add(success);
      return success;
    } catch (error) {
      const failure: ProcessedSmsLog = {
        id: createId(),
        sms,
        processedAt: new Date().toISOString(),
        status: 'error',
        errorReason: error instanceof Error ? error.message : 'Error desconocido de reenvio',
      };

      await this.logRepository.add(failure);
      return failure;
    }
  }
}
