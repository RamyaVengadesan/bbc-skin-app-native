import { useRoute } from '@react-navigation/native';
import React, { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import { FEE } from '../../config';
import { agoTxt, dfmt, dstr, fmt, inr, ymd } from '../../lib/format';
import { pickDocument, pickImage } from '../../lib/pick';
import { useGo } from '../../navigation/useGo';
import { PERM_LIST, ROLES } from '../../store/perms';
import { actOf, dleft, getMember, isAdmin, isPend, ledgerOf, payOk, peopleOf, upcomingOf, useApp } from '../../store/app';
import { useReg } from '../../store/reg';
import { toast } from '../../store/toast';
import { C } from '../../theme';
import { Header } from '../../ui/Header';
import { Icon, IconName } from '../../ui/Icon';
import { Avatar, Btn, Card, Chips, Empty, Field, H3, LogoutBtn, Pic, PoweredBy, Row, SearchBox, Segmented, SelectField, T, Tag, Toggle, statusTag } from '../../ui/kit';
import { confirmDlg } from '../../ui/dialogs';
import { Screen } from '../../ui/Screen';
import { Image } from 'expo-image';
import { StatTiles, Tile, WelcomeCard, SectionCard } from '../member/Home';
import { MemberList } from '../member/Directory';
import { AccessCard, memberInfo } from '../shared/Profile';
import { imgSrc } from '../../lib/img';

/* ------------------------------- Dashboard ------------------------------- */
function Panel({ icon, color, title, right, onRight, children }: { icon: IconName; color: string; title: string; right?: string; onRight?: () => void; children: React.ReactNode }) {
  return (
    <View style={{ backgroundColor: '#fff', borderRadius: 16, marginBottom: 12, overflow: 'hidden', shadowColor: '#0B2B5E', shadowOpacity: 0.09, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 11, backgroundColor: '#F8FAFD', borderBottomWidth: 1, borderBottomColor: '#EDF1F7' }}>
        <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={16} color="#fff" /></View>
        <T style={{ flex: 1, fontSize: 15, fontWeight: '800', color: C.navy }}>{title}</T>
        {right ? <Pressable hitSlop={8} onPress={onRight}><T style={{ fontSize: 13, fontWeight: '700', color: C.blue }}>{right}</T></Pressable> : null}
      </View>
      {children}
    </View>
  );
}

export function AdminHomeScreen() {
  const { go } = useGo();
  const state = useApp();
  const pend = state.members.filter((m) => m.role !== 'BBC Skin Admin' && isPend(m));
  const rep = state.msgs.filter((x) => x.rep).length;
  const dr = state.anns.filter((a) => a.status === 'draft').length + state.events.filter((e) => e.status === 'unpublished').length;
  const soon = state.members.filter((m) => m.status === 'approved' && m.role !== 'BBC Skin Admin' && (dleft(m) ?? 99) <= 10).length;
  const unread = state.notifs.filter((n) => !n.read && (!n.for || n.for === state.session)).length;
  const me = getMember(state, state.session)!;
  const O = ({ icon, color, t, s, n, onPress, first }: { icon: IconName; color: string; t: string; s: string; n?: number; onPress: () => void; first?: boolean }) => (
    <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, paddingHorizontal: 14, borderTopWidth: first ? 0 : 1, borderTopColor: '#EEF1F6' }}>
      <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={18} color="#fff" /></View>
      <View style={{ flex: 1, minWidth: 0 }}><T style={{ fontWeight: '700', fontSize: 14.5 }} lines={1}>{t}</T><T v="small" lines={1}>{s}</T></View>
      {n != null ? <T style={{ fontWeight: '800', color: C.navy, fontSize: 15 }}>{n}</T> : null}<Icon name="chev" size={16} color={C.mut2} />
    </Pressable>
  );
  const Q = ({ icon, label, color, onPress, badge }: { icon: IconName; label: string; color: string; onPress: () => void; badge?: number }) => <Tile icon={icon} label={label} color={color} onPress={onPress} badge={badge} />;
  return (
    <Screen header={<Header title="BBC Admin" sub="BBC Skin control" home />}>
      <WelcomeCard name={me.name} sub="BBC Skin Administrator" img="bundled:admin" />
      <StatTiles items={[
        { label: 'Members', value: peopleOf(state).length, colors: ['#0B2B5E', '#0E3F8C'], icon: 'users', onPress: () => go('AdminMembers') },
        { label: 'Upcoming Events', value: upcomingOf(state).length, colors: ['#C02A93', '#A61E86'], icon: 'cal', onPress: () => go('Events') },
        { label: 'Pending Approvals', value: pend.length, colors: ['#FF9416', '#EC7A0C'], icon: 'check', onPress: () => go('Approvals') },
      ]} />
      <Panel icon="chart" color={C.blue} title="Quick actions">
        <View style={{ paddingVertical: 16, paddingHorizontal: 6, gap: 16 }}>
          <View style={{ flexDirection: 'row' }}><Q icon="plus" label="Create Member" color="#C957B0" onPress={() => { useReg.getState().reset(true); go('Register'); }} /><Q icon="chart" label="Payments" color="#DDA21B" onPress={() => go('Memberships', { tab: 'pay' })} /><Q icon="tag" label="Memberships" color="#9B5DE5" onPress={() => go('Memberships')} /><Q icon="cal" label="Events" color="#8B5CF6" onPress={() => go('Events')} /></View>
          <View style={{ flexDirection: 'row' }}><Q icon="mega" label="Updates" color="#DDA21B" onPress={() => go('Updates')} /><Q icon="bell" label="Alerts" color="#E24A6D" badge={unread} onPress={() => go('Notifications')} /><Q icon="cog" label="Settings" color="#2D4A7C" onPress={() => go('AdminSettings')} /><View style={{ flex: 1 }} /></View>
        </View>
      </Panel>
      <Panel icon="flagO" color="#E8244F" title="Needs attention">
        <O first icon="chat" color="#E8244F" t="Reported messages" s="Community reports" n={rep} onPress={() => go('Reports')} />
        <O icon="file" color="#DDA21B" t="Draft updates" s="Unpublished items" n={dr} onPress={() => go('Updates')} />
        <O icon="users" color="#1E7BE8" t="All members" s="Status and access" n={state.members.filter((m) => m.role !== 'BBC Skin Admin').length} onPress={() => go('AdminMembers')} />
        <O icon="bell" color="#DDA21B" t="Expiring soon" s="Within 10 days · reminders sent" n={soon} onPress={() => go('Memberships', { tab: 'soon' })} />
      </Panel>
      <Panel icon="check" color="#F08A1C" title={`Waiting for approval (${pend.length})`} right="View all" onRight={() => go('Approvals')}>
        {pend.length ? pend.slice(0, 3).map((m, i) => (
          <Pressable key={m.id} onPress={() => go('Profile', { id: m.id })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11, paddingHorizontal: 14, borderTopWidth: i ? 1 : 0, borderTopColor: '#EEF1F6' }}>
            <Avatar name={m.name} img={m.img} size={42} /><View style={{ flex: 1, minWidth: 0 }}><T style={{ fontWeight: '700', fontSize: 15 }} lines={1}>{m.name}</T><T v="small" lines={1}>{m.biz}</T></View>
            <Pressable onPress={() => state.decide(m.id, 'approved')} hitSlop={4} accessibilityLabel="Approve" style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#E6EEFB', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={18} color={C.blue} /></Pressable>
            <Pressable onPress={() => state.decide(m.id, 'rejected')} hitSlop={4} accessibilityLabel="Reject" style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: '#FDE8E6', alignItems: 'center', justifyContent: 'center' }}><Icon name="x" size={18} color={C.err} /></Pressable>
          </Pressable>
        )) : <T v="small" style={{ padding: 16 }}>No registrations waiting.</T>}
      </Panel>
      <PoweredBy />
    </Screen>
  );
}

/* -------------------------------- Approvals ------------------------------- */
export function ApprovalsScreen() {
  const { go } = useGo();
  const state = useApp();
  const [tab, setTab] = useState<'pending' | 'approved' | 'rejected'>('pending');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');
  const [sel, setSel] = useState<number[]>([]);
  const [open, setOpen] = useState<number | null>(null);
  const all = state.members.filter((m) => m.role !== 'BBC Skin Admin');
  const base = tab === 'pending' ? all.filter(isPend) : all.filter((m) => m.status === tab && !isPend(m));
  const s = q.toLowerCase();
  const list = base.filter((m) => !s || (m.name + m.biz + m.email + (m.plan?.txn || '')).toLowerCase().includes(s)).sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : (b.plan?.paidOn || 0) - (a.plan?.paidOn || 0));
  const tg = (id: number) => setSel((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]));
  const R = (l: string, v: string) => <Row style={{ justifyContent: 'space-between', paddingVertical: 4 }}><T v="small">{l}</T><T style={{ fontWeight: '600', fontSize: 13, flexShrink: 1, textAlign: 'right' }}>{v}</T></Row>;
  return (
    <Screen header={<Header title="Approvals" sub="Verify payments and approve members" root />}>
      <Chips value={tab} onChange={(v) => { setTab(v); setSel([]); }} items={[{ v: 'pending', label: 'Pending ' + all.filter(isPend).length }, { v: 'approved', label: 'Approved ' + all.filter((m) => m.status === 'approved' && !isPend(m)).length }, { v: 'rejected', label: 'Rejected ' + all.filter((m) => m.status === 'rejected').length }]} />
      <SearchBox value={q} onChangeText={setQ} placeholder="Search name, business, email or Txn ID" />
      <Chips value={sort} onChange={setSort} items={[{ v: 'new', label: 'Newest first' }, { v: 'name', label: 'Name A–Z' }]} />
      {tab === 'pending' && base.length ? (
        <Row gap={8} style={{ marginBottom: 10 }}>
          <View style={{ flex: 1 }}><Btn title={sel.length === base.length ? 'Clear selection' : 'Select all'} v="light" small style={{ alignSelf: 'stretch' }} onPress={() => setSel(sel.length === base.length ? [] : base.map((m) => m.id))} /></View>
          <View style={{ flex: 1 }}><Btn title={`Approve selected${sel.length ? ' (' + sel.length + ')' : ''}`} v="ok" small disabled={!sel.length} style={{ alignSelf: 'stretch' }} onPress={async () => { if (await confirmDlg(`Verify payments and approve ${sel.length} member(s)?`)) { state.bulkApprove(sel); setSel([]); } }} /></View>
        </Row>
      ) : null}
      {list.length ? list.map((m) => {
        const i = memberInfo(m), p = m.plan, ex = open === m.id;
        return (
          <Card key={m.id} accent={sel.includes(m.id) ? C.blue : undefined}>
            <Row>
              {tab === 'pending' ? <Pressable onPress={() => tg(m.id)} hitSlop={8} style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: sel.includes(m.id) ? C.navy : '#B8C4D6', backgroundColor: sel.includes(m.id) ? C.navy : '#fff', alignItems: 'center', justifyContent: 'center' }}>{sel.includes(m.id) ? <Icon name="check" size={14} color="#fff" /> : null}</Pressable> : null}
              <Pressable onPress={() => setOpen(ex ? null : m.id)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Avatar name={m.name} img={m.img} size={42} /><View style={{ flex: 1, minWidth: 0 }}><T style={{ fontWeight: '700' }} lines={1}>{m.name}</T><T v="small" lines={1}>{m.biz}</T></View>
                <View style={{ alignItems: 'flex-end', gap: 3 }}><T style={{ fontWeight: '800', color: C.navy }}>{i.amt}</T>{statusTag(m.status === 'approved' ? 'approved' : m.status)}</View>
              </Pressable>
            </Row>
            {ex ? (
              <View style={{ marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: '#EEF0F4' }}>
                {R('Email', m.email)}{R('Phone', m.phone)}{R('Category', m.ind + ' · ' + m.loc)}{p?.txn ? <>{R('Paid via', (p.method || '') + (p.ref ? ' · ' + p.ref : ''))}{R('Transaction ID', p.txn)}{R('Paid on', dfmt(p.paidOn!))}</> : null}
                <Row gap={8} style={{ marginTop: 8 }}><View style={{ flex: 1 }}><Btn title="View profile" v="light" small style={{ alignSelf: 'stretch' }} onPress={() => go('Profile', { id: m.id })} /></View></Row>
              </View>
            ) : null}
            {tab === 'pending' ? <Row gap={8} style={{ marginTop: 10 }}>
              <View style={{ flex: 1 }}><Btn title="Verify & approve" v="ok" small disabled={!payOk(m)} style={{ alignSelf: 'stretch' }} onPress={async () => { if (await confirmDlg(`Verify payment of ${inr(p?.amt || FEE)} (${p?.method} · ${p?.txn}) and approve ${m.name}?`)) state.decide(m.id, 'approved'); }} /></View>
              <View style={{ flex: 1 }}><Btn title="Reject" v="danger" small style={{ alignSelf: 'stretch' }} onPress={async () => { if (await confirmDlg(`Reject ${m.name}? The payment will be marked for refund.`, { danger: true, ok: 'Reject' })) state.decide(m.id, 'rejected'); }} /></View>
            </Row> : null}
          </Card>
        );
      }) : <Empty>{tab === 'pending' ? 'No registrations waiting. 🎉' : 'Nothing here.'}</Empty>}
    </Screen>
  );
}

export const AdminMembersScreen = () => <MemberList admin />;

export function MemberCreatedScreen() {
  const id = useRoute<any>().params?.id;
  const { go } = useGo();
  const m = useApp((s) => getMember(s, id));
  return (
    <Screen header={<Header title="Member created" back />}>
      <View style={{ alignItems: 'center', padding: 20, gap: 8 }}>
        <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: C.okBg, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={34} color={C.ok} /></View>
        <T v="h2">{m?.name || 'Member'} was created</T><T v="small" center>Payment recorded. The registration is now in Approvals, waiting for verification.</T>
      </View>
      <Btn title="Go to Approvals" onPress={() => go('Approvals')} /><Btn title="Create another" v="light" onPress={() => { useReg.getState().reset(true); go('Register'); }} />
    </Screen>
  );
}

/* ------------------------------ Memberships ------------------------------- */
export function MembershipsScreen() {
  const route = useRoute<any>();
  const state = useApp();
  const { go } = useGo();
  const [tab, setTab] = useState<string>(route.params?.tab || 'all');
  const ms = state.members.filter((m) => m.role !== 'BBC Skin Admin' && (m.plan?.txn || m.status === 'expired'));
  const rows = ms.filter((m) => tab === 'all' || (tab === 'soon' && m.status === 'approved' && (dleft(m) ?? 99) <= 10) || (tab === 'exp' && m.status === 'expired'));
  const total = state.payments.filter((p) => p.status !== 'refund due').reduce((a, p) => a + p.amt, 0);
  return (
    <Screen header={<Header title="Memberships" sub="Plans and payments" back />}>
      <Row gap={8} style={{ marginBottom: 12 }}>
        {[['Collected', inr(total)], ['Active', String(ms.filter((m) => m.status === 'approved').length)], ['Expired', String(ms.filter((m) => m.status === 'expired').length)]].map(([a, b]) => <View key={a} style={{ flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 10 }}><T v="tiny">{a}</T><T style={{ fontSize: 17, fontWeight: '800', color: C.navy }} lines={1}>{b}</T></View>)}
      </Row>
      <Chips value={tab} onChange={setTab} items={[{ v: 'all', label: 'All' }, { v: 'soon', label: 'Expiring soon' }, { v: 'exp', label: 'Expired' }, { v: 'pay', label: 'Payments' }]} />
      {tab === 'pay' ? (state.payments.length ? [...state.payments].sort((a, b) => b.paidOn - a.paidOn).map((p) => {
        const m = getMember(state, p.memberId);
        return <Card key={p.id} onPress={() => m && go('Profile', { id: m.id })}><Row style={{ justifyContent: 'space-between' }}><View style={{ flex: 1 }}><T style={{ fontWeight: '700' }} lines={1}>{m?.name || 'Member'}</T><T v="tiny">{p.type === 'renewal' ? 'Renewal' : 'Annual'} · {p.method} · {dfmt(p.paidOn)}</T><T v="tiny">Txn {p.txn}</T></View><View style={{ alignItems: 'flex-end' }}><T style={{ fontWeight: '800', color: C.navy }}>{inr(p.amt)}</T><T v="tiny" bold color={p.status === 'verified' ? C.ok : p.status === 'refund due' ? C.err : C.warn}>{p.status === 'paid' ? 'Pending' : p.status}</T></View></Row></Card>;
      }) : <Empty>No payments yet.</Empty>) : rows.length ? rows.map((m) => {
        const d = dleft(m);
        return <Card key={m.id} onPress={() => go('Profile', { id: m.id })}><Row><Avatar name={m.name} img={m.img} size={40} /><View style={{ flex: 1, minWidth: 0 }}><T style={{ fontWeight: '700' }} lines={1}>{m.name}</T><T v="small" lines={1}>{m.biz}</T></View><View style={{ alignItems: 'flex-end', gap: 3 }}>{statusTag(m.status)}<T v="tiny">{m.plan?.end ? (d! > 0 ? `${d} days left` : 'ended ' + dfmt(m.plan.end)) : '—'}</T></View></Row></Card>;
      }) : <Empty>Nothing here.</Empty>}
    </Screen>
  );
}

/* --------------------------------- Updates -------------------------------- */
export function UpdatesScreen() {
  const { go } = useGo();
  const state = useApp();
  const [tab, setTab] = useState<'ann' | 'res'>('ann');
  const Act = ({ kind, id, pub, del }: any) => (
    <Row gap={8} style={{ marginTop: 8 }}>
      <Btn title="Edit" v="light" small onPress={() => go('ContentForm', { kind, id })} />
      <Btn title={pub ? 'Unpublish' : 'Publish'} v="light" small onPress={() => state.togglePublish(kind, id)} />
      <Btn title="Delete" v="danger" small onPress={async () => { if (await confirmDlg('Delete permanently?', { danger: true, ok: 'Delete' })) state.deleteContent(kind, id); }} />
    </Row>
  );
  return (
    <Screen header={<Header title="Updates" sub="Announcements & learning resources" root />}>
      <Segmented value={tab} onChange={setTab} items={[{ v: 'ann', label: 'Announcements' }, { v: 'res', label: 'Resources' }]} />
      <Btn title={tab === 'ann' ? '+ New announcement' : '+ New resource'} v="accent" onPress={() => go('ContentForm', { kind: tab })} />
      <View style={{ height: 10 }} />
      {tab === 'ann' ? (state.anns.length ? [...state.anns].sort((a, b) => b.d.localeCompare(a.d)).map((a) => <Card key={a.id}><Row gap={8}><T style={{ fontWeight: '700', flex: 1 }}>{a.t}</T>{statusTag(a.status)}</Row><T v="small" lines={2}>{a.b}</T><T v="tiny">{dstr(a.d)}</T><Act kind="ann" id={a.id} pub={a.status === 'published'} /></Card>) : <Empty>No announcements.</Empty>)
        : state.res.map((r) => <Card key={r.id}><Row gap={8}><T style={{ fontWeight: '700', flex: 1 }}>{r.t}</T>{statusTag(r.status)}</Row><T v="small">{r.ty} · {r.cat}{r.file ? ' · 📎 ' + r.file.name : ''}</T><Act kind="res" id={r.id} pub={r.status === 'published'} /></Card>)}
    </Screen>
  );
}

export function ContentFormScreen() {
  const { kind, id } = useRoute<any>().params as { kind: 'ann' | 'ev' | 'res'; id?: number };
  const { back } = useGo();
  const state = useApp();
  const ex: any = id ? (kind === 'ann' ? state.anns : kind === 'ev' ? state.events : state.res).find((x: any) => x.id === id) : null;
  const [f, setF] = useState<any>(() => ex ? { ...ex, b: ex.b ?? ex.desc ?? ex.d, gallery: ex.gallery || [] } : { t: '', b: '', status: 'published', date: ymd(new Date(Date.now() + 7 * 86400000)), time: '6:00 PM', loc: '', mode: 'In person', link: '', ty: 'Article', cat: '', poster: '', gallery: [], file: null });
  const u = (k: string) => (v: any) => setF((x: any) => ({ ...x, [k]: v }));
  const submit = (status: string) => {
    if (f.t.trim().length < 3) return toast('Enter a title');
    if (kind !== 'res' && String(f.b).trim().length < 5) return toast('Enter a description');
    if (kind === 'ev' && !/^\d{4}-\d{2}-\d{2}$/.test(f.date)) return toast('Date format: YYYY-MM-DD');
    state.saveContent(kind, { ...f, id, status }); back();
  };
  const label = { ann: 'announcement', ev: 'event', res: 'resource' }[kind];
  return (
    <Screen header={<Header title={`${id ? 'Edit' : 'New'} ${label}`} back />}>
      <Field label="Title" value={f.t} onChangeText={u('t')} />
      {kind === 'ev' ? (
        <>
          <Row gap={10} style={{ alignItems: 'flex-start' }}><View style={{ flex: 1 }}><Field label="Date (YYYY-MM-DD)" value={f.date} onChangeText={u('date')} /></View><View style={{ flex: 1 }}><Field label="Time" value={f.time} onChangeText={u('time')} /></View></Row>
          <SelectField label="Mode" value={f.mode} options={[{ v: 'In person', label: 'In person' }, { v: 'Online', label: 'Online' }]} onChange={u('mode')} />
          <Field label="Venue / platform" value={f.loc} onChangeText={u('loc')} />
          <Field label="Registration link (optional)" value={f.link} onChangeText={u('link')} autoCapitalize="none" />
          <Card style={{ marginTop: 12 }}>
            <T style={{ fontWeight: '700' }}>Poster</T>{f.poster ? <Pic source={imgSrc(f.poster)} ratio={16 / 9} radius={10} style={{ marginTop: 8 }} /> : null}
            <Row gap={8} style={{ marginTop: 8 }}><Btn title={f.poster ? 'Change poster' : 'Add poster'} v="light" small icon="img" onPress={async () => { const x = await pickImage(); if (x) u('poster')(x); }} />{f.poster ? <Btn title="Remove" v="danger" small onPress={() => u('poster')('')} /> : null}</Row>
          </Card>
          <Card><T style={{ fontWeight: '700' }}>Gallery photos ({f.gallery.length})</T><Btn title="Add photo" v="light" small icon="plus" onPress={async () => { const x = await pickImage(); if (x) u('gallery')([...f.gallery, x]); }} style={{ marginTop: 8 }} /></Card>
        </>
      ) : null}
      {kind === 'res' ? (
        <>
          <SelectField label="Type" value={f.ty} options={['Article', 'Video', 'Course'].map((v) => ({ v, label: v }))} onChange={u('ty')} />
          <Field label="Category" value={f.cat} onChangeText={u('cat')} />
          <Card style={{ marginTop: 12 }}><T style={{ fontWeight: '700' }}>Attachment</T>{f.file ? <T v="small">{f.file.name}</T> : null}<Btn title={f.file ? 'Replace file' : 'Attach file'} v="light" small icon="clip" onPress={async () => { const d = await pickDocument(); if (d) u('file')(d); }} style={{ marginTop: 8 }} /></Card>
        </>
      ) : null}
      <Field label={kind === 'ann' ? 'Message' : 'Description'} multiline value={f.b} onChangeText={u('b')} />
      <Btn title="Publish" onPress={() => submit('published')} />
      <Btn title={kind === 'ev' ? 'Save unpublished' : 'Save as draft'} v="light" onPress={() => submit(kind === 'ev' ? 'unpublished' : kind === 'res' ? 'archived' : 'draft')} />
    </Screen>
  );
}

/* ------------------------------ Reports / Settings ------------------------- */
export function ReportsScreen() {
  const state = useApp();
  const list = state.msgs.filter((x) => x.rep);
  return (
    <Screen header={<Header title="Reported messages" back />}>
      {list.length ? list.map((x) => { const m = getMember(state, x.by); return (
        <Card key={x.id} accent={C.rose}><T style={{ fontWeight: '700' }}>{m?.name || 'Member'} <T v="tiny">· {fmt(x.ts)}</T></T><T style={{ marginVertical: 6 }}>{x.tx || '(media)'}</T>
          <Row gap={8} style={{ flexWrap: 'wrap' }}><Btn title="Remove" v="danger" small onPress={() => state.modRemove(x.id)} /><Btn title="Dismiss" v="light" small onPress={() => state.modDismiss(x.id)} /><Btn title="Suspend member" v="danger" small onPress={async () => { if (await confirmDlg(`Suspend ${m?.name}?`, { danger: true, ok: 'Suspend' })) state.modSuspend(x.id); }} /></Row></Card>); }) : <Empty>No reported messages. 🎉</Empty>}
    </Screen>
  );
}

export function AdminSettingsScreen() {
  const state = useApp();
  const [pick, setPick] = useState('');
  const Lab = ({ children }: { children: string }) => <T v="cap" style={{ marginTop: 16, marginBottom: 8, marginLeft: 4, fontSize: 13 }}>{children}</T>;
  const Card2 = ({ children }: { children: React.ReactNode }) => <View style={{ backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#E6EAF2' }}>{children}</View>;
  const stat = (l: string, v: number) => <Row key={l} style={{ justifyContent: 'space-between', paddingVertical: 7 }}><T style={{ fontSize: 15 }}>{l}</T><T style={{ fontWeight: '800', fontSize: 15 }}>{v}</T></Row>;
  const approved = state.members.filter((m) => m.role !== 'BBC Skin Admin' && m.status !== 'rejected' && m.status !== 'pending');
  const chosen = approved.find((m) => String(m.id) === pick);
  const feats: ['community' | 'directory' | 'events' | 'learning', string][] = [['community', 'Community chat'], ['directory', 'Member directory'], ['events', 'Events'], ['learning', 'Learning']];
  return (
    <Screen header={<Header title="Settings" back />}>
      <Lab>Activity report</Lab>
      <Card2>
        {stat('Community messages', state.msgs.length)}{stat('Reported messages', state.msgs.filter((x) => x.rep).length)}{stat('Event registrations', state.events.reduce((a, e) => a + e.regs.length, 0))}
        {stat('Published announcements', state.anns.filter((a) => a.status === 'published').length)}{stat('Published resources', state.res.filter((r) => r.status === 'published').length)}
        <T v="small" style={{ marginTop: 6 }}>Computed from this demo’s data.</T>
      </Card2>
      <Lab>Member access</Lab>
      <T v="small" style={{ marginHorizontal: 4, marginBottom: 8 }}>Switch features on or off for everyone, or choose one member below to restrict or block.</T>
      <Card2>
        <T style={{ fontWeight: '800', marginBottom: 2 }}>All members</T>
        {feats.map(([k, l]) => (
          <Pressable key={k} onPress={() => state.togglePerm('Member', k)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 11 }}>
            <T style={{ fontSize: 15.5 }}>{l}</T><Toggle on={state.perms.Member[k]} onPress={() => state.togglePerm('Member', k)} />
          </Pressable>
        ))}
      </Card2>
      <Lab>Individual member</Lab>
      <Card2>
        <T style={{ fontWeight: '800' }}>Choose a member</T>
        <SelectField value={pick} placeholder="Select a member..." options={[{ v: '', label: 'Select a member...' }, ...approved.map((m) => ({ v: String(m.id), label: `${m.name} · ${m.biz}` }))]} onChange={setPick} />
        <T v="small" style={{ marginTop: 8 }}>Pick a member to restrict features or block their access.</T>
      </Card2>
      {chosen ? <AccessCard m={chosen} /> : null}
      <Btn title="Reset demo data" v="outline" onPress={async () => { if (await confirmDlg('Reset all demo data to its original state?', { danger: true, ok: 'Reset' })) state.resetDemo(); }} style={{ marginTop: 16 }} />
      <LogoutBtn onPress={state.logout} />
    </Screen>
  );
}