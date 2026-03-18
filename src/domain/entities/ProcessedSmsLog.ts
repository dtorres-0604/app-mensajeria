import { SmsMessage } from './SmsMessage';

export type ProcessingStatus = 'forwarded' | 'filtered' | 'error';

export type ProcessedSmsLog = {
  id: string;
  sms: SmsMessage;
  processedAt: string;
  status: ProcessingStatus;
  errorReason?: string;
};
