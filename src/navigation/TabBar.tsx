import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useR } from '../lib/responsive';
import { isAdmin, isPend, useApp } from '../store/app';
import { C } from '../theme';
import { Icon, IconName } from '../ui/Icon';
import { Badge, T } from '../ui/kit';
import { useKeyboardOpen } from '../ui/KbAvoid';

interface Item { route: string; label: string; icon: IconName; badge?: number }

export function TabBar({ state, navigation }: BottomTabBarProps) {
  const ins = useSafeAreaInsets();
  const kb = useKeyboardOpen();
  const { fs, tablet, short: compact } = useR();
  const admin = useApp(isAdmin);
  const pend = useApp((s) => s.members.filter((m) => m.role !== 'BBC Skin Admin' && isPend(m)).length);
  const items: Item[] = admin
    ? [{ route: 'AdminHome', label: 'Home', icon: 'home' }, { route: 'Approvals', label: 'Approvals', icon: 'check', badge: pend }, { route: 'Community', label: 'Community', icon: 'chat' }, { route: 'AdminMembers', label: 'Members', icon: 'users' }, { route: 'Updates', label: 'Updates', icon: 'mega' }]
    : [{ route: 'Home', label: 'Home', icon: 'home' }, { route: 'Community', label: 'Community', icon: 'chat' }, { route: 'Directory', label: 'Members', icon: 'users' }, { route: 'Events', label: 'Events', icon: 'cal' }, { route: 'MyProfile', label: 'Profile', icon: 'user' }];
  const cur = state.routes[state.index]?.name;
  if (kb) return null;
  return (
    <View style={{ backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: C.line, paddingBottom: ins.bottom, paddingTop: compact ? 0 : 4, paddingLeft: ins.left, paddingRight: ins.right }}>
      <View style={{ flexDirection: 'row', alignSelf: 'center', width: '100%', maxWidth: tablet ? 560 : undefined }}>
        {items.map((it) => {
          const on = it.route === cur;
          return (
            <Pressable key={it.route} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={it.label}
              onPress={() => (it.route === 'Community' ? (navigation as any).getParent()?.navigate('Community') : navigation.navigate(it.route as never))}
              style={{ flex: 1, alignItems: 'center', paddingVertical: compact ? 2 : 6, gap: compact ? 0 : 3 }} android_ripple={{ color: '#0B2B5E14', borderless: true }}>
              <View style={{ paddingHorizontal: compact ? 14 : 16, paddingVertical: compact ? 2 : 4, borderRadius: 14, backgroundColor: on ? C.blueSoft : 'transparent' }}>
                <Icon name={it.icon} size={21} color={on ? C.blue : C.mut} />
                {it.badge ? <Badge n={it.badge} style={{ position: 'absolute', top: -2, right: 2 }} /> : null}
              </View>
              <T lines={1} style={{ fontSize: compact ? 9.5 : fs(10.5), color: on ? C.navy : C.mut, fontWeight: on ? '700' : '500' }}>{it.label}</T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}