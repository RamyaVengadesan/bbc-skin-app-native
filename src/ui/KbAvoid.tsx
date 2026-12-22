import React, { ReactNode, useEffect, useState } from 'react';
import { Keyboard, Platform, StyleProp, ViewStyle } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';

/** true while the on-screen keyboard is visible */
export function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const a = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', () => setOpen(true));
    const b = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setOpen(false));
    return () => { a.remove(); b.remove(); };
  }, []);
  return open;
}

/**
 * Keeps the composer / focused input above the keyboard, the way WhatsApp does it.
 * Uses react-native-keyboard-controller, which reads the real keyboard insets from Android and iOS,
 * so it behaves the same on every phone, in edge-to-edge mode and with gesture or 3-button navigation.
 * Must be a flex:1 container that reaches the bottom edge of the screen.
 */
export function KbAvoid({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <KeyboardAvoidingView behavior="padding" style={[{ flex: 1 }, style]}>
      {children}
    </KeyboardAvoidingView>
  );
}