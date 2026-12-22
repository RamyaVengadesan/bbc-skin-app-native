import { useRoute } from '@react-navigation/native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Modal, PanResponder, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EVENT_ALBUMS } from '../../data/eventPhotos';
import { day2, dstr, mon, today, isUrl } from '../../lib/format';
import { imgSrc } from '../../lib/img';
import { useR } from '../../lib/responsive';
import { useGo } from '../../navigation/useGo';
import { getMember, isAdmin, upcomingOf, useApp } from '../../store/app';
import { C } from '../../theme';
import type { EventItem } from '../../types';
import { Header } from '../../ui/Header';
import { Icon } from '../../ui/Icon';
import { Avatar, Btn, Card, Empty, Grid, H3, Pic, Row, T, Tag, statusTag } from '../../ui/kit';
import { confirmDlg } from '../../ui/dialogs';
import { Screen } from '../../ui/Screen';

function EventCard({ e }: { e: EventItem }) {
  const { go } = useGo();
  const me = useApp((s) => s.session);
  const members = useApp((s) => s.members);
  const past = e.date < today(), going = me != null && e.regs.includes(me);
  const ps = e.regs.map((id) => members.find((m) => m.id === id)).filter(Boolean) as typeof members;
  return (
    <Pressable onPress={() => go('EventDetail', { id: e.id })} style={{ backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#DCE2EE', overflow: 'hidden', marginBottom: 12 }}>
      <View>
        {e.poster ? <Pic source={imgSrc(e.poster)} ratio={16 / 9} style={{ opacity: past ? 0.6 : 1 }} /> : <View style={{ height: 76, backgroundColor: C.navy, alignItems: 'flex-end', justifyContent: 'center', paddingRight: 18 }}><Icon name="cal" size={34} color="rgba(255,255,255,.45)" /></View>}
        <View style={{ position: 'absolute', left: 10, top: 10, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5, alignItems: 'center' }}><T style={{ fontSize: 19, fontWeight: '800', color: C.navy, lineHeight: 22 }}>{day2(e.date)}</T><T style={{ fontSize: 11, fontWeight: '700', color: C.navy, textTransform: 'uppercase' }}>{mon(e.date)}</T></View>
        {going ? <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: '#0F8A5F', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 }}><T color="#fff" v="tiny" bold>✓ Going</T></View> : null}
      </View>
      <View style={{ padding: 12 }}>
        <T style={{ fontSize: 16, fontWeight: '700' }}>{e.t}</T>
        <Row gap={7} style={{ marginTop: 4 }}><Icon name="cal" size={14} color={C.mut} /><T v="small" style={{ flex: 1 }}>{dstr(e.date)}{e.time ? ' · ' + e.time : ''}</T></Row>
        {e.loc || e.mode ? <Row gap={7} style={{ marginTop: 2 }}><Icon name="pin" size={14} color={C.mut} /><T v="small" style={{ flex: 1 }}>{[e.loc, e.mode].filter(Boolean).join(' · ')}</T></Row> : null}
        <Row style={{ justifyContent: 'space-between', marginTop: 10, paddingTop: 9, borderTopWidth: 1, borderTopColor: '#EEF1F7' }}>
          <Row gap={0}>{ps.slice(0, 4).map((m, i) => <View key={m.id} style={{ marginLeft: i ? -8 : 0 }}><Avatar name={m.name} img={m.img} size={24} ring /></View>)}<T v="tiny" style={{ marginLeft: ps.length ? 8 : 0 }}>{ps.length ? ps.length + ' going' : 'Be the first to register'}</T></Row>
          <T color={C.blue} bold style={{ fontSize: 13 }}>{past ? 'View' : 'Details'}</T>
        </Row>
      </View>
    </Pressable>
  );
}

export function AlbumGrid() {
  const { go } = useGo();
  const [w, setW] = useState(0);
  const gap = 10, n = EVENT_ALBUMS.length;
  const half = Math.floor((w - gap) / 2);
  return (
    <View onLayout={(e) => setW(Math.floor(e.nativeEvent.layout.width))}>
      <H3>Event albums</H3>
      {w ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
          {EVENT_ALBUMS.map((a, i) => {
            const wide = i === 0 || (i === n - 1 && (i - 1) % 2 === 0);
            const tw = wide ? w : half, th = wide ? Math.round(w * 0.62) : half;
            return (
              <Pressable key={a.id} onPress={() => go('Album', { id: a.id })} accessibilityLabel={`${a.title}, ${a.photos.length} photos`} style={{ width: tw, height: th, borderRadius: 14, overflow: 'hidden', backgroundColor: '#DCE2EE' }}>
                <Image source={a.photos[0]} style={{ width: tw, height: th }} contentFit="cover" transition={150} />
                <LinearGradient colors={['rgba(5,12,30,0)', 'rgba(5,12,30,.8)']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: 12, paddingTop: 44 }}>
                  <T color="#fff" style={{ fontSize: 15, fontWeight: '800' }}>{a.title}</T><T color="#DCE4F5" v="tiny">{a.photos.length} photos</T>
                </LinearGradient>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

export function EventsScreen() {
  const { go } = useGo();
  const state = useApp();
  const admin = isAdmin(state);
  const up = upcomingOf(state);
  const past = state.events.filter((e) => e.status === 'published' && e.date < today()).sort((a, b) => b.date.localeCompare(a.date));
  const all = [...state.events].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return (
    <Screen header={<Header title="Events" sub={admin ? 'Add and manage events' : up.length || past.length ? 'Published by BBC Skin' : 'Photo albums'} root />}>
      {admin ? (
        <>
          <Btn title="+ Add event" v="accent" onPress={() => go('ContentForm', { kind: 'ev' })} style={{ marginTop: 0 }} />
          {all.length ? <View style={{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, marginTop: 12, overflow: 'hidden' }}>
            {all.map((e, i) => (
              <Pressable key={e.id} onPress={() => go('EventDetail', { id: e.id })} style={{ padding: 12, borderTopWidth: i ? 1 : 0, borderTopColor: C.line, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={{ flex: 1, minWidth: 0 }}><T style={{ fontWeight: '700' }} lines={1}>{e.t}</T><Row gap={6} style={{ marginTop: 3 }}>{statusTag(e.status)}<T v="tiny" style={{ flex: 1 }} lines={1}>{dstr(e.date)} · {e.time} · {e.regs.length} going</T></Row></View>
                <Icon name="chev" size={16} color={C.mut} />
              </Pressable>
            ))}
          </View> : <Empty>No events yet. Tap “Add event” to create one.</Empty>}
        </>
      ) : up.length || past.length ? <>{up.map((e) => <EventCard key={e.id} e={e} />)}{past.length ? <><H3>Past events</H3>{past.map((e) => <EventCard key={e.id} e={e} />)}</> : null}</> : null}
      <AlbumGrid />
    </Screen>
  );
}

export function EventDetailScreen() {
  const id = useRoute<any>().params?.id;
  const { go } = useGo();
  const state = useApp();
  const e = state.events.find((x) => x.id === id);
  const admin = isAdmin(state);
  if (!e) return <Screen header={<Header title="Event details" back />}><Empty>Event not found.</Empty></Screen>;
  const reg = state.session != null && e.regs.includes(state.session), past = e.date < today();
  const ps = e.regs.map((i) => getMember(state, i)).filter(Boolean) as NonNullable<ReturnType<typeof getMember>>[];
  return (
    <Screen header={<Header title="Event details" back />}>
      {e.poster ? <Pic source={imgSrc(e.poster)} ratio={16 / 9} radius={14} style={{ marginBottom: 12 }} /> : null}
      <View style={{ backgroundColor: C.navy, borderRadius: 14, padding: 16, marginBottom: 12, borderBottomWidth: 4, borderBottomColor: C.magenta }}>
        <T color="#C9D5EA" v="small">{e.mode} · Official BBC Skin event</T><T color="#fff" style={{ fontSize: 22, fontWeight: '800', marginVertical: 2 }}>{e.t}</T><T color="#DCE6FA">{dstr(e.date)} · {e.time}</T>
      </View>
      <Card><Row gap={8}><Icon name="pin" size={15} color={C.mut} /><T style={{ flex: 1 }}>{e.loc}</T></Row><T style={{ marginTop: 8 }}>{e.desc}</T></Card>
      {e.gallery?.length ? <><H3>Gallery</H3><Grid cols={3} gap={6}>{e.gallery.map((g, i) => <Pic key={i} source={{ uri: g }} ratio={1} radius={10} />)}</Grid></> : null}
      {e.link && isUrl(e.link) ? <Btn title="Registration link ↗" v="light" onPress={() => Linking.openURL(e.link!)} /> : null}
      {ps.length ? <><H3>{`Going (${ps.length})`}</H3><Card>{ps.map((m) => <Pressable key={m.id} onPress={() => go('Profile', { id: m.id })}><Row style={{ paddingVertical: 6 }}><Avatar name={m.name} img={m.img} size={40} /><View style={{ flex: 1 }}><T style={{ fontWeight: '700' }}>{m.name}</T><T v="small">{m.biz}</T></View></Row></Pressable>)}</Card></> : null}
      {admin ? <Row gap={8}><View style={{ flex: 1 }}><Btn title="Edit" v="light" onPress={() => go('ContentForm', { kind: 'ev', id: e.id })} /></View><View style={{ flex: 1 }}><Btn title={e.status === 'published' ? 'Unpublish' : 'Publish'} v="light" onPress={() => state.togglePublish('ev', e.id)} /></View></Row>
        : past ? <Tag>Event completed</Tag> : <Btn title={reg ? 'Registered ✓' : 'Register for this event'} v={reg ? 'ok' : 'primary'} disabled={reg} onPress={() => state.regEvent(e.id)} />}
    </Screen>
  );
}

/* ----------------------------- Album + lightbox ---------------------------- */
function ZoomImage({ source, w, h, onZoom }: { source: any; w: number; h: number; onZoom: (z: boolean) => void }) {
  const scale = useRef(new Animated.Value(1)).current;
  const tx = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(0)).current;
  const st = useRef({ s: 1, x: 0, y: 0, d0: 0, s0: 1, tap: 0, moved: false, x0: 0, y0: 0 }).current;
  const apply = () => { scale.setValue(st.s); tx.setValue(st.x); ty.setValue(st.y); onZoom(st.s > 1); };
  const dist = (t: any[]) => Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (e) => e.nativeEvent.touches.length === 2 || st.s > 1,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => { st.d0 = 0; st.s0 = st.s; st.x0 = st.x; st.y0 = st.y; },
    onPanResponderMove: (e, g) => {
      const t = e.nativeEvent.touches;
      if (t.length === 2) { if (!st.d0) st.d0 = dist(t as any); st.s = Math.max(1, Math.min(4, st.s0 * (dist(t as any) / st.d0))); }
      else if (st.s > 1) { st.x = st.x0 + g.dx; st.y = st.y0 + g.dy; }
      if (st.s === 1) { st.x = 0; st.y = 0; }
      apply();
    },
  })).current;
  const onTap = () => {
    const now = Date.now();
    if (now - st.tap < 280) { st.s = st.s > 1 ? 1 : 2.5; st.x = 0; st.y = 0; apply(); st.tap = 0; } else st.tap = now;
  };
  return (
    <View style={{ width: w, height: h, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }} {...pan.panHandlers}>
      <Pressable onPress={onTap} style={{ width: w, height: h }}>
        <Animated.View style={{ width: w, height: h, transform: [{ translateX: tx }, { translateY: ty }, { scale }] }}>
          <Image source={source} style={{ width: w, height: h }} contentFit="contain" />
        </Animated.View>
      </Pressable>
    </View>
  );
}

function Lightbox({ album, start, onClose }: { album: (typeof EVENT_ALBUMS)[number]; start: number; onClose: () => void }) {
  const ins = useSafeAreaInsets();
  const { w, h } = useR();
  const [k, setK] = useState(start);
  const [zoomed, setZoomed] = useState(false);
  const list = useRef<FlatList>(null);
  const th = useRef<FlatList>(null);
  useEffect(() => { th.current?.scrollToIndex({ index: k, animated: true, viewPosition: 0.5 }); }, [k]);
  const top = 56 + ins.top, bot = 84 + ins.bottom;
  return (
    <Modal visible animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, backgroundColor: '#0A1F44' }}>
        <View style={{ height: top, paddingTop: ins.top, backgroundColor: C.navy, borderBottomWidth: 2, borderBottomColor: C.magenta, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10 }}>
          <Pressable onPress={onClose} hitSlop={8} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}><Icon name="back" size={22} color="#fff" /></Pressable>
          <View style={{ flex: 1, alignItems: 'center' }}><T color="#fff" style={{ fontWeight: '700' }}>{k + 1} of {album.photos.length}</T><T color="#A9B1C2" v="tiny">{album.title}</T></View>
          <View style={{ width: 44 }} />
        </View>
        <FlatList ref={list} data={album.photos} horizontal pagingEnabled scrollEnabled={!zoomed} showsHorizontalScrollIndicator={false} initialScrollIndex={start}
          getItemLayout={(_, i) => ({ length: w, offset: w * i, index: i })} keyExtractor={(_, i) => String(i)} windowSize={3} initialNumToRender={1} maxToRenderPerBatch={2}
          onMomentumScrollEnd={(e) => setK(Math.round(e.nativeEvent.contentOffset.x / w))}
          renderItem={({ item }) => <ZoomImage source={item} w={w} h={h - top - bot} onZoom={setZoomed} />} style={{ flex: 1 }} />
        <FlatList ref={th} data={album.photos} horizontal showsHorizontalScrollIndicator={false} keyExtractor={(_, i) => 't' + i} style={{ flexGrow: 0, height: bot }} contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: ins.bottom + 10, gap: 6 }}
          onScrollToIndexFailed={() => {}} renderItem={({ item, index }) => (
            <Pressable onPress={() => { setK(index); list.current?.scrollToIndex({ index, animated: false }); }}><Image source={item} style={{ width: 52, height: 52, borderRadius: 8, opacity: index === k ? 1 : 0.5, borderWidth: 2, borderColor: index === k ? '#fff' : 'transparent' }} contentFit="cover" /></Pressable>
          )} />
      </View>
    </Modal>
  );
}

export function AlbumScreen() {
  const id = useRoute<any>().params?.id;
  const a = EVENT_ALBUMS.find((x) => x.id === String(id));
  const [open, setOpen] = useState<number | null>(null);
  const { cw } = useR();
  if (!a) return <Screen header={<Header title="Album" back />}><Empty>Album not found.</Empty></Screen>;
  const size = (Math.min(cw, 620) - 24 - 6) / 3;
  return (
    <Screen header={<Header title={a.title} back />} pad={12}>
      <T v="small" style={{ marginBottom: 10 }}>{a.photos.length} photos · tap to view, swipe for more, double-tap to zoom</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 3 }}>
        {a.photos.map((p, i) => <Pressable key={i} onPress={() => setOpen(i)} accessibilityLabel={`Open photo ${i + 1}`}><Image source={p} style={{ width: size, height: size, borderRadius: 4, backgroundColor: '#DCE2EE' }} contentFit="cover" recyclingKey={a.id + i} /></Pressable>)}
      </View>
      {open != null ? <Lightbox album={a} start={open} onClose={() => setOpen(null)} /> : null}
    </Screen>
  );
}