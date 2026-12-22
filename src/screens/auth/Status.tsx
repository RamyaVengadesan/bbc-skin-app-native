import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DAYS, FEE, PLAN_NAME } from '../../config';
import { dfmt, inr } from '../../lib/format';
import { LOGO_BBC } from '../../lib/img';
import { useGo } from '../../navigation/useGo';
import { useApp, useMe } from '../../store/app';
import { useReg } from '../../store/reg';
import { toast } from '../../store/toast';
import { C } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Btn, Card, Row, T, Tag } from '../../ui/kit';
import { CenterScreen } from './parts';

export function PendingScreen() {
  const me = useMe();
  const logout = useApp((s) => s.logout);
  const ins = useSafeAreaInsets();
  const p = me?.plan, has = !!p?.txn;
  const K = (l: string, v: string) => <Row key={l} style={{ justifyContent: 'space-between', paddingVertical: 7, borderTopWidth: 1, borderTopColor: '#EDF2F9' }}><T v="small">{l}</T><T style={{ fontWeight: '700', fontSize: 13.5, flexShrink: 1, textAlign: 'right' }}>{v}</T></Row>;
  const T3 = [['Paid', 1], ['Verification', 2], ['Approved', 0]] as const;
  return (
    <View style={{ flex: 1, backgroundColor: C.canvas }}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={{ paddingBottom: ins.bottom + 24 }}>
        <View style={{ backgroundColor: C.navy, alignItems: 'center', paddingTop: ins.top + 24, paddingBottom: 34, paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, borderBottomWidth: 3, borderBottomColor: C.magenta }}>
          <Image source={LOGO_BBC} style={{ width: 54, height: 54, borderRadius: 27, backgroundColor: '#fff' }} />
          <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginTop: 14 }}><Icon name="check" size={32} color={C.ok} /></View>
          <T color="#fff" style={{ fontSize: 22, fontWeight: '800', marginTop: 10 }}>{has ? 'Payment successful' : 'Registration received'}</T>
          {has ? <T color="#fff" style={{ fontSize: 28, fontWeight: '800' }}>{inr(p!.amt || FEE)}</T> : null}
          <View style={{ backgroundColor: 'rgba(255,255,255,.16)', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 6, marginTop: 8 }}><T color="#fff" v="small">● Awaiting admin approval</T></View>
        </View>
        <View style={{ padding: 16, width: '100%', maxWidth: 460, alignSelf: 'center' }}>
          <Card>
            {has ? [K('Plan', `Annual · ${DAYS} days`), K('Method', p!.method || '—'), K('Transaction', p!.txn || ''), K('Date', dfmt(p!.paidOn || Date.now()))] : K('Status', 'Pending approval')}
          </Card>
          <Row style={{ justifyContent: 'space-between', marginVertical: 10, paddingHorizontal: 12 }}>
            {T3.map(([l, st], i) => (
              <View key={l} style={{ alignItems: 'center', gap: 5, flex: 1 }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: st === 1 ? C.ok : st === 2 ? C.blue : '#D0D5DD' }}>{st === 1 ? <Icon name="check" size={14} color="#fff" /> : <T color="#fff" style={{ fontWeight: '700', fontSize: 12 }}>{i + 1}</T>}</View>
                <T v="tiny" style={{ fontWeight: st ? '700' : '400' }}>{l}</T>
              </View>
            ))}
          </Row>
          <T v="small" center>A BBC Skin administrator must verify your payment before you can enter the member area.</T>
          <Btn title="Check my status" onPress={() => toast('Still pending. An administrator has not decided yet.')} />
          <Btn title="Back to login" v="light" onPress={logout} />
        </View>
      </ScrollView>
    </View>
  );
}

function Simple({ tag, kind, title, text, children }: { tag: string; kind: 'w' | 'e'; title: string; text: string; children?: React.ReactNode }) {
  const logout = useApp((s) => s.logout);
  return (
    <CenterScreen>
      <Tag kind={kind} style={{ paddingHorizontal: 16, paddingVertical: 8 }}>{tag}</Tag>
      <T v="title" center style={{ marginTop: 14 }}>{title}</T>
      <T v="small" center style={{ maxWidth: 300, marginTop: 6 }}>{text}</T>
      {children}
      <Btn title="Back to login" v="light" onPress={logout} style={{ alignSelf: 'stretch' }} />
    </CenterScreen>
  );
}
export const RejectedScreen = () => <Simple tag="Not approved" kind="e" title="Registration not approved" text="Please contact the BBC Skin team for details. Any payment received will be refunded." />;
export function SuspendedScreen() {
  const me = useMe();
  return <Simple tag="Account blocked" kind="e" title="Your account is blocked" text={`${me?.blockReason ? 'Reason: ' + me.blockReason + '. ' : ''}Please contact the BBC Skin team to restore access.`} />;
}

export function ExpiredScreen() {
  const me = useMe();
  const { go } = useGo();
  const reset = useReg((s) => s.reset);
  const patch = useReg((s) => s.patch);
  const p = me?.plan;
  return (
    <Simple tag="Membership expired" kind="e" title="Your plan has ended" text={`Your ${PLAN_NAME} ended on ${p?.end ? dfmt(p.end) : '—'}. Renew to get back into the community.`}>
      {p?.renewPending ? (
        <Card style={{ marginTop: 14, alignSelf: 'stretch' }}><T style={{ fontWeight: '700' }}>Renewal payment received</T><T v="small">{inr(p.amt || FEE)} · {p.method} · {p.txn}{'\n'}A BBC Skin administrator is verifying it. You will get an in-app alert once approved.</T></Card>
      ) : (
        <>
          <Card style={{ marginTop: 14, alignSelf: 'stretch' }}><T style={{ fontWeight: '700' }}>{PLAN_NAME}</T><T v="small">{inr(FEE)} for {DAYS} days · all member features included.</T></Card>
          <Btn title={`Renew for ${inr(FEE)}`} v="accent" style={{ alignSelf: 'stretch' }} onPress={() => { reset(false); patch({ pm: 'qr' }); go('Renew'); }} />
        </>
      )}
    </Simple>
  );
}
