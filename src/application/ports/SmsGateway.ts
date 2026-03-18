import { SmsMessage } from '../../domain/entities/SmsMessage';

export type IncomingSmsHandler = (sms: SmsMessage) => Promise<void>;

export interface SmsGateway {
  requestPermissions(): Promise<boolean>;
  startListening(handler: IncomingSmsHandler): Promise<void>;
  stopListening(): Promise<void>;
  isListening(): boolean;
}
