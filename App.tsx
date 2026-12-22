import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { AppState, Text, TextInput } from 'react-native';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Root } from './src/navigation/Root';
import { useApp } from './src/store/app';
import { DialogHost, ToastHost } from './src/ui/dialogs';

// keep layouts intact when a user has a very large system font
(Text as any).defaultProps = { ...(Text as any).defaultProps, maxFontSizeMultiplier: 1.3 };
(TextInput as any).defaultProps = { ...(TextInput as any).defaultProps, maxFontSizeMultiplier: 1.3 };

export default function App() {
  useEffect(() => {
    // plan expiry / 10-day reminders and "last active" tracking
    const t = setInterval(() => { const s = useApp.getState(); s.planCheck(); s.trackActivity(); }, 60_000);
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') { const s = useApp.getState(); s.planCheck(); s.trackActivity(); } });
    return () => { clearInterval(t); sub.remove(); };
  }, []);
  return (
    <SafeAreaProvider>
      <KeyboardProvider statusBarTranslucent navigationBarTranslucent>
        <StatusBar style="light" />
        <Root />
        <ToastHost />
        <DialogHost />
      </KeyboardProvider>
    </SafeAreaProvider>
  );
}