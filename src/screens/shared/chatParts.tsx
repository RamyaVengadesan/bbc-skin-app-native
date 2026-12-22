import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, PanResponder, Pressable, Text, View } from 'react-native';
import { fmt, tm } from '../../lib/format';
import { imgSrc } from '../../lib/img';
import { useR } from '../../lib/responsive';
import { getMember, groupMembers, isAdmin, isOnline, useApp } from '../../store/app';
import { C } from '../../theme';
import type { Msg } from '../../types';
import { Icon } from '../../ui/Icon';
import { Avatar, Tag, T } from '../../ui/kit';

export const REACT = ['👍', '❤️', '😂', '🙏', '🎉'];
export const EMO = ['😀', '😂', '😍', '🙏', '👍', '👏', '🎉', '🔥', '💼', '🤝', '✅', '📣', '❤️', '😊', '🙌', '💡'];
const nameColor = (_id: number) => '#2E7D32';

export function MentionText({ text, color = C.ink }: { text: string; color?: string }) {
  const { fs } = useR();
  const parts = text.split(/(@[A-Z][a-zA-Z]+(?: [A-Z][a-zA-Z]+)?|https?:\/\/\S+|www\.\S+)/g);
  return (
    <Text maxFontSizeMultiplier={1.25} style={{ fontSize: fs(15), color, lineHeight: fs(21) }}>
      {parts.map((p, i) => {
        if (/^@[A-Z]/.test(p)) return <Text key={i} style={{ color: C.blue, fontWeight: '600' }}>{p}</Text>;
        if (/^(https?:\/\/|www\.)/.test(p)) return <Text key={i} onPress={() => Linking.openURL(p.startsWith('http') ? p : 'https://' + p).catch(() => {})} style={{ color: C.blue, textDecorationLine: 'underline' }}>{p}</Text>;
        return p;
      })}
    </Text>
  );
}

function VoiceNote({ m }: { m: Msg }) {
  const [p, setP] = useState(-1);
  const bars = useRef(Array.from({ length: 30 }, (_, i) => 5 + ((m.id * 7 + i * 13) % 19))).current;
  const timer = useRef<any>(null);
  useEffect(() => () => clearInterval(timer.current), []);
  const play = () => {
    clearInterval(timer.current); let k = 0; setP(0);
    timer.current = setInterval(() => { k++; if (k >= bars.length) { clearInterval(timer.current); setP(-1); } else setP(k); }, Math.max(60, ((m.vn || 1) * 1000) / bars.length));
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minWidth: 190, paddingVertical: 2 }}>
      <Pressable onPress={play} accessibilityLabel="Play voice note" style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}><Icon name="play" size={14} color="#fff" /></Pressable>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2, height: 26, flex: 1 }}>{bars.map((h, i) => <View key={i} style={{ width: 3, height: h, borderRadius: 2, backgroundColor: i <= p ? C.navy : '#9AA9C2' }} />)}</View>
      <T v="tiny">0:{String(m.vn || 0).padStart(2, '0')}</T>
    </View>
  );
}

function PollView({ m }: { m: Msg }) {
  const vote = useApp((s) => s.vote);
  const me = useApp((s) => s.session);
  const tot = m.poll!.o.reduce((a, o) => a + o.v.length, 0);
  return (
    <View style={{ minWidth: 220 }}>
      <T style={{ fontWeight: '700' }}>📊 {m.poll!.q}</T><T v="tiny" style={{ marginBottom: 6 }}>Select one</T>
      {m.poll!.o.map((o, i) => (
        <Pressable key={i} onPress={() => vote(m.id, i)} style={{ borderWidth: 1, borderColor: o.v.includes(me!) ? C.navy : C.line, borderRadius: 10, padding: 9, marginBottom: 4, overflow: 'hidden', flexDirection: 'row', gap: 8, backgroundColor: '#fff' }}>
          <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${tot ? Math.round((o.v.length / tot) * 100) : 0}%`, backgroundColor: '#DCE7F8' }} />
          <T style={{ flex: 1 }}>{o.t}</T><T style={{ fontWeight: '700' }}>{o.v.length}</T>
        </Pressable>
      ))}
    </View>
  );
}

export interface BubbleProps {
  m: Msg; prev?: Msg; newDay: boolean; selected: boolean; flash?: boolean;
  onSelect: () => void; onReply: () => void; onOpenImage: (src: any) => void; onJump: (id: number) => void;
  actions: { icon: any; label: string; onPress: () => void }[];
}

export function Bubble({ m, prev, newDay, selected, flash, onSelect, onReply, onOpenImage, onJump, actions }: BubbleProps) {
  const { cw } = useR();
  const imgW = Math.max(160, Math.min(278, Math.floor(cw * 0.86) - 40));
  const state = useApp();
  const react = useApp((s) => s.react);
  const s = getMember(state, m.by);
  const mine = m.by === state.session;
  const isA = s?.role === 'BBC Skin Admin';
  const same = !newDay && !!prev && prev.by === m.by && m.ts - prev.ts < 3e5 && !m.fw;
  const q = m.rp ? state.msgs.find((y) => y.id === m.rp) : undefined;
  const re = Object.entries(m.re || {}).filter(([, a]) => a.length);
  const tx = useRef(new Animated.Value(0)).current;
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dx > 12 && Math.abs(g.dy) < 12,
    onPanResponderMove: (_, g) => tx.setValue(Math.max(0, Math.min(70, g.dx))),
    onPanResponderRelease: (_, g) => { if (g.dx > 60) onReply(); Animated.spring(tx, { toValue: 0, useNativeDriver: true }).start(); },
    onPanResponderTerminate: () => Animated.spring(tx, { toValue: 0, useNativeDriver: true }).start(),
  })).current;
  const img = imgSrc(m.img);
  return (
    <View style={{ marginBottom: same ? 1 : 5 }}>
      <Animated.View {...pan.panHandlers} style={{ flexDirection: mine ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 6, transform: [{ translateX: tx }] }}>
        {mine ? null : same ? <View style={{ width: 30 }} /> : <Pressable onPress={() => {}}><Avatar name={s?.name || 'M'} img={s?.img} size={30} online={isOnline(state, s)} /></Pressable>}
        <View style={{ maxWidth: '86%', alignItems: mine ? 'flex-end' : 'flex-start' }}>
          <Pressable onPress={onSelect} onLongPress={onSelect} delayLongPress={280} style={{ backgroundColor: flash ? '#FFF1B8' : mine ? C.bubbleMe : '#fff', borderRadius: 14, borderTopLeftRadius: !mine && !same ? 4 : 14, borderTopRightRadius: mine && !same ? 4 : 14, paddingHorizontal: 9, paddingTop: 6, paddingBottom: 4, borderWidth: selected ? 2 : 0, borderColor: C.navy, shadowColor: '#101828', shadowOpacity: 0.12, shadowRadius: 1, shadowOffset: { width: 0, height: 1 }, elevation: 1 }}>
            {mine || same ? null : <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 1 }}><T style={{ fontSize: 12.5, fontWeight: '700', color: nameColor(m.by) }}>{s?.name || 'Member'}</T>{isA ? <View style={{ backgroundColor: C.magenta, borderRadius: 8, paddingHorizontal: 6 }}><Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>BBC SKIN</Text></View> : null}</View>}
            {m.fw ? <T v="tiny" style={{ fontStyle: 'italic' }}>↪ Forwarded from {m.fw}</T> : null}
            {q ? <Pressable onPress={() => onJump(q.id)} style={{ backgroundColor: 'rgba(11,43,94,.08)', borderLeftWidth: 3, borderLeftColor: C.navy, borderRadius: 6, padding: 5, marginVertical: 2 }}><T style={{ color: C.navy, fontWeight: '700', fontSize: 12.5 }}>{getMember(state, q.by)?.name || 'Member'}</T><T v="small" lines={2}>{(q.tx || (q.vn ? 'Voice message' : 'Photo')).slice(0, 70)}</T></Pressable> : null}
            {m.ty !== 'Message' ? <T style={{ fontSize: 11.5, fontWeight: '700', color: C.navy, marginBottom: 2 }}>{m.ty === 'Opportunity' ? '💼 Opportunity' : '📣 Activity'}</T> : null}
            {img ? <Pressable onPress={() => onOpenImage(img)}><Image source={img} style={{ width: imgW, height: imgW, borderRadius: 10, marginVertical: 3 }} contentFit="cover" transition={120} /></Pressable> : null}
            {m.vn ? <VoiceNote m={m} /> : null}
            {m.poll ? <PollView m={m} /> : null}
            {m.tx ? <MentionText text={m.tx} /> : null}
            {(m.att || []).map((a) => <View key={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.sky, borderRadius: 9, padding: 6, marginTop: 4 }}><Icon name="file" size={14} color={C.navy} /><T v="small" color={C.navy} lines={1} style={{ flexShrink: 1 }}>{a}</T></View>)}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 3, marginTop: 2 }}>
              {m.sr ? <T v="tiny">★</T> : null}{m.ed ? <T v="tiny">edited ·</T> : null}<T v="tiny" color="#6B7B8F">{tm(m.ts)}</T>{mine ? <T v="tiny" color="#1A8CFF" bold>✓✓</T> : null}
            </View>
          </Pressable>
          {re.length ? <View style={{ flexDirection: 'row', gap: 4, marginTop: -4, marginHorizontal: 6 }}>{re.map(([e, a]) => <Pressable key={e} onPress={() => react(m.id, e)} style={{ backgroundColor: a.includes(state.session!) ? C.sky : '#fff', borderWidth: 1, borderColor: a.includes(state.session!) ? C.navy : C.line, borderRadius: 12, paddingHorizontal: 7, paddingVertical: 1 }}><Text style={{ fontSize: 12.5 }}>{e} {a.length}</Text></Pressable>)}</View> : null}
          {selected ? (
            <>
              <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderRadius: 22, paddingHorizontal: 8, paddingVertical: 4, marginTop: 4, elevation: 3, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6 }}>{REACT.map((e) => <Pressable key={e} onPress={() => { react(m.id, e); onSelect(); }} style={{ paddingHorizontal: 5, paddingVertical: 2 }}><Text style={{ fontSize: 21 }}>{e}</Text></Pressable>)}</View>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 5, justifyContent: mine ? 'flex-end' : 'flex-start' }}>
                {actions.map((a) => <Pressable key={a.label} onPress={a.onPress} style={{ backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 11, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 4, elevation: 1 }}><Icon name={a.icon} size={13} color={C.navy} /><T style={{ fontSize: 12.5, color: C.navy }}>{a.label}</T></Pressable>)}
              </View>
            </>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
}

export { fmt };