import { SmsGateway } from '../ports/SmsGateway';
import { ProcessIncomingSmsUseCase } from './ProcessIncomingSmsUseCase';

export class StartMonitoringUseCase {
  constructor(
    private readonly smsGateway: SmsGateway,
    private readonly processIncomingSmsUseCase: ProcessIncomingSmsUseCase,
  ) {}

  async execute(): Promise<void> {
    const hasPermissions = await this.smsGateway.requestPermissions();

    if (!hasPermissions) {
      throw new Error('Permisos READ_SMS y RECEIVE_SMS no otorgados');
    }

    await this.smsGateway.startListening(async (sms) => {
      await this.processIncomingSmsUseCase.execute(sms);
    });
  }
}
