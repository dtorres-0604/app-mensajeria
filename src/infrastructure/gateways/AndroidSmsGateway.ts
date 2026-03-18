import { PermissionsAndroid, Platform } from 'react-native';
import RNSmsListener from 'react-native-android-sms-listener';
import VIForegroundService from '@voximplant/react-native-foreground-service';
import { IncomingSmsHandler, SmsGateway } from '../../application/ports/SmsGateway';
import { SmsMessage } from '../../domain/entities/SmsMessage';
import { createId } from '../../shared/id';

type ListenerSubscription = {
  remove: () => void;
};

type RawSmsMessage = {
  originatingAddress?: string;
  body?: string;
  timestamp?: number;
};

export class AndroidSmsGateway implements SmsGateway {
  private subscription: ListenerSubscription | null = null;
  private running = false;

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return false;
    }

    const receive = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.RECEIVE_SMS);
    const read = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_SMS);

    return (
      receive === PermissionsAndroid.RESULTS.GRANTED &&
      read === PermissionsAndroid.RESULTS.GRANTED
    );
  }

  async startListening(handler: IncomingSmsHandler): Promise<void> {
    if (Platform.OS !== 'android') {
      throw new Error('Este MVP soporta solo Android');
    }

    if (this.running) {
      return;
    }

    await VIForegroundService.getInstance().createNotificationChannel({
      id: 'sms-forwarder-channel',
      name: 'SMS Forwarder',
      description: 'Servicio de escucha de SMS',
      enableVibration: false,
    });

    await VIForegroundService.getInstance().startService({
      channelId: 'sms-forwarder-channel',
      id: 3456,
      title: 'SMS Forwarder activo',
      text: 'Escuchando mensajes SMS entrantes',
      icon: 'ic_launcher',
    });

    this.subscription = RNSmsListener.addListener(async (message: RawSmsMessage) => {
      const sms: SmsMessage = {
        id: createId(),
        sender: message.originatingAddress ?? 'Desconocido',
        body: message.body ?? '',
        receivedAt: new Date(message.timestamp ?? Date.now()).toISOString(),
      };

      await handler(sms);
    });

    this.running = true;
  }

  async stopListening(): Promise<void> {
    this.subscription?.remove();
    this.subscription = null;

    if (this.running) {
      await VIForegroundService.getInstance().stopService();
      this.running = false;
    }
  }

  isListening(): boolean {
    return this.running;
  }
}
