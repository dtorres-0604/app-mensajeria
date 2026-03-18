declare module '@voximplant/react-native-foreground-service' {
  type CreateChannelPayload = {
    id: string;
    name: string;
    description?: string;
    enableVibration?: boolean;
  };

  type StartServicePayload = {
    channelId: string;
    id: number;
    title: string;
    text: string;
    icon: string;
  };

  type ForegroundServiceApi = {
    createNotificationChannel: (payload: CreateChannelPayload) => Promise<void>;
    startService: (payload: StartServicePayload) => Promise<void>;
    stopService: () => Promise<void>;
  };

  const VIForegroundService: {
    getInstance: () => ForegroundServiceApi;
  };

  export default VIForegroundService;
}
