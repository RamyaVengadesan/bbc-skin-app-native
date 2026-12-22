import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import React, { ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LOGO_BBC } from '../../lib/img';
import { MAX_CONTENT, useR } from '../../lib/responsive';
import { C } from '../../theme';
import { Icon } from '../../ui/Icon';
import { T } from '../../ui/kit';
import { KbAvoid } from '../../ui/KbAvoid';

/** Navy header used by login / register / payment screens (scrolls together with the card) */
export function AuthHeader({ title, sub, onBack, logo, progress, icon }: { title: string; sub?: string; onBack?: () => void; logo?: boolean; progress?: number; icon?: ReactNode }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={{ backgroundColor: C.navy, paddingTop: ins.top + 14, paddingHorizontal: 20, paddingBottom: 56 }}>
      <StatusBar style="light" />
      {onBack ? <Pressable onPress={onBack} accessibilityLabel="Back" hitSlop={8} style={{ width: 36, height: 34, marginLeft: -6, marginBottom: 8, justifyContent: 'center' }}><Icon name="back" size={26} color="#fff" /></Pressable> : null}
      {logo ? <Image source={LOGO_BBC} style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: '#fff', marginBottom: 10, borderWidth: 3, borderColor: 'rgba(255,255,255,.85)' }} contentFit="cover" /> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>{icon}<T color="#fff" style={{ fontSize: 22, fontWeight: '800', flexShrink: 1 }}>{title}</T></View>
      {sub ? <T color="#E3EAF8" style={{ fontSize: 13.5, marginTop: 2 }}>{sub}</T> : null}
      {progress != null ? <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,.28)', marginTop: 12 }}><View style={{ height: 6, borderRadius: 3, backgroundColor: '#fff', width: `${progress * 100}%` }} /></View> : null}
    </View>
  );
}

/** Header + white card overlapping it, all in one scroll view */
export function AuthBody({ children, header }: { children: ReactNode; header: ReactNode }) {
  const ins = useSafeAreaInsets();
  const { sp } = useR();
  return (
    <View style={{ flex: 1, backgroundColor: C.canvas }}>
      <KbAvoid>
        <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: ins.bottom + 24 }}>
          <View style={{ backgroundColor: C.navy }}>{header}</View>
          <View style={{ marginTop: -38, marginHorizontal: sp(16), alignSelf: 'center', width: '92%', maxWidth: MAX_CONTENT - 40, backgroundColor: '#fff', borderRadius: 18, borderWidth: 1, borderColor: '#E6EAF2', padding: sp(18), shadowColor: '#0B2B5E', shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 3 }}>{children}</View>
        </ScrollView>
      </KbAvoid>
    </View>
  );
}

/** Full-height centred layout for status screens (pending / blocked / expired) */
export function CenterScreen({ children }: { children: ReactNode }) {
  const ins = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: C.canvas }}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, paddingTop: ins.top + 24, paddingBottom: ins.bottom + 24 }}>
        <View style={{ width: '100%', maxWidth: 420, alignItems: 'center' }}>{children}</View>
      </ScrollView>
    </View>
  );
}