import { useRoute } from '@react-navigation/native';
import React from 'react';
import { Pressable, View } from 'react-native';
import { FEE, PLAN_NAME } from '../../config';
import { dfmt, fmt, inr, agoTxt } from '../../lib/format';
import { useGo } from '../../navigation/useGo';
import { actOf, dleft, getMember, isAdmin, isProtected, ledgerOf, nEvts, nMsgs, payOk, useApp, useMe } from '../../store/app';
import { C } from '../../theme';
import type { FeatureKey, Member } from '../../types';
import { Header } from '../../ui/Header';
import { Icon } from '../../ui/Icon';
import { Avatar, Btn, Card, Empty, H3 as H3p, Row, T, Tag, Toggle, statusTag } from '../../ui/kit';
import { LinearGradient } from 'expo-linear-gradient';
import { confirmDlg } from '../../ui/dialogs';
import { Screen } from '../../ui/Screen';
import { ActTag } from '../member/Directory';

const H3 = (p: React.ComponentProps<typeof H3p>) => <H3p bar {...p} />;
export const memberInfo = (m: Member) => {
  const p = m.plan || ({} as NonNullable<Member['plan']>), paid = payOk(m), d = dleft(m);
  const pend = (m.status === 'pending' && paid) || !!p.renewPending;
  const ms = m.status === 'rejected' ? 'Rejected' : pend ? 'Pending Approval' : m.status === 'expired' || (m.status === 'approved' && d != null && d <= 0) ? 'Expired' : m.status === 'approved' ? 'Active' : m.status === 'suspended' ? 'Blocked' : 'Pending Approval';
  let exp = p.end || null, proj = false;
  if (pend && paid && p.paidOn) { exp = ((p.end || 0) > p.paidOn ? p.end! : p.paidOn) + 365 * 86400000; proj = true; }
  return { paid, ms, paidOn: paid && p.paidOn ? dfmt(p.paidOn) : '—', exp: exp ? dfmt(exp) : '—', proj, amt: paid ? inr(p.amt || FEE) : '—' };
};

export function MembershipBox({ m }: { m: Member }) {
  const i = memberInfo(m);
  const col = { Active: C.ok, 'Pending Approval': C.warn, Rejected: C.err, Expired: C.err, Blocked: C.err }[i.ms] || C.navy;
  const R = (l: string, v: string, c?: string, first?: boolean) => <Row key={l} style={{ justifyContent: 'space-between', paddingVertical: 9, borderTopWidth: first ? 0 : 1, borderTopColor: '#E3EAF4' }}><T v="small">{l}</T><T style={{ fontWeight: '700', color: c || C.ink, fontSize: 13.5 }}>{v}</T></Row>;
  return (
    <View style={{ marginTop: 12, backgroundColor: '#F4F8FE', borderWidth: 1, borderColor: '#E3EAF4', borderRadius: 14, paddingHorizontal: 14, paddingBottom: 4 }}>
      <Row style={{ justifyContent: 'space-between', paddingVertical: 12 }}>
        <View><T v="tiny" style={{ letterSpacing: 0.3 }}>MEMBERSHIP FEE</T><T style={{ fontSize: 22, fontWeight: '800', color: C.navy }}>{i.amt}</T></View>
        <Tag kind={i.paid ? 'ok' : 'w'}>{i.paid ? '✓ Paid' : 'Unpaid'}</Tag>
      </Row>
      {R('Payment date', i.paidOn, undefined, true)}{R('Membership status', i.ms, col)}{R(i.proj ? 'Valid until (after approval)' : 'Valid until', i.exp)}
    </View>
  );
}

function PayCard({ m }: { m: Member }) {
  const p = m.plan || ({} as NonNullable<Member['plan']>), i = memberInfo(m), left = p.end ? dleft(m) : null;
  const pay = !p.txn ? 'Unpaid' : p.payStatus === 'paid' ? 'Awaiting verification' : p.payStatus === 'verified' ? 'Verified' : p.payStatus === 'refund due' ? 'Refund due' : '—';
  const pc = p.payStatus === 'verified' ? C.ok : p.payStatus === 'refund due' || !p.txn ? C.err : C.warn;
  const pays = useApp((s) => s.payments);
  const led = React.useMemo(() => pays.filter((x) => x.memberId === m.id).sort((a, b) => b.paidOn - a.paidOn), [pays, m.id]);
  const R = (l: string, v: string, c?: string) => <Row style={{ justifyContent: 'space-between', paddingVertical: 5 }}><T v="small">{l}</T><T style={{ fontWeight: '700', fontSize: 13.5, color: c || C.ink, flexShrink: 1, textAlign: 'right' }}>{v}</T></Row>;
  return (
    <>
      <H3>Membership &amp; payment</H3>
      <Card>
        <Row style={{ justifyContent: 'space-between', marginBottom: 6 }}><View><T style={{ fontWeight: '700' }}>{PLAN_NAME}</T><T v="small">{inr(p.amt || FEE)} · {p.days || 365} days</T></View><Tag kind="ok">{i.ms}</Tag></Row>
        {R('Payment', pay, pc)}{p.txn ? R('Paid on', dfmt(p.paidOn!) + ' · ' + (p.method || '')) : null}{p.end ? R('Valid till', dfmt(p.end) + (left! > 0 ? ` · ${left} days left` : ' · expired')) : null}{p.txn ? R('Transaction ID', p.txn) : null}
      </Card>
      <H3>Payment history</H3>
      <Card>
        {led.length ? led.map((x) => <Row key={x.id} style={{ justifyContent: 'space-between', paddingVertical: 5 }}><View><T style={{ fontWeight: '600' }}>{x.type === 'renewal' ? 'Renewal' : 'Annual membership'}</T><T v="tiny">{dfmt(x.paidOn)}</T></View><View style={{ alignItems: 'flex-end' }}><T style={{ fontWeight: '700' }}>{inr(x.amt)}</T><T v="tiny" color={x.status === 'verified' ? C.ok : x.status === 'refund due' ? C.err : C.warn} bold>{x.status === 'paid' ? 'Pending' : x.status}</T></View></Row>) : <T v="small">No payments yet.</T>}
      </Card>
    </>
  );
}

const FEATS: [FeatureKey, string, any, string][] = [['chat', 'Community chat', 'chat', '#25A15A'], ['dir', 'Member directory', 'users', C.blue], ['events', 'Events', 'cal', '#7A3FD0'], ['learn', 'Learning hub', 'book', '#C26A00']];
export function AccessCard({ m }: { m: Member }) {
  const toggleRestrict = useApp((s) => s.toggleRestrict);
  const toggleBlock = useApp((s) => s.toggleBlock);
  const deact = useApp((s) => s.adminDeactivate);
  if (m.status !== 'approved' && m.status !== 'suspended') return null;
  const blocked = m.status === 'suspended', fn = m.name.split(' ')[0] || 'member';
  const Btn2 = ({ icon, text, c, onPress }: any) => <Pressable onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderTopWidth: 1, borderTopColor: '#EEF0F4' }}><Icon name={icon} size={20} color={c} /><T style={{ color: c, fontWeight: '600' }}>{text}</T></Pressable>;
  return (
    <>
      <H3>Access control</H3>
      <View style={{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, overflow: 'hidden', marginBottom: 10 }}>
        {blocked ? <View style={{ padding: 14 }}><Tag kind="e">Blocked</Tag><T v="small" style={{ marginTop: 6 }}>{m.blockReason ? 'Reason: ' + m.blockReason : 'No reason recorded.'}</T></View> :
          FEATS.map(([k, l, ic, col], i) => (
            <Pressable key={k} onPress={() => toggleRestrict(m.id, k)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14, borderTopWidth: i ? 1 : 0, borderTopColor: '#EEF0F4' }}>
              <Icon name={ic} size={20} color={col} /><T style={{ flex: 1, fontWeight: '600' }}>{l}</T><Toggle on={!m.restrict?.[k]} onPress={() => toggleRestrict(m.id, k)} />
            </Pressable>
          ))}
      </View>
      <View style={{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, overflow: 'hidden' }}>
        {blocked ? <Btn2 icon="check" text={`Unblock ${fn}`} c={C.ok} onPress={async () => { if (await confirmDlg(`Unblock ${m.name}?`)) toggleBlock(m.id); }} /> : (
          <>
            <Btn2 icon="ban" text={`Block ${fn}`} c={C.err} onPress={async () => { if (await confirmDlg(`Block ${m.name}?`, { ok: 'Block', danger: true })) toggleBlock(m.id); }} />
            <Btn2 icon={m.deact ? 'check' : 'x'} text={m.deact ? 'Reactivate profile' : 'Deactivate profile'} c={C.err} onPress={async () => { if (await confirmDlg(`${m.deact ? 'Reactivate' : 'Deactivate'} ${m.name}'s profile?`)) deact(m.id); }} />
          </>
        )}
      </View>
    </>
  );
}

export function ProfileView({ m, own }: { m: Member; own: boolean }) {
  const { go } = useGo();
  const state = useApp();
  const admin = isAdmin(state);
  const decide = state.decide;
  const isAd = m.role === 'BBC Skin Admin';
  const posts = state.msgs.filter((x) => x.by === m.id && x.ty !== 'Message').slice(-3).reverse();
  const am = admin && !own && !isAd;
  const ln = (children: React.ReactNode, style?: any) => <View style={[{ backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 14, marginBottom: 4 }, style]}>{children}</View>;
  const showCtl = admin && !own && !isProtected(state, m) && m.status !== 'approved' && m.status !== 'suspended';
  return (
    <>
      <View style={{ backgroundColor: '#fff', borderRadius: 18, overflow: 'hidden', marginBottom: 10, shadowColor: '#0B2B5E', shadowOpacity: 0.18, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4 }}>
        <LinearGradient colors={['#0B2B5E', '#1B57C6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ height: 100 }} />
        <View style={{ marginTop: -46, marginLeft: 16 }}>
          <View style={{ width: 90, height: 90, borderRadius: 45, borderWidth: 4, borderColor: '#fff', backgroundColor: '#fff' }}><Avatar name={m.name} img={m.img} size={82} /></View>
          {!isAd && m.status === 'approved' ? <View style={{ position: 'absolute', left: 66, top: 62, width: 28, height: 28, borderRadius: 14, backgroundColor: '#0A66C2', borderWidth: 3, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={13} color="#fff" /></View> : null}
        </View>
        <View style={{ padding: 16, paddingTop: 8 }}>
          <T style={{ fontSize: 21, fontWeight: '800', color: C.navy }}>{m.biz}</T>
          <T style={{ marginTop: 2 }}>{m.name} · {m.desig}</T>
          <Row gap={4} style={{ marginVertical: 6 }}><Icon name="pin" size={14} color={C.mut} /><T v="small" style={{ flex: 1 }}>{m.loc} · {m.ind}</T></Row>
          <Row gap={6} style={{ flexWrap: 'wrap' }}>{isAd ? <Tag kind="o">Official BBC Skin account</Tag> : <Tag>Member since {m.since || '2025'}</Tag>}{m.status !== 'approved' ? statusTag(m.status) : null}</Row>
          {own ? <Row gap={8} style={{ marginTop: 6 }}><View style={{ flex: 1 }}><Btn title="Edit profile" onPress={() => go('EditProfile')} /></View>{!isAd ? <View style={{ flex: 1 }}><Btn title="My catalogue" v="light" onPress={() => go('MyCatalogue')} /></View> : null}</Row>
            : m.status === 'approved' && !isAd && !admin ? <Btn title="Mention in community" icon="chat" onPress={() => go('Community', { mention: m.name })} /> : null}
        </View>
      </View>
      {m.need ? <><H3>Needed services</H3>{ln(<Row style={{ alignItems: 'center' }}><View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: '#FCDDCB', alignItems: 'center', justifyContent: 'center' }}><Icon name="search" size={17} color="#E8590C" /></View><T style={{ flex: 1, fontWeight: '700' }}>{m.need}</T></Row>, { backgroundColor: '#FFF3E8', borderColor: '#F8D9BF' })}</> : !isAd ? <><H3>Needed services</H3>{ln(<T v="small">No specific needs listed yet.</T>)}</> : null}
      {m.desc ? <><H3>About business</H3>{ln(<T>{m.desc}</T>)}</> : null}
      <H3>Services</H3>
      {ln(<>{m.services.length ? m.services.map((x) => <Row key={x} gap={10} style={{ paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: '#EEF1F6' }}><View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center' }}><Icon name="check" size={14} color={C.blue} /></View><T style={{ flex: 1, fontWeight: '600' }}>{x}</T></Row>) : <T v="small">No services listed.</T>}{m.offer ? <View style={{ marginTop: 10, backgroundColor: '#EEF4FD', borderRadius: 12, padding: 12 }}><T style={{ fontWeight: '800', color: C.blue, fontSize: 12, letterSpacing: 0.5, textTransform: 'uppercase' }}>What we offer</T><T style={{ fontWeight: '700', marginTop: 2 }}>{m.offer}</T></View> : null}</>)}
      {!isAd ? (<><H3>{`Catalogue (${m.cat.length})`}</H3>{ln(m.cat.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{m.cat.map((c) => <View key={c.id} style={{ width: '48%', flexGrow: 1, borderWidth: 1, borderColor: C.line, borderRadius: 14, overflow: 'hidden' }}><View style={{ height: 90, backgroundColor: '#E8EDF5', alignItems: 'center', justifyContent: 'center' }}><Icon name="box" size={30} color="#7B8798" /></View><View style={{ padding: 9 }}><T style={{ fontWeight: '700', fontSize: 13.5 }} lines={2}>{c.n}</T>{c.p ? <T v="small" color={C.blue} bold>{c.p}</T> : null}<T v="tiny" lines={2}>{c.d}</T></View></View>)}</View> : <T v="small">No catalogue items yet.</T>)}</>) : null}
      {posts.length ? <><H3>Shared in community</H3><Card>{posts.map((x) => <View key={x.id} style={{ borderLeftWidth: 3, borderLeftColor: C.navy, backgroundColor: '#F4F8FD', padding: 8, marginBottom: 8, borderTopRightRadius: 10, borderBottomRightRadius: 10 }}><T style={{ fontWeight: '700' }}>{x.ty === 'Opportunity' ? '💼 Opportunity' : '📣 Activity'} <T v="tiny">· {fmt(x.ts)}</T></T><T>{x.tx}</T></View>)}</Card></> : null}
      {am ? (
        <>
          <H3>Membership details</H3>
          <Card><T v="small">Admin only · {m.email} · {m.phone}</T><MembershipBox m={m} /></Card>
          <PayCard m={m} />
          {actOf(m) !== 'na' ? <><H3>Community activity</H3><Card><Row><ActTag m={m} /><T v="small">Last active {agoTxt(m.lastActive)}</T></Row><Row style={{ marginTop: 10 }}><View style={{ flex: 1 }}><T v="tiny">Messages sent</T><T style={{ fontWeight: '700' }}>{nMsgs(state, m)}</T></View><View style={{ flex: 1 }}><T v="tiny">Events joined</T><T style={{ fontWeight: '700' }}>{nEvts(state, m)}</T></View></Row></Card></> : null}
          <AccessCard m={m} />
        </>
      ) : null}
      {showCtl ? (
        <>
          <H3>Admin controls</H3>
          <Card>
            {m.status === 'pending' || memberInfo(m).paid ? (
              <>
                {payOk(m) && (m.status === 'pending' || m.plan?.renewPending) ? <Btn title="Verify payment & approve" v="ok" onPress={async () => { if (await confirmDlg(`Verify payment of ${inr(m.plan?.amt || FEE)} (${m.plan?.method} · ${m.plan?.txn}) and approve ${m.name}?`)) decide(m.id, 'approved'); }} /> : <T v="small" color={C.err}>Payment not received. This member cannot be approved until a payment is recorded.</T>}
                {m.status === 'pending' ? <Btn title="Reject" v="danger" onPress={async () => { if (await confirmDlg(`Reject ${m.name}? The payment will be marked for refund.`, { danger: true, ok: 'Reject' })) decide(m.id, 'rejected'); }} /> : null}
              </>
            ) : <T v="small">Plan expired. Waiting for the member to renew and pay.</T>}
          </Card>
        </>
      ) : null}
    </>
  );
}

export function ProfileScreen() {
  const route = useRoute<any>();
  const m = useApp((s) => getMember(s, route.params?.id));
  const me = useMe();
  const admin = useApp(isAdmin);
  return (
    <Screen header={<Header title="Business profile" back />}>
      {m && (m.status === 'approved' || admin) ? <ProfileView m={m} own={m.id === me?.id} /> : <Empty>Profile not available.</Empty>}
    </Screen>
  );
}