declare module 'react-native-android-sms-listener' {
  type SmsPayload = {
    originatingAddress?: string;
    body?: string;
    timestamp?: number;
  };

  type ListenerSubscription = {
    remove: () => void;
  };

  const RNSmsListener: {
    addListener: (listener: (message: SmsPayload) => void | Promise<void>) => ListenerSubscription;
  };

  export default RNSmsListener;
}
