import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { APP_FULL_NAME, SHOW_DEMO_LOGINS, TAGLINE } from '../../config';
import { useGo } from '../../navigation/useGo';
import { LOGO_BBC } from '../../lib/img';
import { useR } from '../../lib/responsive';
import { useApp } from '../../store/app';
import { useReg } from '../../store/reg';
import { C } from '../../theme';
import { Icon } from '../../ui/Icon';
import { PoweredBy, T } from '../../ui/kit';

export function BootScreen() {
  const ins = useSafeAreaInsets();
  const sc = useRef(new Animated.Value(1)).current;
  const ld = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.loop(Animated.sequence([Animated.timing(sc, { toValue: 1.06, duration: 600, useNativeDriver: true }), Animated.timing(sc, { toValue: 1, duration: 600, useNativeDriver: true })])).start();
    Animated.timing(ld, { toValue: 1, duration: 1000, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  }, []);
  return (
    <View style={{ flex: 1, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center', paddingBottom: ins.bottom }}>
      <StatusBar style="light" />
      <Animated.View style={{ transform: [{ scale: sc }], width: 118, height: 118, borderRadius: 59, backgroundColor: '#fff', padding: 5, marginBottom: 12 }}>
        <Image source={LOGO_BBC} style={{ flex: 1, borderRadius: 54 }} contentFit="cover" />
      </Animated.View>
      <T color="#fff" style={{ fontSize: 44, fontWeight: '800', letterSpacing: 5 }}>BBC</T>
      <T color="#fff" style={{ fontSize: 16.5, fontWeight: '700', marginTop: 6 }}>{APP_FULL_NAME}</T>
      <View style={{ width: 140, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,.25)', marginTop: 22, overflow: 'hidden' }}>
        <Animated.View style={{ height: 4, backgroundColor: '#fff', width: ld.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
      </View>
    </View>
  );
}

function DemoBtn({ icon, color, title, sub, onPress }: { icon: any; color: string; title: string; sub: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 16, paddingVertical: 12, paddingHorizontal: 14, opacity: pressed ? 0.9 : 1 })}>
      <View style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={24} color="#fff" /></View>
      <View style={{ flex: 1 }}><T style={{ fontSize: 15.5, fontWeight: '700', color: C.navy }}>{title}</T><T v="small">{sub}</T></View>
    </Pressable>
  );
}

export function SplashScreen() {
  const ins = useSafeAreaInsets();
  const { go } = useGo();
  const { fs, short } = useR();
  const quick = useApp((s) => s.quickLogin);
  const reset = useReg((s) => s.reset);
  return (
    <View style={{ flex: 1, backgroundColor: C.navy }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 22, paddingTop: ins.top + 20, paddingBottom: ins.bottom + 16 }}>
        <View style={{ width: '100%', maxWidth: 340, alignItems: 'center' }}>
          <View style={{ width: short ? 100 : 124, height: short ? 100 : 124, borderRadius: 62, backgroundColor: '#fff', padding: 4, marginBottom: 26, borderWidth: 5, borderColor: 'rgba(255,255,255,.35)', shadowColor: '#000', shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 10 }}>
            <Image source={LOGO_BBC} style={{ flex: 1, borderRadius: 60 }} contentFit="cover" />
          </View>
          <T color="#fff" style={{ fontSize: fs(44), fontWeight: '800', letterSpacing: 6, lineHeight: fs(54) }}>BBC</T>
          <T color="#fff" style={{ fontSize: fs(16.5), fontWeight: '700', marginTop: 12 }}>{APP_FULL_NAME}</T>
          <T color="#DCE6FA" center lines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={{ fontSize: fs(13.5), marginTop: 10, marginBottom: 22, letterSpacing: 0.3, alignSelf: 'stretch' }}>{TAGLINE}</T>
          {SHOW_DEMO_LOGINS ? (
            <View style={{ width: '100%', gap: 10 }}>
              <DemoBtn icon="user" color="#1A5AD6" title="Enter as Member" sub="Kumaravel · one tap, no typing" onPress={() => quick('member')} />
              <DemoBtn icon="shield" color="#7A3FD0" title="Enter as BBC Skin Admin" sub="Full admin access · one tap" onPress={() => quick('admin')} />
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 10, width: '100%', marginTop: 14 }}>
            {[['Log in', () => go('Login')], ['Create account', () => { reset(false); go('Register'); }]].map(([t, f]: any) => (
              <Pressable key={t} onPress={f} style={({ pressed }) => ({ flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 22, borderWidth: 1.5, borderColor: 'rgba(255,255,255,.7)', backgroundColor: pressed ? 'rgba(255,255,255,.12)' : 'transparent' })}>
                <T color="#fff" style={{ fontWeight: '700' }}>{t}</T>
              </Pressable>
            ))}
          </View>
          <PoweredBy light />
        </View>
      </ScrollView>
    </View>
  );
}