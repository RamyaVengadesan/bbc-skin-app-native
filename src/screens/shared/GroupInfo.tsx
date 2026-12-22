import { useRoute } from '@react-navigation/native';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { fmt } from '../../lib/format';
import { LOGO_BBC, imgSrc } from '../../lib/img';
import { useGo } from '../../navigation/useGo';
import { groupMembers, isAdmin, isOnline, useApp } from '../../store/app';
import { C } from '../../theme';
import { Header } from '../../ui/Header';
import { Icon } from '../../ui/Icon';
import { Avatar, Btn, Card, Chips, Grid, H3, Pic, Row, T, Tag } from '../../ui/kit';
import { Screen } from '../../ui/Screen';

export function GroupInfoScreen() {
  const route = useRoute<any>();
  const { go } = useGo();
  const state = useApp();
  const admin = isAdmin(state);
  const [t, setT] = useState<'media' | 'docs' | 'links' | 'opps'>(route.params?.tab || 'media');
  const ps = groupMembers(state).filter((m) => admin || m.id !== state.session).sort((a, b) => Number(isOnline(state, b)) - Number(isOnline(state, a)) || a.name.localeCompare(b.name));
  const M = state.msgs;
  const media = M.filter((x) => x.img).reverse();
  const docs: [string, Msg0][] = []; const links: [string, Msg0][] = [];
  M.forEach((x) => { (x.att || []).forEach((a) => docs.push([a, x])); ((x.tx || '').match(/https?:\/\/\S+|www\.\S+/g) || []).forEach((u) => links.push([u, x])); });
  const opps = M.filter((x) => x.ty === 'Opportunity').reverse();
  const who = (x: Msg0) => state.members.find((m) => m.id === x.by)?.name || 'Member';
  const online = ps.filter((m) => isOnline(state, m)).length;
  const emp = (s: string) => <T v="small" center style={{ padding: 22 }}>{s}</T>;
  return (
    <Screen header={<Header title="Group info" back />}>
      <Card style={{ alignItems: 'center' }}>
        <Image source={LOGO_BBC} style={{ width: 84, height: 84, borderRadius: 42, marginBottom: 8 }} />
        <T v="h2">BBC Community</T><T v="small">Group · {ps.length} members · <T v="small" color="#1E9E57" bold>{online} online</T></T>
        <Row gap={8} style={{ marginTop: 10 }}><View style={{ flex: 1 }}><Btn title="Post opportunity" icon="bulb" small full={false} style={{ alignSelf: 'stretch' }} onPress={() => go('Community')} /></View><View style={{ flex: 1 }}><Btn title="Share media" v="outline" icon="img" small style={{ alignSelf: 'stretch' }} onPress={() => go('Community')} /></View></Row>
      </Card>
      <Card><T style={{ fontWeight: '700' }}>About this group</T><T v="small" color={C.ink} style={{ marginTop: 4 }}>One common space for approved BBC members to share thoughts, opportunities and activities. There are no private chats. Announcements and official events are published only by BBC Skin admins.</T></Card>
      <H3>Media, docs and opportunities</H3>
      <Card>
        <Chips value={t} onChange={setT} items={[{ v: 'media', label: `Media ${media.length}` }, { v: 'docs', label: `Docs ${docs.length}` }, { v: 'links', label: `Links ${links.length}` }, { v: 'opps', label: `Opportunities ${opps.length}` }]} />
        {t === 'media' ? (media.length ? <Grid cols={3} gap={4}>{media.map((x) => <Pic key={x.id} source={imgSrc(x.img)} ratio={1} radius={6} />)}</Grid> : emp('No photos shared yet. Photos you send in the chat appear here.')) : null}
        {t === 'docs' ? (docs.length ? docs.reverse().map(([a, x], i) => <Row key={i} style={{ paddingVertical: 9, borderTopWidth: 1, borderTopColor: C.line }}><View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: C.sky, alignItems: 'center', justifyContent: 'center' }}><Icon name="file" size={18} color={C.navy} /></View><View style={{ flex: 1 }}><T style={{ fontWeight: '700', fontSize: 14 }} lines={2}>{a}</T><T v="tiny">{who(x)} · {fmt(x.ts)}</T></View></Row>) : emp('No documents shared yet.')) : null}
        {t === 'links' ? (links.length ? links.reverse().map(([u, x], i) => <Row key={i} style={{ paddingVertical: 9, borderTopWidth: 1, borderTopColor: C.line }}><View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: C.sky, alignItems: 'center', justifyContent: 'center' }}><Icon name="link" size={18} color={C.navy} /></View><View style={{ flex: 1 }}><T style={{ fontWeight: '700', fontSize: 13.5, color: C.blue }} lines={2}>{u}</T><T v="tiny">{who(x)} · {fmt(x.ts)}</T></View></Row>) : emp('No links shared yet.')) : null}
        {t === 'opps' ? (opps.length ? opps.map((x) => { const a = state.members.find((m) => m.id === x.by); return <View key={x.id} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 10 }}><Row>{a ? <Avatar name={a.name} img={a.img} size={38} /> : null}<View style={{ flex: 1 }}><T style={{ fontWeight: '700' }}>{who(x)}</T><T v="tiny">{a?.biz} · {fmt(x.ts)}</T></View><Tag kind="o">💼 Opportunity</Tag></Row><T style={{ marginVertical: 6 }}>{x.tx}</T><Btn title="View in chat" v="outline" small onPress={() => go('Community')} /></View>; }) : emp('No opportunities posted yet.')) : null}
      </Card>
      <H3>{`${ps.length} members`}</H3>
      <Card pad={4}>
        {ps.map((m) => (
          <Pressable key={m.id} onPress={() => go('Profile', { id: m.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 9 }}>
            <Avatar name={m.name} img={m.img} size={44} online={isOnline(state, m)} />
            <View style={{ flex: 1, minWidth: 0 }}><T style={{ fontWeight: '700' }} lines={1}>{m.name}{m.id === state.session ? ' (You)' : ''}</T><T v="small" lines={1}>{m.desig} · {m.biz}</T></View>
            {m.role === 'BBC Skin Admin' ? <Tag kind="o">Admin</Tag> : null}
          </Pressable>
        ))}
      </Card>
    </Screen>
  );
}
type Msg0 = import('../../types').Msg;