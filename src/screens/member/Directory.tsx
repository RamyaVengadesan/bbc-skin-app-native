import { useRoute } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { PAGE_SIZE } from '../../config';
import { IND, sectorOf } from '../../data/sectors';
import { agoTxt } from '../../lib/format';
import { useGo } from '../../navigation/useGo';
import { actOf, isAdmin, rcount, scoreOf, useApp, visibleOf } from '../../store/app';
import { C } from '../../theme';
import type { Member } from '../../types';
import { Header } from '../../ui/Header';
import { Icon } from '../../ui/Icon';
import { Avatar, Btn, Chips, Empty, SearchBox, SelectField, T, Tag, statusTag } from '../../ui/kit';
import { Screen } from '../../ui/Screen';

export const ActTag = ({ m }: { m: Member }) => {
  const a = actOf(m);
  if (a === 'na') return null;
  const t = { active: ['Active', 'ok'], sleep: ['Sleep mode', 'w'], least: ['Least active', 'o'], deact: ['Deactivated', 'e'] }[a] as [string, any];
  return <Tag kind={t[1] === 'o' ? 'w' : t[1]}>{t[0]}</Tag>;
};

function Row2({ m, admin, onPress }: { m: Member; admin?: boolean; onPress: () => void }) {
  const rc = admin ? rcount(m) : 0;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, paddingHorizontal: 12, borderTopWidth: 1, borderTopColor: '#EEF0F4', backgroundColor: pressed ? '#F5F7FA' : '#fff' })}>
      <Avatar name={m.name} img={m.img} size={44} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <T style={{ fontWeight: '700' }} lines={1}>{m.name}</T>
        <T v="small" lines={1}>{m.desig} · {m.biz}</T>
        <T v="tiny" lines={1}>{m.loc} · {m.ind}</T>
      </View>
      {admin ? <View style={{ alignItems: 'flex-end', gap: 4 }}>{m.status !== 'approved' ? statusTag(m.status) : null}{rc ? <Tag kind="w">{rc} restricted</Tag> : null}</View> : null}
      <Icon name="chev" size={16} color={C.mut} />
    </Pressable>
  );
}

/** Shared by the member Directory and the admin Members screens */
export function MemberList({ admin }: { admin?: boolean }) {
  const { go } = useGo();
  const route = useRoute<any>();
  const state = useApp();
  const me = state.session;
  const [q, setQ] = useState('');
  const [ind, setInd] = useState('');
  const [sect, setSect] = useState('');
  const [act, setAct] = useState('all');
  const [open, setOpen] = useState(false);
  const [n, setN] = useState(PAGE_SIZE);
  useEffect(() => { if (route.params?.sect) { setSect(route.params.sect); setN(PAGE_SIZE); } }, [route.params?.sect]);
  const src = useMemo(() => (admin ? state.members.filter((m) => m.role !== 'BBC Skin Admin' && m.status === 'approved') : visibleOf(state).filter((m) => m.id !== me)), [state.members, admin, me]);
  const all = useMemo(() => (admin ? state.members.filter((m) => m.role !== 'BBC Skin Admin') : []), [state.members, admin]);
  const list = useMemo(() => {
    const s = q.toLowerCase().trim();
    const base = admin ? all : src;
    return base.filter((m) => (!sect || sectorOf(m.ind) === sect) && (!ind || m.ind === ind) && (!admin || act === 'all' || actOf(m) === act) &&
      (!s || (m.name + ' ' + m.biz + ' ' + m.desig + ' ' + m.loc + ' ' + m.ind + ' ' + m.services.join(' ') + (admin ? ' ' + m.email + ' ' + m.phone : ' ' + m.desc)).toLowerCase().includes(s))).sort((a, b) => a.name.localeCompare(b.name));
  }, [q, ind, sect, act, src, all, admin]);
  const cnt = (k: string) => all.filter((m) => m.status === 'approved' && actOf(m) === k).length;
  const cats = IND.filter((c) => (admin ? all : src).some((m) => m.ind === c));
  const nf = (ind ? 1 : 0) + (sect ? 1 : 0);
  const low = admin ? all.filter((m) => m.status === 'approved' && !m.deact).sort((a, b) => scoreOf(state, a) - scoreOf(state, b) || (a.lastActive || 0) - (b.lastActive || 0)).slice(0, 5) : [];
  return (
    <Screen header={<Header title={admin ? 'Members' : 'Directory'} sub={admin ? 'Search, filter and manage' : 'Find members and businesses'} root />} pad={12}>
      <SearchBox value={q} onChangeText={(t) => { setQ(t); setN(PAGE_SIZE); }} placeholder={admin ? 'Search name, business, email or phone' : 'Search name, business or service'} onFilter={() => setOpen(!open)} filterCount={nf} />
      {admin ? <Chips value={act} onChange={(v) => { setAct(v); setN(PAGE_SIZE); }} items={[{ v: 'all', label: 'All ' + all.length }, { v: 'active', label: 'Active ' + cnt('active') }, { v: 'sleep', label: 'Sleep ' + cnt('sleep') }, { v: 'least', label: 'Least active ' + cnt('least') }, { v: 'deact', label: 'Deactivated ' + cnt('deact') }]} /> : null}
      {open ? <View style={{ marginBottom: 10 }}><SelectField label="Category" value={ind} placeholder="All categories" icon="tag" options={[{ v: '', label: 'All categories' }, ...cats.map((c) => ({ v: c, label: c }))]} onChange={(v) => { setInd(v); setN(PAGE_SIZE); }} /></View> : null}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 2, marginBottom: 8 }}>
        <T v="small">{list.length.toLocaleString('en-IN')} member{list.length === 1 ? '' : 's'}</T>
        {nf ? <Pressable onPress={() => { setInd(''); setSect(''); }}><T v="label" color={C.navy}>Clear all</T></Pressable> : null}
      </View>
      {nf ? <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>{[sect && ['sect', sect], ind && ['ind', ind]].filter(Boolean).map((x: any) => <Pressable key={x[0]} onPress={() => (x[0] === 'sect' ? setSect('') : setInd(''))} style={{ backgroundColor: C.navy, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 }}><T color="#fff" v="tiny" bold>{x[1]} ✕</T></Pressable>)}</View> : null}
      {list.length ? (
        <View style={{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}>
          {list.slice(0, n).map((m, i) => <View key={m.id} style={i === 0 ? { marginTop: -1 } : null}><Row2 m={m} admin={admin} onPress={() => go('Profile', { id: m.id })} /></View>)}
        </View>
      ) : <Empty>{admin ? 'No members match.' : 'No members match your search.'}</Empty>}
      {list.length > n ? <Btn title={`Show ${Math.min(PAGE_SIZE, list.length - n)} more · ${(list.length - n).toLocaleString('en-IN')} left`} v="light" onPress={() => setN(n + PAGE_SIZE)} /> : null}
      {admin && !q && !nf ? (
        <View style={{ marginTop: 16 }}>
          <T v="cap" style={{ marginBottom: 8 }}>Least interacted members</T>
          <View style={{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}>
            {low.map((m) => (
              <Pressable key={m.id} onPress={() => go('Profile', { id: m.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderTopWidth: 1, borderTopColor: '#EEF0F4' }}>
                <Avatar name={m.name} img={m.img} size={34} />
                <View style={{ flex: 1, minWidth: 0 }}><T style={{ fontWeight: '700', fontSize: 13.5 }} lines={1}>{m.name}</T><T v="tiny">{scoreOf(state, m)} interactions · active {agoTxt(m.lastActive)}</T></View>
                <ActTag m={m} />
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
    </Screen>
  );
}
export const DirectoryScreen = () => <MemberList />;
