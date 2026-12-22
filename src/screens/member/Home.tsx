import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { SECTORS, sectorOf } from '../../data/sectors';
import { dfmt, dstr, greet } from '../../lib/format';
import { useR } from '../../lib/responsive';
import { useGo } from '../../navigation/useGo';
import { dleft, peopleOf, pubAnns, unreadOf, upcomingOf, useApp, useMe, visibleOf } from '../../store/app';
import { C } from '../../theme';
import { Header } from '../../ui/Header';
import { Icon, IconName } from '../../ui/Icon';
import { Avatar, Card, Grid, PoweredBy, T } from '../../ui/kit';
import { Screen } from '../../ui/Screen';

export function WelcomeCard({ name, sub, img, big }: { name: string; sub: string; img?: string | number; big?: string }) {
  return (
    <View style={{ borderRadius: 16, backgroundColor: '#0A2A63', overflow: 'hidden', marginBottom: 12 }}>
      <View style={{ position: 'absolute', right: -150, bottom: -314, width: 340, height: 340, borderRadius: 170, borderWidth: 3, borderColor: 'rgba(214,52,170,.8)' }} />
      <View style={{ position: 'absolute', right: -150, bottom: -322, width: 340, height: 340, borderRadius: 170, borderWidth: 8, borderColor: 'rgba(176,36,143,.3)' }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 14, paddingHorizontal: 16 }}>
        <Avatar name={name} img={img} size={img ? 64 : 58} color="#fff" />
        <View style={{ flex: 1, minWidth: 0, borderLeftWidth: 1, borderLeftColor: 'rgba(255,255,255,.3)', paddingLeft: 16 }}>
          <T color="#DCE6FA" v="small">{big || greet()}</T>
          <T color="#fff" lines={1} style={{ fontSize: 19, fontWeight: '800' }}>{name}</T>
          <T color="#DCE6FA" v="small" lines={2}>{sub}</T>
        </View>
      </View>
    </View>
  );
}

export function StatTiles({ items }: { items: { label: string; value: number; colors: [string, string]; icon: IconName; onPress: () => void }[] }) {
  const { sm } = useR();
  return (
    <View style={{ flexDirection: 'row', gap: sm ? 6 : 10, marginBottom: 12, alignItems: 'stretch' }}>
      {items.map((it) => (
        <Pressable key={it.label} onPress={it.onPress} style={{ flex: 1, flexBasis: 0, minWidth: 0 }} accessibilityLabel={`${it.label} ${it.value}`}>
          <LinearGradient colors={it.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 14, paddingHorizontal: sm ? 8 : 10, paddingVertical: 10, height: 78, justifyContent: 'space-between' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <T color="#fff" style={{ fontSize: 27, fontWeight: '800', lineHeight: 30 }}>{it.value}</T>
              <Icon name={it.icon} size={19} color="rgba(255,255,255,.92)" />
            </View>
            <T color="#fff" style={{ fontSize: sm ? 10.5 : 11, fontWeight: '700', lineHeight: 13 }} lines={2}>{it.label}</T>
          </LinearGradient>
        </Pressable>
      ))}
    </View>
  );
}

export function Tile({ icon, label, color, onPress, badge }: { icon: IconName; label: string; color: string; onPress: () => void; badge?: number }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel={label} style={{ alignItems: 'center', gap: 6, flex: 1, minWidth: 0 }}>
      <View>
        <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={23} color="#fff" /></View>
        {badge ? <View style={{ position: 'absolute', top: -3, right: -5, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.magenta, borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 }}><T color="#fff" style={{ fontSize: 10, fontWeight: '800' }}>{badge}</T></View> : null}
      </View>
      <T lines={1} style={{ fontSize: 11.5, fontWeight: '600', color: C.ink }}>{label}</T>
    </Pressable>
  );
}

export function SectionCard({ icon, color, title, link, onLink, children, pad = 12 }: { icon: IconName; color: string; title: string; link?: string; onLink?: () => void; children: React.ReactNode; pad?: number }) {
  return (
    <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: pad, marginBottom: 12, shadowColor: '#0B2B5E', shadowOpacity: 0.09, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={19} color="#fff" /></View>
        <T style={{ flex: 1, fontSize: 15.5, fontWeight: '800', color: C.navy }}>{title}</T>
        {link ? <Pressable hitSlop={8} onPress={onLink}><T style={{ fontSize: 13, fontWeight: '700', color: C.blue }}>{link}</T></Pressable> : null}
      </View>
      {children}
    </View>
  );
}

export function HomeScreen() {
  const { go } = useGo();
  const { cols, cw } = useR();
  const me = useMe()!;
  const members = useApp((s) => s.members);
  const state = useApp();
  const anns = useMemo(() => pubAnns(state), [state.anns]);
  const n = useMemo(() => upcomingOf(state).length, [state.events]);
  const unread = unreadOf(state);
  const people = useMemo(() => peopleOf(state), [members]);
  const vis = useMemo(() => visibleOf(state).filter((m) => m.id !== me.id), [members, me.id]);
  const secs = useMemo(() => SECTORS.map((x) => ({ x, n: vis.filter((m) => sectorOf(m.ind) === x.name).length })).filter((o) => o.n).sort((a, b) => b.n - a.n), [vis]);
  const an = anns[0];
  const d = dleft(me);
  const c3 = Math.min(4, Math.max(2, cols(104, 8, 48)));
  void cw;
  return (
    <Screen header={<Header title="BBC App" sub="Beyond Business Community" home />}>
      <WelcomeCard name={me.name} sub={me.biz} img={me.img} />
      {me.plan?.renewPending ? (
        <Card onPress={() => go('Plan')} accent={C.orange}><T style={{ fontWeight: '700' }}>Renewal payment under verification</T><T v="small">BBC Skin will confirm it shortly.</T></Card>
      ) : d != null && d <= 10 ? (
        <Card onPress={() => go('Plan')} accent={C.magenta}><T style={{ fontWeight: '700' }}>Membership expires in {d} day{d === 1 ? '' : 's'}</T><T v="small">Valid till {dfmt(me.plan!.end!)} · Tap to renew</T></Card>
      ) : null}
      <StatTiles items={[
        { label: 'Members', value: people.length, colors: ['#0B2B5E', '#0E3F8C'], icon: 'users', onPress: () => go('Directory') },
        { label: 'Upcoming Events', value: n, colors: ['#C02A93', '#A61E86'], icon: 'cal', onPress: () => go('Events') },
        { label: 'New Alerts', value: unread, colors: ['#FF9416', '#EC7A0C'], icon: 'mega', onPress: () => go('Notifications') },
      ]} />
      <View style={{ backgroundColor: '#fff', borderRadius: 16, paddingVertical: 16, paddingHorizontal: 8, marginBottom: 12, shadowColor: '#0B2B5E', shadowOpacity: 0.09, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
        <View style={{ flexDirection: 'row' }}>
          <Tile icon="mega" label="Updates" color={C.orange} onPress={() => go('Announcements')} />
          <Tile icon="bell" label="Notifications" color={C.rose} onPress={() => go('Notifications')} badge={unread} />
          <Tile icon="cal" label="Events" color="#C957B0" onPress={() => go('Events')} />
          <Tile icon="book" label="Learning" color={C.amber} onPress={() => go('Learning')} />
        </View>
      </View>
      {secs.length ? (
        <SectionCard icon="grid" color="#D6246E" title="Business Categories">
          <Grid cols={c3} gap={8}>
            {secs.map(({ x, n: cnt }) => (
              <Pressable key={x.name} onPress={() => go('Directory', { sect: x.name })} style={{ backgroundColor: x.bg, borderRadius: 12, paddingVertical: 11, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', gap: 4, height: 84 }}>
                <Icon name={x.icon} size={20} color={x.color} />
                <T center style={{ fontSize: 11, fontWeight: '700', color: '#101828', lineHeight: 14 }} lines={2}>{x.name}</T>
                <T style={{ fontSize: 10, color: '#475467' }} center lines={1}>({cnt} Member{cnt === 1 ? '' : 's'})</T>
              </Pressable>
            ))}
          </Grid>
        </SectionCard>
      ) : null}
      {an ? (
        <SectionCard icon="mega" color={C.orange} title="Latest Announcement" link="See all" onLink={() => go('Announcements')}>
          <T style={{ fontWeight: '700', fontSize: 14 }}>{an.t}</T>
          <T v="small" style={{ marginVertical: 4 }}>{an.b}</T>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}><View style={{ backgroundColor: C.navy, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 2 }}><T color="#fff" v="tiny" bold>BBC Skin</T></View><T v="tiny">{dstr(an.d)}</T></View>
        </SectionCard>
      ) : null}
      <PoweredBy />
    </Screen>
  );
}