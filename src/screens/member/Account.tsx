import React, { useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Pressable, View } from 'react-native';
import { PLAN_NAME, DAYS, FEE, DEMO_TOOLS, REMINDER_DAYS } from '../../config';
import { PLAN_FEATURES } from '../../data/sectors';
import { agoTxt, dfmt, fmt, inr } from '../../lib/format';
import { pickImage, takePhoto } from '../../lib/pick';
import { useGo } from '../../navigation/useGo';
import { dleft, getMember, isAdmin, ledgerOf, useApp, useMe } from '../../store/app';
import { useReg } from '../../store/reg';
import { toast } from '../../store/toast';
import { C } from '../../theme';
import { Header } from '../../ui/Header';
import { Icon } from '../../ui/Icon';
import { Avatar, Btn, Card, Empty, Field, H3, LogoutBtn, PoweredBy, Row, SelectField, Segmented, Sheet, T, Tag, Toggle } from '../../ui/kit';
import { confirmDlg } from '../../ui/dialogs';
import { Screen } from '../../ui/Screen';
import { IND } from '../../data/sectors';
import { ProfileView } from '../shared/Profile';
import { Image } from 'expo-image';
import { useRoute } from '@react-navigation/native';
import { imgSrc } from '../../lib/img';

export function planLine(m: ReturnType<typeof useMe>) {
  const d = dleft(m);
  if (!m || d == null) return PLAN_NAME;
  return m.plan?.renewPending ? 'Renewal under verification' : d <= REMINDER_DAYS ? `Expires in ${d} day${d === 1 ? '' : 's'}` : `Active · valid till ${dfmt(m.plan!.end!)}`;
}

export function MyProfileScreen() {
  const { go } = useGo();
  const me = useMe()!;
  const admin = useApp(isAdmin);
  const logout = useApp((s) => s.logout);
  const A = ({ icon, t, s, onPress }: any) => <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderTopWidth: 1, borderTopColor: '#EEF0F4' }}><View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={icon} size={20} color={C.navy} /></View><View style={{ flex: 1 }}><T style={{ fontWeight: '700' }}>{t}</T><T v="small">{s}</T></View><Icon name="chev" size={18} color={C.mut} /></Pressable>;
  return (
    <Screen header={<Header title="My profile" root={!admin} back={admin ? true : undefined} />}>
      <ProfileView m={me} own />
      {!admin ? (
        <>
          <H3>Account</H3>
          <View style={{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}>
            <A icon="shield" t="My membership" s={planLine(me)} onPress={() => go('Plan')} />
            <A icon="lock" t="Settings & privacy" s="Notifications, activity mode" onPress={() => go('Settings')} />
          </View>
        </>
      ) : null}
      <LogoutBtn onPress={logout} />
      <PoweredBy />
    </Screen>
  );
}

export function EditProfileScreen() {
  const { back } = useGo();
  const me = useMe()!;
  const save = useApp((s) => s.saveProfile);
  const setAvatar = useApp((s) => s.setAvatar);
  const [f, setF] = useState({ biz: me.biz, name: me.name, desig: me.desig, ind: me.ind, loc: me.loc, desc: me.desc, services: me.services.join(', '), offer: me.offer, need: me.need });
  const [sheet, setSheet] = useState(false);
  const u = (k: keyof typeof f) => (t: string) => setF((x) => ({ ...x, [k]: t }));
  const submit = () => {
    if (f.biz.trim().length < 2 || f.name.trim().length < 2) return toast('Business and owner names are required');
    if (f.desc.trim().length < 10) return toast('Add a longer business description');
    save({ biz: f.biz.trim(), name: f.name.trim(), desig: f.desig.trim(), ind: f.ind, loc: f.loc.trim(), desc: f.desc.trim(), services: f.services.split(',').map((x) => x.trim()).filter(Boolean), offer: f.offer.trim(), need: f.need.trim() });
    toast('Profile saved'); back();
  };
  return (
    <Screen header={<Header title="Edit profile" back />}>
      <Card><Row><Avatar name={me.name} img={me.img} size={60} /><View style={{ flex: 1 }}><T style={{ fontWeight: '700' }}>Profile photo</T><T v="small">Shown on your profile and in chat</T></View><Btn title="Change" v="outline" small icon="cam" onPress={() => setSheet(true)} /></Row></Card>
      <Field label="Business name" value={f.biz} onChangeText={u('biz')} />
      <Field label="Owner name" value={f.name} onChangeText={u('name')} />
      <Field label="Designation" value={f.desig} onChangeText={u('desig')} />
      <SelectField label="Work category" value={f.ind} options={IND.map((x) => ({ v: x, label: x }))} onChange={u('ind')} />
      <Field label="Location" value={f.loc} onChangeText={u('loc')} />
      <Field label="Business description" multiline value={f.desc} onChangeText={u('desc')} />
      <Field label="Services offered (comma separated)" value={f.services} onChangeText={u('services')} />
      <Field label="What we offer" value={f.offer} onChangeText={u('offer')} />
      <Field label="What we need" value={f.need} onChangeText={u('need')} />
      <Btn title="Save changes" onPress={submit} />
      <Sheet visible={sheet} onClose={() => setSheet(false)} title="Profile photo">
        {[['Choose from gallery', 'img', pickImage], ['Take a photo', 'cam', takePhoto]].map(([l, ic, fn]: any) => (
          <Pressable key={l} onPress={async () => { setSheet(false); const uri = await fn(); if (uri) { setAvatar(uri); toast('Profile photo updated'); } }} style={{ flexDirection: 'row', gap: 14, padding: 16, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#EEF0F4' }}><Icon name={ic} size={20} color={C.navy} /><T style={{ fontWeight: '600' }}>{l}</T></Pressable>
        ))}
      </Sheet>
    </Screen>
  );
}

export function CatalogueScreen() {
  const me = useMe()!;
  const save = useApp((s) => s.saveCatalogue);
  const del = useApp((s) => s.deleteCatalogue);
  const [d, setD] = useState<{ id?: number; n: string; c: string; d: string; p: string }>({ n: '', c: '', d: '', p: '' });
  const submit = () => {
    if (!d.n.trim() || !d.c.trim() || d.d.trim().length < 5) return toast('Name, category and description are required');
    save({ id: d.id, n: d.n.trim(), c: d.c.trim(), d: d.d.trim(), p: d.p.trim() }); setD({ n: '', c: '', d: '', p: '' }); toast('Catalogue updated');
  };
  return (
    <Screen header={<Header title="My catalogue" back />}>
      <T v="small" style={{ marginBottom: 10 }}>Shown on your profile like a WhatsApp Business catalogue. Only you can edit it.</T>
      {me.cat.length ? me.cat.map((c) => (
        <Card key={c.id}>
          <Row gap={8} style={{ flexWrap: 'wrap' }}><T style={{ fontWeight: '700' }}>{c.n}</T><Tag>{c.c}</Tag></Row>
          {c.p ? <T color={C.ok} bold>{c.p}</T> : null}<T v="small">{c.d}</T>
          <Row gap={8} style={{ marginTop: 8 }}><Btn title="Edit" v="light" small onPress={() => setD({ id: c.id, n: c.n, c: c.c, d: c.d, p: c.p })} /><Btn title="Delete" v="danger" small onPress={async () => { if (await confirmDlg('Delete this item?', { danger: true, ok: 'Delete' })) del(c.id); }} /></Row>
        </Card>
      )) : <Empty>No items yet.</Empty>}
      <H3>{d.id ? 'Edit item' : 'Add item'}</H3>
      <Card>
        <Field label="Item name" placeholder="e.g. Brand workshop" value={d.n} onChangeText={(t) => setD({ ...d, n: t })} />
        <Field label="Category" placeholder="e.g. Consulting" value={d.c} onChangeText={(t) => setD({ ...d, c: t })} />
        <Field label="Price (optional)" placeholder="e.g. ₹12,000" value={d.p} onChangeText={(t) => setD({ ...d, p: t })} />
        <Field label="Description" multiline value={d.d} onChangeText={(t) => setD({ ...d, d: t })} />
        <Btn title={d.id ? 'Save item' : 'Add item'} onPress={submit} />
        {d.id ? <Btn title="Cancel editing" v="light" onPress={() => setD({ n: '', c: '', d: '', p: '' })} /> : null}
      </Card>
    </Screen>
  );
}
export function SettingsScreen() {
  const me = useMe()!;
  const { pref, setPref, setSleep, deactivateSelf, logout } = useApp(useShallow((s) => ({ pref: s.pref, setPref: s.setPref, setSleep: s.setSleep, deactivateSelf: s.deactivateSelf, logout: s.logout })));
  const Lab = ({ children }: { children: string }) => <T v="cap" style={{ marginTop: 14, marginBottom: 8, marginLeft: 4, fontSize: 13 }}>{children}</T>;
  const Card2 = ({ children }: { children: React.ReactNode }) => <View style={{ backgroundColor: '#fff', borderRadius: 14, padding: 12, borderWidth: 1, borderColor: '#E6EAF2' }}>{children}</View>;
  return (
    <Screen header={<Header title="Settings & privacy" back />}>
      <Lab>Notifications</Lab>
      <Card2>
        {([['Official announcements', 'ann'], ['Event reminders', 'events'], ['Community messages', 'msgs']] as const).map(([l, k], i) => (
          <Pressable key={k} onPress={() => setPref(k)} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 }}>
            <T style={{ fontWeight: '700', fontSize: 15.5 }}>{l}</T><Toggle on={pref[k]} onPress={() => setPref(k)} />
          </Pressable>
        ))}
      </Card2>
      <Lab>Activity mode</Lab>
      <Card2>
        <Segmented value={me.sleep ? 'sleep' : 'active'} onChange={(v) => { setSleep(v === 'sleep'); toast(v === 'sleep' ? 'Sleep mode on' : 'You are active again'); }} items={[{ v: 'active', label: 'Active' }, { v: 'sleep', label: 'Sleep' }]} />
        <T v="small" style={{ marginTop: 10, marginHorizontal: 2 }}>{me.sleep ? 'Sleep mode is on. You are hidden from the member directory and shown as Sleeping. Switch back to Active any time.' : 'You are Active and visible to the community. Sleep mode hides you from the directory while you take a break.'}</T>
        <T v="small" style={{ marginHorizontal: 2, marginTop: 4 }}>Last active: {agoTxt(me.lastActive)}</T>
        <Btn title="Deactivate my profile" v="outline" onPress={async () => { if (await confirmDlg('Deactivate your profile? It stays hidden until you log in again.', { danger: true, ok: 'Deactivate' })) { deactivateSelf(); toast('Profile deactivated. Log in to reactivate it.'); } }} />
        <T v="small" style={{ marginTop: 8, marginHorizontal: 2 }}>Deactivating hides your profile and logs you out. Log in again to reactivate it.</T>
      </Card2>
      <Lab>Account</Lab>
      <Card2><T style={{ fontSize: 15.5 }}>{me.email}</T><T v="small" style={{ marginTop: 4 }}>Role: {me.role === 'BBC Skin Admin' ? 'Admin' : 'Member'}. Demo sign-in only; real authentication comes with the backend.</T></Card2>
      <LogoutBtn onPress={logout} />
    </Screen>
  );
}

export function PlanScreen() {
  const me = useMe()!;
  const { go } = useGo();
  const reset = useReg((s) => s.reset);
  const patch = useReg((s) => s.patch);
  const { simSoon, simExpire } = useApp(useShallow((s) => ({ simSoon: s.simSoon, simExpire: s.simExpire })));
  const pays = useApp((s) => s.payments);
  const led = React.useMemo(() => pays.filter((x) => x.memberId === me.id).sort((a, b) => b.paidOn - a.paidOn), [pays, me.id]);
  const p = me.plan || ({} as NonNullable<typeof me.plan>), d = dleft(me), soon = d != null && d <= REMINDER_DAYS;
  const used = p.start ? Math.min(100, Math.max(0, Math.round(((Date.now() - p.start) / (86400000 * DAYS)) * 100))) : 0;
  const R = (l: string, v: string) => <Row style={{ justifyContent: 'space-between', paddingVertical: 6 }}><T v="small">{l}</T><T style={{ fontWeight: '700', fontSize: 13.5, flexShrink: 1, textAlign: 'right' }}>{v}</T></Row>;
  const renew = () => { reset(false); patch({ pm: 'qr' }); go('Renew'); };
  return (
    <Screen header={<Header title="My membership" sub={PLAN_NAME} back />}>
      <View style={{ backgroundColor: C.navy, borderRadius: 16, padding: 18, marginBottom: 12, borderBottomWidth: 4, borderBottomColor: C.magenta }}>
        <T color="#C9D5EA" v="tiny" style={{ letterSpacing: 1 }}>{p.renewPending ? 'RENEWAL UNDER VERIFICATION' : soon ? 'EXPIRING SOON' : 'ACTIVE'}</T>
        <T color="#fff" style={{ fontSize: 40, fontWeight: '800' }}>{d} <T color="#fff" style={{ fontSize: 16 }}>day{d === 1 ? '' : 's'} left</T></T>
        <T color="#DCE6FA" v="small">Valid {p.start ? dfmt(p.start) : '—'} – {p.end ? dfmt(p.end) : '—'}</T>
        <View style={{ height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,.25)', marginTop: 12 }}><View style={{ height: 6, borderRadius: 3, backgroundColor: '#fff', width: `${used}%` }} /></View>
      </View>
      {p.renewPending ? <Card accent={C.orange}><T style={{ fontWeight: '700' }}>Renewal payment received</T><T v="small">Waiting for BBC Skin to verify it. Your plan is extended by {DAYS} days after approval.</T></Card>
        : soon ? <Card accent={C.magenta}><T style={{ fontWeight: '700' }}>Renew before {dfmt(p.end!)}</T><T v="small">Pay {inr(FEE)} to add another {DAYS} days after your current plan ends.</T><Btn title={`Renew for ${inr(FEE)}`} v="accent" onPress={renew} /></Card>
        : <Card><T style={{ fontWeight: '700' }}>Renewal</T><T v="small">Renewal opens {REMINDER_DAYS} days before expiry. We remind you in the app.</T></Card>}
      <H3>Included in your plan</H3>
      <Card>{PLAN_FEATURES.map((f) => <Row key={f[1]} style={{ alignItems: 'flex-start', paddingVertical: 7 }}><View style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name={f[0]} size={18} color={C.navy} /></View><View style={{ flex: 1 }}><T style={{ fontWeight: '700' }}>{f[1]}</T><T v="small">{f[2]}</T></View></Row>)}</Card>
      <H3>Payment details</H3>
      <Card>
        {R('Plan', `${PLAN_NAME} · ${inr(p.amt || FEE)} / ${p.days || DAYS} days`)}{p.txn ? <>{R('Payment', (p.method || '') + (p.ref ? ' · ' + p.ref : ''))}{R('Transaction ID', p.txn)}{R('Paid on', dfmt(p.paidOn!))}</> : null}
        {R('Payment status', !p.txn ? 'Unpaid' : p.payStatus === 'paid' ? 'Paid · awaiting admin verification' : p.payStatus === 'verified' ? 'Verified by BBC Skin' : p.payStatus === 'refund due' ? 'Not approved · refund due' : '—')}
      </Card>
      <H3>Payment history</H3>
      <Card>{led.length ? led.map((x) => <Row key={x.id} style={{ justifyContent: 'space-between', paddingVertical: 5 }}><View><T style={{ fontWeight: '600' }}>{x.type === 'renewal' ? 'Renewal' : 'Annual membership'}</T><T v="tiny">{dfmt(x.paidOn)}</T></View><View style={{ alignItems: 'flex-end' }}><T style={{ fontWeight: '700' }}>{inr(x.amt)}</T><T v="tiny" bold color={x.status === 'verified' ? C.ok : x.status === 'refund due' ? C.err : C.warn}>{x.status === 'paid' ? 'Pending' : x.status}</T></View></Row>) : <T v="small">No payments yet.</T>}</Card>
      {DEMO_TOOLS ? <Card style={{ borderStyle: 'dashed' }}><T v="tiny" bold>PREVIEW TOOLS (review stage only)</T><Row gap={8} style={{ marginTop: 6 }}><Btn title="Expiring in 10 days" v="light" small onPress={() => { simSoon(); toast('Plan set to expire in 10 days'); }} /><Btn title="Expire now" v="light" small onPress={simExpire} /></Row></Card> : null}
      <PoweredBy />
    </Screen>
  );
}

export function NotificationsScreen() {
  const state = useApp();
  const list = state.notifs.filter((n) => !n.for || n.for === state.session);
  return (
    <Screen header={<Header title="Notifications" back />}>
      <Btn title="Mark all as read" v="light" small onPress={state.readAll} style={{ marginBottom: 10 }} />
      {list.length ? list.map((n) => (
        <Card key={n.id} onPress={() => state.readNotif(n.id)} accent={n.read ? undefined : C.navy}>
          <Row gap={8}><T style={{ fontWeight: '700', flexShrink: 1 }}>{n.t}</T>{!n.read ? <Tag>New</Tag> : null}</Row>
          <T v="small" color={C.ink}>{n.x}</T><T v="tiny" style={{ marginTop: 4 }}>{fmt(n.ts)} · {n.ty}</T>
        </Card>
      )) : <Empty>No notifications.</Empty>}
    </Screen>
  );
}