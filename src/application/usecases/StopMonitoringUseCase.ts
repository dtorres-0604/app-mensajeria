import { SmsGateway } from '../ports/SmsGateway';

export class StopMonitoringUseCase {
  constructor(private readonly smsGateway: SmsGateway) {}

  async execute(): Promise<void> {
    await this.smsGateway.stopListening();
  }
}
