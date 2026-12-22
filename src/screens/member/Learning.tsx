import { useRoute } from '@react-navigation/native';
import * as Linking from 'expo-linking';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { dstr, fsz } from '../../lib/format';
import { useGo } from '../../navigation/useGo';
import { pubAnns, useApp } from '../../store/app';
import { toast } from '../../store/toast';
import { C } from '../../theme';
import { Header } from '../../ui/Header';
import { Icon } from '../../ui/Icon';
import { Btn, Card, Chips, Empty, Row, SearchBox, T, Tag } from '../../ui/kit';
import { Screen } from '../../ui/Screen';

const COLORS = ['#F08A1F', '#1E7BE8', '#1B57C6', '#7C3AED', '#E11D48'];
export function LearningScreen() {
  const { go } = useGo();
  const res = useApp((s) => s.res);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('All');
  const pub = useMemo(() => res.filter((r) => r.status === 'published'), [res]);
  const cats = ['All', ...Array.from(new Set(pub.map((r) => r.cat)))];
  const list = pub.filter((r) => (cat === 'All' || r.cat === cat) && (!q || (r.t + r.d).toLowerCase().includes(q.toLowerCase())));
  return (
    <Screen header={<Header title="Learning" sub="Resources from BBC Skin" />}>
      <SearchBox value={q} onChangeText={setQ} placeholder="Search resources" />
      <Chips value={cat} onChange={setCat} items={cats.map((c) => ({ v: c, label: c }))} />
      {list.length ? list.map((r, i) => (
        <Card key={r.id} onPress={() => go('Resource', { id: r.id })}>
          <Row><View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS[i % 5], alignItems: 'center', justifyContent: 'center' }}><Icon name={r.ty === 'Video' ? 'video' : r.ty === 'Course' ? 'book' : 'file'} size={22} color="#fff" /></View><View style={{ flex: 1, minWidth: 0 }}><T style={{ fontWeight: '700' }} lines={2}>{r.t}</T><T v="small">{r.ty} · {r.cat}</T></View><Icon name="chev" size={18} color={C.mut} /></Row>
        </Card>
      )) : <Empty>No resources found.</Empty>}
    </Screen>
  );
}

export function ResourceScreen() {
  const id = useRoute<any>().params?.id;
  const r = useApp((s) => s.res.find((x) => x.id === id));
  if (!r) return <Screen header={<Header title="Resource" back />}><Empty>Resource not found.</Empty></Screen>;
  return (
    <Screen header={<Header title="Resource" back />}>
      <Card>
        <Row gap={6} style={{ flexWrap: 'wrap' }}><Tag>{r.ty}</Tag><Tag>{r.cat}</Tag></Row>
        <T v="h2" style={{ marginVertical: 8 }}>{r.t}</T><T>{r.d}</T>
      </Card>
      {r.file ? (
        <>
          <Card><Row><Icon name="file" size={22} color={C.navy} /><View style={{ flex: 1 }}><T style={{ fontWeight: '700' }} lines={2}>{r.file.name}</T><T v="small">{fsz(r.file.size)}</T></View></Row></Card>
          <Btn title="Open file" icon="download" onPress={() => Linking.openURL(r.file!.uri).catch(() => toast('No app found to open this file'))} />
        </>
      ) : <Btn title={r.ty === 'Video' ? 'Open video' : 'Open resource'} onPress={() => toast('Demo resource: no external link is connected')} />}
    </Screen>
  );
}

export function AnnouncementsScreen() {
  const state = useApp();
  const list = pubAnns(state);
  return (
    <Screen header={<Header title="Announcements" sub="Published by BBC Skin only" back />}>
      {list.length ? list.map((a) => (
        <Card key={a.id} accent={C.magenta}><T style={{ fontWeight: '700' }}>{a.t}</T><T style={{ marginTop: 4 }}>{a.b}</T><Row gap={8} style={{ marginTop: 8 }}><Tag kind="o">BBC Skin</Tag><T v="tiny">{dstr(a.d)}</T></Row></Card>
      )) : <Empty>No announcements yet.</Empty>}
    </Screen>
  );
}
