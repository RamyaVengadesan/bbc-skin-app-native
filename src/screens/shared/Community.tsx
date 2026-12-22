import { useRoute } from '@react-navigation/native';
import * as ExpoClipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, FlatList, Keyboard, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MAX_MESSAGE_LENGTH } from '../../config';
import { dayLabel, fmt } from '../../lib/format';
import { LOGO_BBC } from '../../lib/img';
import { pickDocument, pickImage, takePhoto } from '../../lib/pick';
import { useR } from '../../lib/responsive';
import { useGo } from '../../navigation/useGo';
import { getMember, groupMembers, isAdmin, isOnline, peopleOf, pubAnns, useApp } from '../../store/app';
import { toast } from '../../store/toast';
import { C } from '../../theme';
import type { Msg, MsgType } from '../../types';
import { Icon } from '../../ui/Icon';
import { Avatar, T } from '../../ui/kit';
import { Sheet } from '../../ui/kit';
import { confirmDlg, formDlg } from '../../ui/dialogs';
import { Bubble, EMO } from './chatParts';
import { KbAvoid, useKeyboardOpen } from '../../ui/KbAvoid';

export function CommunityScreen() {
  const route = useRoute<any>();
  const { back, go } = useGo();
  const ins = useSafeAreaInsets();
  const kbOpen = useKeyboardOpen();
  const { fs, tablet } = useR();
  const state = useApp();
  const { sendMsg, editMsg, deleteMsg, star, report, forward, autoReply, modRemove } = state;
  const admin = isAdmin(state);
  const me = state.session!;
  const list = useRef<FlatList>(null);
  const near = useRef(true);
  const [text, setText] = useState(route.params?.mention ? `@${route.params.mention} ` : '');
  const [sel, setSel] = useState(0);
  const [rp, setRp] = useState(0);
  const [ed, setEd] = useState(0);
  const [tray, setTray] = useState(false);
  const [emo, setEmo] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState('');
  const [ty, setTy] = useState<MsgType>('Message');
  const [att, setAtt] = useState<string[]>([]);
  const [pimg, setPimg] = useState('');
  const [rec, setRec] = useState(0);
  const [recS, setRecS] = useState(0);
  const [showJump, setShowJump] = useState(false);
  const [viewer, setViewer] = useState<any>(null);
  const [menu, setMenu] = useState(false);
  const [flash, setFlash] = useState(0);
  const a0 = pubAnns(state)[0];

  const msgs = useMemo(() => (q.trim() ? state.msgs.filter((x) => ((x.tx || '') + (getMember(state, x.by)?.name || '')).toLowerCase().includes(q.toLowerCase())) : state.msgs), [state.msgs, q, state.members]);
  const online = groupMembers(state).filter((m) => isOnline(state, m)).length;
  const names = groupMembers(state).map((m) => m.name.split(' ')[0]).join(', ');
  const mentionQ = (text.match(/@(\w*)$/) || [])[1];
  const mentions = mentionQ !== undefined ? groupMembers(state).filter((p) => p.id !== me && p.name.toLowerCase().includes(mentionQ.toLowerCase())).slice(0, 5) : [];

  useEffect(() => { if (kbOpen) setTimeout(() => list.current?.scrollToEnd({ animated: true }), 150); }, [kbOpen]);
  useEffect(() => { if (near.current) setTimeout(() => list.current?.scrollToEnd({ animated: true }), 60); }, [state.msgs.length, state.typing]);
  useEffect(() => { if (!rec) return; const t = setInterval(() => { const s = Math.floor((Date.now() - rec) / 1000); setRecS(s); if (s >= 120) stopRec(); }, 400); return () => clearInterval(t); }, [rec]);
  // simulated "someone is typing" activity
  useEffect(() => {
    const t = setInterval(() => {
      const s = useApp.getState();
      if (s.typing || Math.random() > 0.5) return;
      const c = groupMembers(s).filter((x) => x.id !== s.session && isOnline(s, x));
      if (!c.length) return;
      const w = c[Math.floor(Math.random() * c.length)], my = s.session;
      s.setTyping({ by: w.id, name: w.name.split(' ')[0] });
      setTimeout(() => { if (useApp.getState().session === my) useApp.getState().setTyping(null); }, 2800);
    }, 12000);
    return () => clearInterval(t);
  }, []);

  // Android back closes the tray / emoji panel / selection / search first, like WhatsApp
  useEffect(() => {
    const h = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tray || emo) { setTray(false); setEmo(false); return true; }
      if (sel) { setSel(0); return true; }
      if (search) { setSearch(false); setQ(''); return true; }
      if (rp || ed) { setRp(0); if (ed) { setEd(0); setText(''); } return true; }
      return false;
    });
    return () => h.remove();
  }, [tray, emo, sel, search, rp, ed]);
  const toggleTray = (which: 'tray' | 'emo') => {
    const opening = which === 'tray' ? !tray : !emo;
    Keyboard.dismiss();
    setTray(which === 'tray' && opening); setEmo(which === 'emo' && opening);
    if (opening) setTimeout(() => list.current?.scrollToEnd({ animated: true }), 120);
  };
  const jump = (id: number) => {
    const i = msgs.findIndex((x) => x.id === id);
    if (i < 0) return toast('Original message not found');
    near.current = false;
    list.current?.scrollToIndex({ index: i, viewPosition: 0.35, animated: true });
    setFlash(id); setTimeout(() => setFlash(0), 1400);
  };
  const clearComposer = () => { setText(''); setRp(0); setTy('Message'); setAtt([]); setPimg(''); setTray(false); setEmo(false); setSel(0); setEd(0); };
  const send = () => {
    const t = text.trim();
    if (rec) return stopRec();
    if (!t && !att.length && !pimg && !ed) return startRec();
    if (t.length > MAX_MESSAGE_LENGTH) return toast(`Keep messages under ${MAX_MESSAGE_LENGTH} characters`);
    if (ed) { if (t) editMsg(ed, t); clearComposer(); return; }
    const x = sendMsg({ ty, tx: t, att, img: pimg || undefined, rp: rp || undefined });
    clearComposer();
    if (x) { near.current = true; autoReply(x); }
  };
  const startRec = () => { setRec(Date.now()); setRecS(0); setTray(false); setEmo(false); };
  const stopRec = () => { const sec = Math.max(1, Math.round((Date.now() - rec) / 1000)); setRec(0); sendMsg({ tx: '', vn: sec, rp: rp || undefined }); setRp(0); near.current = true; };
  const cancelRec = () => { setRec(0); };

  const shareLocation = async () => {
    setTray(false);
    try {
      const p = await Location.requestForegroundPermissionsAsync();
      if (p.granted) { const l = await Location.getCurrentPositionAsync({}); sendMsg({ tx: `📍 Location: ${l.coords.latitude.toFixed(4)}, ${l.coords.longitude.toFixed(4)}` }); return; }
    } catch {}
    sendMsg({ tx: '📍 Shared location: ' + (getMember(state, me)?.loc || '') });
  };
  const shareContact = () => { setTray(false); const m = getMember(state, me)!; sendMsg({ tx: `👤 Contact: ${m.name} · ${m.biz} · ${m.phone}` }); };
  const newPoll = async () => {
    setTray(false);
    const r = await formDlg('New poll', [{ key: 'q', label: 'Poll question' }, { key: 'o', label: 'Options, separated by commas (2 to 5)', placeholder: 'Yes, No, Maybe' }], 'Create');
    if (!r) return;
    const o = (r.o || '').split(',').map((x) => x.trim()).filter(Boolean).slice(0, 5);
    if (!r.q?.trim()) return;
    if (o.length < 2) return toast('Add at least 2 options');
    sendMsg({ tx: '', poll: { q: r.q.trim(), o: o.map((t) => ({ t, v: [] })) } });
  };
  const trayItems: [string, any, string, () => void][] = [
    ['Photo', 'img', '#C2275B', async () => { setTray(false); const u = await pickImage(); if (u) setPimg(u); }],
    ['Document', 'file', '#1A5AD6', async () => { setTray(false); const d = await pickDocument(); if (d) setAtt((a) => [...a, d.name]); }],
    ['Camera', 'cam', C.navy, async () => { setTray(false); const u = await takePhoto(); if (u) setPimg(u); }],
    ['Location', 'pin', '#5B5BD6', shareLocation], ['Contact', 'contact', '#127A8C', shareContact], ['Poll', 'poll', '#7A3FD0', newPoll],
    ['Opportunity', 'bulb', '#C26A00', () => { setTy('Opportunity'); setTray(false); }], ['Activity', 'cal', C.magenta, () => { setTy('Activity'); setTray(false); }],
  ];

  const rq = rp ? state.msgs.find((y) => y.id === rp) : undefined;
  const hasInput = !!text.trim() || att.length > 0 || !!pimg || !!ed;
  const menuItems = [
    ['users', 'Group info', () => go('GroupInfo')], ['img', 'Media', () => go('GroupInfo', { tab: 'media' })], ['bulb', 'Opportunities', () => go('GroupInfo', { tab: 'opps' })],
    ['file', 'Docs and links', () => go('GroupInfo', { tab: 'docs' })], ['search', 'Search messages', () => setSearch(true)], ['chev', 'Jump to latest', () => list.current?.scrollToEnd()],
    ['home', admin ? 'Dashboard' : 'Home', () => go(admin ? 'AdminHome' : 'Home')],
  ] as const;

  const renderItem = useCallback(({ item: x, index: i }: { item: Msg; index: number }) => {
    const prev = msgs[i - 1], newDay = !prev || new Date(prev.ts).toDateString() !== new Date(x.ts).toDateString();
    const mine = x.by === me;
    const actions: any[] = [
      { icon: 'reply', label: 'Reply', onPress: () => { setRp(x.id); setSel(0); } },
      { icon: 'fwd', label: 'Forward', onPress: () => { forward(x.id); setSel(0); } },
      { icon: 'copy', label: 'Copy', onPress: async () => { try { await ExpoClipboard.setStringAsync(x.tx || ''); } catch {} toast('Message copied'); setSel(0); } },
    ];
    if (mine && x.tx) actions.push({ icon: 'edit', label: 'Edit', onPress: () => { setEd(x.id); setText(x.tx); setSel(0); toast('Editing message — press send to save'); } });
    actions.push({ icon: 'star', label: x.sr ? 'Unstar' : 'Star', onPress: () => { star(x.id); toast(x.sr ? 'Star removed' : 'Message starred'); setSel(0); } });
    if (mine) actions.push({ icon: 'trash', label: 'Delete', onPress: async () => { if (await confirmDlg('Delete this message?', { danger: true, ok: 'Delete' })) { deleteMsg(x.id); toast('Message deleted'); } setSel(0); } });
    else actions.push({ icon: 'flag', label: 'Report', onPress: () => { report(x.id); toast('Reported to BBC Skin'); setSel(0); } });
    if (admin && !mine) actions.push({ icon: 'ban', label: 'Remove', onPress: async () => { if (await confirmDlg('Remove this message from the community?', { danger: true, ok: 'Remove' })) modRemove(x.id); setSel(0); } });
    return (
      <>
        {newDay ? <View style={{ alignSelf: 'center', backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 3, marginVertical: 10 }}><T v="tiny" bold>{dayLabel(x.ts)}</T></View> : null}
        <Bubble m={x} prev={prev} newDay={newDay} selected={sel === x.id} onSelect={() => setSel(sel === x.id ? 0 : x.id)} onReply={() => { setRp(x.id); toast('Replying…'); }} onOpenImage={setViewer} onJump={jump} flash={flash === x.id} actions={actions} />
      </>
    );
  }, [msgs, sel, flash, me, admin]);

  return (
    <View style={{ flex: 1, backgroundColor: C.chatBg }}>
      <StatusBar style="light" />
      <View style={{ backgroundColor: C.navy, paddingTop: ins.top + 6, paddingBottom: 8, paddingRight: 6 + ins.right, paddingLeft: ins.left, flexDirection: 'row', alignItems: 'center' }}>
        <Pressable onPress={back} hitSlop={8} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><Icon name="back" size={22} color="#fff" /></Pressable>
        <Image source={LOGO_BBC} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', marginRight: 10 }} />
        <Pressable onPress={() => go('GroupInfo')} style={{ flex: 1, minWidth: 0 }}>
          <T color="#fff" lines={1} style={{ fontSize: fs(16.5), fontWeight: '700' }}>BBC Community</T>
          <T color={state.typing ? '#9BE7B6' : 'rgba(255,255,255,.8)'} lines={1} style={{ fontSize: fs(12.5) }}>{state.typing ? `${state.typing.name} is typing…` : `${online} online · ${names}`}</T>
        </Pressable>
        <Pressable onPress={() => { setSearch(!search); setQ(''); }} hitSlop={6} style={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}><Icon name="search" size={20} color="#fff" /></Pressable>
      </View>
      {search ? <View style={{ padding: 6, paddingHorizontal: 10, backgroundColor: C.navy }}><TextInput autoFocus value={q} onChangeText={setQ} placeholder="Search messages" placeholderTextColor="#98A2B3" style={{ backgroundColor: '#fff', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, fontSize: 14.5 }} /></View> : null}
      {a0 ? <Pressable onPress={() => go('Announcements')} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFF6E5', borderBottomWidth: 1, borderBottomColor: '#F0DDB5', paddingHorizontal: 12, paddingVertical: 7 }}><Icon name="mega" size={16} color="#6B4700" /><T style={{ flex: 1, fontSize: 12.5, color: '#6B4700' }} lines={1}><T bold style={{ fontSize: 12.5, color: '#6B4700' }}>BBC Skin</T> · {a0.t}</T><Icon name="chev" size={14} color="#6B4700" /></Pressable> : null}
      <KbAvoid>
        <View style={{ flex: 1, width: '100%', maxWidth: 760, alignSelf: 'center' }}>
          <FlatList ref={list} data={msgs} keyExtractor={(x) => String(x.id)} renderItem={renderItem} extraData={[sel, flash, state.typing, state.msgs]}
            onScrollToIndexFailed={(info) => { list.current?.scrollToOffset({ offset: info.averageItemLength * info.index, animated: true }); setTimeout(() => list.current?.scrollToIndex({ index: info.index, viewPosition: 0.35, animated: true }), 350); }} keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 10, paddingBottom: 6 }} showsVerticalScrollIndicator={false}
            onScroll={(e) => { const { contentOffset: o, contentSize: c, layoutMeasurement: l } = e.nativeEvent; const d = c.height - o.y - l.height; near.current = d < 160; setShowJump(d > 220); }} scrollEventThrottle={100}
            onContentSizeChange={() => { if (near.current) list.current?.scrollToEnd({ animated: false }); }}
            ListHeaderComponent={<View style={{ alignSelf: 'center', backgroundColor: '#FFF6D6', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, marginVertical: 8, maxWidth: '92%' }}><T center style={{ fontSize: 11.5, color: '#6B5300' }}>🔒 One shared group for all approved members. Share thoughts, opportunities and activities here. No private messages. Only BBC Skin admins publish events and announcements.</T></View>}
            ListEmptyComponent={<T v="small" center style={{ padding: 28 }}>No messages yet. Say hello!</T>}
            ListFooterComponent={state.typing ? <View style={{ flexDirection: 'row', gap: 6, alignItems: 'flex-end', marginTop: 4 }}><Avatar name={getMember(state, state.typing.by)?.name || 'M'} img={getMember(state, state.typing.by)?.img} size={30} /><View style={{ backgroundColor: '#fff', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9 }}><T v="tiny" bold>{state.typing.name} is typing…</T></View></View> : undefined} />
          {showJump ? <Pressable onPress={() => list.current?.scrollToEnd()} accessibilityLabel="Jump to latest" style={{ position: 'absolute', right: 12, bottom: 12, width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', elevation: 4 }}><Icon name="chevD" size={20} color={C.navy} /></Pressable> : null}
        </View>
        <View style={{ width: '100%', maxWidth: 760, alignSelf: 'center' }}>
          {mentions.length ? <View style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, marginHorizontal: 8, marginBottom: 4, borderRadius: 12, maxHeight: 160 }}><ScrollView keyboardShouldPersistTaps="handled">{mentions.map((p) => <Pressable key={p.id} onPress={() => setText(text.replace(/@\w*$/, '@' + p.name + ' '))} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 8 }}><Avatar name={p.name} img={p.img} size={26} /><T style={{ fontWeight: '700' }}>{p.name}</T></Pressable>)}</ScrollView></View> : null}
          {rq ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', marginHorizontal: 8, borderTopLeftRadius: 12, borderTopRightRadius: 12, borderLeftWidth: 4, borderLeftColor: C.navy, paddingHorizontal: 10, paddingVertical: 6 }}><T v="small" style={{ flex: 1 }} lines={1}><T bold v="small" color={C.ink}>{getMember(state, rq.by)?.name || 'Member'}</T> · {(rq.tx || 'Photo').slice(0, 60)}</T><Pressable onPress={() => setRp(0)} hitSlop={8}><Icon name="x" size={16} color={C.err} /></Pressable></View> : null}
          {ty !== 'Message' || att.length || pimg ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', marginHorizontal: 8, borderRadius: 12, borderLeftWidth: 4, borderLeftColor: C.navy, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 2 }}>{pimg ? <Image source={{ uri: pimg }} style={{ width: 34, height: 34, borderRadius: 6 }} /> : null}<T v="small" style={{ flex: 1 }} lines={1}>{ty !== 'Message' ? `Posting as ${ty} ` : ''}{att.length ? '📎 ' + att.join(', ') : ''}</T><Pressable onPress={() => { setTy('Message'); setAtt([]); setPimg(''); }} hitSlop={8}><Icon name="x" size={16} color={C.err} /></Pressable></View> : null}
          {emo ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', backgroundColor: '#fff', marginHorizontal: 8, marginBottom: 6, borderRadius: 16, padding: 8 }}>{EMO.map((e) => <Pressable key={e} onPress={() => setText((t) => t + e)} style={{ width: '12.5%', alignItems: 'center', paddingVertical: 5 }}><Text style={{ fontSize: 23 }}>{e}</Text></Pressable>)}</View> : null}
          {tray ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', backgroundColor: '#fff', marginHorizontal: 8, marginBottom: 6, borderRadius: 16, paddingVertical: 14, rowGap: 14 }}>{trayItems.map(([l, ic, col, fn]) => <Pressable key={l} onPress={fn} style={{ width: '25%', alignItems: 'center', gap: 5 }}><View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: col, alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} size={20} color="#fff" /></View><T style={{ fontSize: 12 }}>{l}</T></Pressable>)}</View> : null}
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, paddingLeft: 8 + ins.left, paddingRight: 8 + ins.right, paddingTop: 6, paddingBottom: kbOpen ? 6 : ins.bottom + 6, backgroundColor: C.chatBg }}>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 24, paddingHorizontal: 4, minHeight: 46 }}>
              {rec ? (
                <><View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12 }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#D93A2B' }} /><T style={{ color: '#D93A2B', fontWeight: '700' }}>Recording 0:{String(recS).padStart(2, '0')} — tap send</T></View><Pressable onPress={cancelRec} hitSlop={8} style={{ padding: 10 }}><Icon name="trash" size={19} color={C.mut} /></Pressable></>
              ) : (
                <>
                  <Pressable onPress={() => toggleTray('emo')} hitSlop={6} style={{ padding: 8 }}><Text style={{ fontSize: 21 }}>😊</Text></Pressable>
                  <TextInput value={text} onChangeText={setText} placeholder={ed ? 'Edit message' : 'Message the community'} placeholderTextColor="#98A2B3" multiline maxLength={MAX_MESSAGE_LENGTH + 50} onFocus={() => { setEmo(false); setTray(false); }}
                    style={{ flex: 1, minWidth: 0, maxHeight: 110, paddingVertical: 10, paddingHorizontal: 4, fontSize: fs(15), color: C.ink }} maxFontSizeMultiplier={1.2} />
                  <Pressable onPress={() => toggleTray('tray')} hitSlop={6} style={{ padding: 10 }}><Icon name="clip" size={20} color={C.mut} /></Pressable>
                </>
              )}
            </View>
            <Pressable onPress={send} accessibilityLabel={hasInput || rec ? 'Send' : 'Record voice note'} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: rec ? '#D93A2B' : C.blue, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={hasInput || rec ? 'send' : 'mic'} size={20} color="#fff" />
            </Pressable>
          </View>
        </View>
      </KbAvoid>
      <Sheet visible={menu} onClose={() => setMenu(false)} title="Community">
        {menuItems.map(([ic, l, fn]) => <Pressable key={l} onPress={() => { setMenu(false); setTimeout(fn, 120); }} style={{ flexDirection: 'row', gap: 14, alignItems: 'center', padding: 15, paddingHorizontal: 18, borderTopWidth: 1, borderTopColor: '#EEF0F4' }}><Icon name={ic} size={20} color={C.navy} /><T style={{ fontWeight: '600' }}>{l}</T></Pressable>)}
      </Sheet>
      <Modal visible={!!viewer} transparent animationType="fade" onRequestClose={() => setViewer(null)} statusBarTranslucent><Pressable onPress={() => setViewer(null)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,.94)', justifyContent: 'center' }}>{viewer ? <Image source={viewer} style={{ width: '100%', height: '80%' }} contentFit="contain" /> : null}</Pressable></Modal>
    </View>
  );
}