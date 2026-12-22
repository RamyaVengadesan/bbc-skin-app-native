import { Image } from 'expo-image';
import React, { ReactNode, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGo } from '../navigation/useGo';
import { LOGO_BBC } from '../lib/img';
import { useR } from '../lib/responsive';
import { isAdmin, unreadOf, useApp, useMe } from '../store/app';
import { C } from '../theme';
import { Icon, IconName } from './Icon';
import { Avatar, Badge, Sheet, T } from './kit';

export interface MenuItem { icon: IconName; label: string; onPress: () => void; danger?: boolean; badge?: number }

export function HeaderBtn({ icon, onPress, label, badge }: { icon: IconName; onPress: () => void; label: string; badge?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel={label} hitSlop={6} style={({ pressed }) => ({ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? 'rgba(255,255,255,.26)' : 'rgba(255,255,255,.14)' })}>
      <Icon name={icon} size={21} color="#fff" />
      {badge ? <Badge n={badge} style={{ position: 'absolute', top: 2, right: 0, borderWidth: 2, borderColor: C.navy }} /> : null}
    </Pressable>
  );
}

export function Header({ title, sub, back, right, menu, root, home }: { title: string; sub?: string; back?: boolean; right?: ReactNode; menu?: MenuItem[]; root?: boolean; home?: boolean }) {
  const ins = useSafeAreaInsets();
const { fs, xs, short: compact } = useR();  const me = useMe();
  const admin = useApp(isAdmin);
  const unread = useApp(unreadOf);
  const { go, back: goBack, canBack } = useGo();
  const [open, setOpen] = useState(false);
  const showBack = back ?? !home;
  const onBack = root ? () => go(admin ? 'AdminHome' : 'Home') : goBack;
  return (
    <>
      <StatusBar style="light" />
      <View style={{ backgroundColor: C.navy, paddingTop: ins.top + (compact ? 2 : 8), paddingBottom: compact ? 4 : 10, paddingLeft: 12 + ins.left, paddingRight: 12 + ins.right, borderBottomWidth: 3, borderBottomColor: C.magenta, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        {showBack ? <HeaderBtn icon="back" label="Back" onPress={onBack} /> : <Image source={LOGO_BBC} style={{ width: compact ? 34 : 42, height: compact ? 34 : 42, borderRadius: 10, backgroundColor: '#fff' }} contentFit="contain" />}
        <View style={{ flex: 1, minWidth: 0, marginLeft: 2 }}>
          <T lines={1} color="#fff" style={{ fontSize: fs(18), fontWeight: '700', lineHeight: fs(23) }}>{title}</T>
          {sub && !compact ? <T lines={1} color="#DCE6FA" style={{ fontSize: fs(12.5) }}>{sub}</T> : null}
        </View>
        {right}
        {menu?.length ? <HeaderBtn icon="dots" label="More options" onPress={() => setOpen(true)} /> : null}
        <Pressable onPress={() => go(admin ? 'AdminSettings' : 'Notifications')} accessibilityLabel={admin ? 'Settings' : 'Notifications'} style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,.14)', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={admin ? 'cog' : 'bell'} size={19} color="#fff" />
          {!admin && unread ? <Badge n={unread} style={{ position: 'absolute', top: -4, right: -4, borderWidth: 2, borderColor: C.navy }} /> : null}
        </Pressable>
        {me && !xs ? <Pressable onPress={() => go('MyProfile')} accessibilityLabel="My profile"><Avatar name={me.name} img={me.img} size={38} ring color="#fff" /></Pressable> : null}
      </View>
      {menu?.length ? <TopMenu visible={open} onClose={() => setOpen(false)} extra={menu} /> : null}
    </>
  );
}

function TopMenu({ visible, onClose, extra }: { visible: boolean; onClose: () => void; extra?: MenuItem[] }) {
  const { go } = useGo();
  const admin = useApp(isAdmin);
  const me = useMe();
  const unread = useApp(unreadOf);
  const logout = useApp((s) => s.logout);
  const items: (MenuItem | 'hr')[] = [];
  if (extra?.length) { items.push(...extra, 'hr'); }
  items.push({ icon: 'home', label: admin ? 'Dashboard' : 'Home', onPress: () => go(admin ? 'AdminHome' : 'Home') });
  if (admin) items.push(
    { icon: 'check', label: 'Approvals', onPress: () => go('Approvals') }, { icon: 'users', label: 'Members', onPress: () => go('AdminMembers') },
    { icon: 'chat', label: 'Community chat', onPress: () => go('Community') }, { icon: 'mega', label: 'Updates', onPress: () => go('Updates') },
  );
  else items.push(
    { icon: 'chat', label: 'Community chat', onPress: () => go('Community') }, { icon: 'users', label: 'Member directory', onPress: () => go('Directory') },
    { icon: 'cal', label: 'Events', onPress: () => go('Events') }, { icon: 'book', label: 'Learning', onPress: () => go('Learning') },
  );
  items.push('hr', { icon: 'bell', label: 'Notifications', onPress: () => go('Notifications'), badge: unread }, { icon: 'user', label: 'My profile', onPress: () => go('MyProfile') });
  if (!admin && me?.plan) items.push({ icon: 'shield', label: 'My membership', onPress: () => go('Plan') });
  items.push({ icon: 'cog', label: admin ? 'Settings and roles' : 'Settings and privacy', onPress: () => go(admin ? 'AdminSettings' : 'Settings') }, 'hr', { icon: 'out', label: 'Log out', onPress: logout, danger: true });
  return (
    <Sheet visible={visible} onClose={onClose} title="Menu" maxH={0.85}>
      <ScrollView>
        {items.map((it, i) => it === 'hr' ? <View key={'h' + i} style={{ height: 1, backgroundColor: C.line, marginVertical: 4 }} /> : (
          <Pressable key={it.label + i} onPress={() => { onClose(); setTimeout(it.onPress, 120); }} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 18, paddingVertical: 13, backgroundColor: pressed ? C.blueSoft : '#fff' })}>
            <Icon name={it.icon} size={20} color={it.danger ? C.err : C.navy} />
            <T style={{ flex: 1, color: it.danger ? C.err : C.ink, fontWeight: '600' }}>{it.label}</T>
            {it.badge ? <Badge n={it.badge} /> : null}
          </Pressable>
        ))}
      </ScrollView>
    </Sheet>
  );
}