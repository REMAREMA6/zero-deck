declare module 'react-native-web' {
  export * from 'react-native';
}

declare module 'react-native-web/dist/exports/Alert' {
  type AlertButton = {
    text?: string;
    style?: 'default' | 'cancel' | 'destructive';
    onPress?: () => void;
  };

  const AlertModule: {
    alert: (title?: string, message?: string, buttons?: AlertButton[]) => void;
  };

  export default AlertModule;
}
