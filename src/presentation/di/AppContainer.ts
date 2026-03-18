import { RuleMatcher } from '../../domain/services/RuleMatcher';
import { AsyncStorageRuleRepository } from '../../infrastructure/storage/AsyncStorageRuleRepository';
import { AsyncStorageLogRepository } from '../../infrastructure/storage/AsyncStorageLogRepository';
import { AsyncStorageConfigRepository } from '../../infrastructure/storage/AsyncStorageConfigRepository';
import { TelegramApiGateway } from '../../infrastructure/gateways/TelegramApiGateway';
import { AndroidSmsGateway } from '../../infrastructure/gateways/AndroidSmsGateway';
import { ManageRulesUseCase } from '../../application/usecases/ManageRulesUseCase';
import { ProcessIncomingSmsUseCase } from '../../application/usecases/ProcessIncomingSmsUseCase';
import { StartMonitoringUseCase } from '../../application/usecases/StartMonitoringUseCase';
import { StopMonitoringUseCase } from '../../application/usecases/StopMonitoringUseCase';
import { GetRecentLogsUseCase } from '../../application/usecases/GetRecentLogsUseCase';
import { SaveTelegramConfigUseCase } from '../../application/usecases/SaveTelegramConfigUseCase';
import { VerifyTelegramConnectionUseCase } from '../../application/usecases/VerifyTelegramConnectionUseCase';
import { GetTelegramConfigUseCase } from '../../application/usecases/GetTelegramConfigUseCase';

export type AppContainer = ReturnType<typeof createAppContainer>;

export const createAppContainer = () => {
  const ruleRepository = new AsyncStorageRuleRepository();
  const logRepository = new AsyncStorageLogRepository();
  const configRepository = new AsyncStorageConfigRepository();
  const telegramGateway = new TelegramApiGateway();
  const smsGateway = new AndroidSmsGateway();
  const ruleMatcher = new RuleMatcher();

  const processIncomingSmsUseCase = new ProcessIncomingSmsUseCase(
    ruleRepository,
    configRepository,
    logRepository,
    telegramGateway,
    ruleMatcher,
  );

  return {
    smsGateway,
    useCases: {
      manageRules: new ManageRulesUseCase(ruleRepository),
      processIncomingSms: processIncomingSmsUseCase,
      startMonitoring: new StartMonitoringUseCase(smsGateway, processIncomingSmsUseCase),
      stopMonitoring: new StopMonitoringUseCase(smsGateway),
      getRecentLogs: new GetRecentLogsUseCase(logRepository),
      saveTelegramConfig: new SaveTelegramConfigUseCase(configRepository),
      verifyTelegramConnection: new VerifyTelegramConnectionUseCase(configRepository, telegramGateway),
      getTelegramConfig: new GetTelegramConfigUseCase(configRepository),
    },
  };
};
