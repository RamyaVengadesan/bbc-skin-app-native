import { CommonActions, useRoute } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, View } from 'react-native';
import { FEE } from '../../config';
import { dfmt, digits, inr, txnId } from '../../lib/format';
import { useGo } from '../../navigation/useGo';
import { isAdmin, useApp, useMe } from '../../store/app';
import { useReg } from '../../store/reg';
import { toast } from '../../store/toast';
import { C } from '../../theme';
import type { PayInfo, RegDraft } from '../../types';
import { Icon } from '../../ui/Icon';
import { Btn, Field, Row, T } from '../../ui/kit';
import { AuthBody, AuthHeader } from './parts';
import { PaymentPanel, validateStep } from './Register';

const STEPS: Record<string, string[]> = { qr: ['verify', 'done'], upi: ['request', 'approve', 'done'], card: ['otp', 'done'], net: ['bank', 'otp', 'done'], cash: ['record', 'done'] };
const LAB: Record<string, string> = { verify: 'Verify', request: 'Request', approve: 'Approve', otp: 'OTP', bank: 'Bank login', record: 'Record', done: 'Done' };

export const payInfo = (d: RegDraft): PayInfo => {
  const pm = d.pm || 'qr';
  const method = { qr: 'UPI QR', upi: 'UPI ID', card: 'Card', net: 'Net banking', cash: 'Cash / bank transfer' }[pm];
  const ref = pm === 'qr' ? 'UTR ' + (d.p7 || '').trim() : pm === 'upi' ? (d.p1 || '').trim() : pm === 'card' ? '•••• ' + digits(d.p2 || '').slice(-4) : pm === 'net' ? d.p5 || '' : (d.p6 || '').trim();
  return { amt: FEE, days: 365, method, ref, txn: txnId(), paidOn: Date.now() };
};

export function PayGatewayScreen() {
  const route = useRoute<any>();
  const ctx: 'reg' | 'renew' = route.params?.ctx || 'reg';
  const { nav, back } = useGo();
  const reg = useReg();
  const me = useMe();
  const createMember = useApp((s) => s.createMember);
  const finishRenew = useApp((s) => s.finishRenew);
  const [g, setG] = useState(() => ({ pm: (reg.draft.pm || 'qr') as NonNullable<RegDraft['pm']>, steps: STEPS[reg.draft.pm || 'qr'], i: 0, busy: false, bt: '', err: '', fail: false, info: payInfo(reg.draft) }));
  const [otp, setOtp] = useState('');
  const [cu, setCu] = useState('');
  const [cp, setCp] = useState('');
  const timer = useRef<any>(null);
  const k = g.steps[g.i];
  const d = reg.draft;

  const busy = (ms: number, text: string, after: () => void) => { setG((x) => ({ ...x, busy: true, bt: text, err: '' })); timer.current = setTimeout(() => { setG((x) => ({ ...x, busy: false })); after(); }, ms); };
  const next = () => {
    setG((x) => {
      if (x.steps[x.i + 1] === 'done' && useReg.getState().failNext) { useReg.getState().setFail(false); return { ...x, fail: true, busy: false }; }
      return { ...x, i: x.i + 1, err: '' };
    });
  };
  // auto steps
  useEffect(() => {
    if (g.fail || g.busy) return;
    if (k === 'verify') busy(2200, 'Checking UTR with your bank…', next);
    else if (k === 'request') busy(1800, 'Sending payment request to ' + (d.p1 || 'your UPI app') + '…', next);
    else if (k === 'record') busy(1200, 'Recording payment…', next);
  }, [g.i, g.fail]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    const h = BackHandler.addEventListener('hardwareBackPress', () => { cancel(); return true; });
    return () => h.remove();
  });

  const cancel = () => {
    if (g.busy) return toast('Payment in progress. Please wait.');
    if (k === 'done' && !g.fail) return toast('Payment complete. Tap “Submit” to finish.');
    if (ctx === 'reg' && !g.fail) toast('Not submitted. A registration needs a completed payment.');
    back();
  };
  const go = () => {
    if (g.busy || g.fail) return;
    if (k === 'otp') { if (otp.replace(/\D/g, '') !== '123456') return setG((x) => ({ ...x, err: 'Incorrect OTP. Please try again.' })); busy(1400, 'Verifying OTP…', next); }
    else if (k === 'bank') { if (!cu.trim() || !cp.trim()) return setG((x) => ({ ...x, err: 'Enter your customer ID and password.' })); busy(1500, 'Signing in to ' + (d.p5 || 'your bank') + '…', next); }
    else if (k === 'approve') busy(1400, 'Confirming with your bank…', next);
  };
  const finish = () => {
    if (ctx === 'renew') {
      const r = finishRenew(g.info);
      if (!r.ok) { toast(r.msg || 'Payment failed'); back(); return; }
      reg.reset(false);
      const routes = me?.status === 'expired' ? [{ name: 'Expired' }] : [{ name: 'Main' }, { name: 'Plan' }];
      nav.dispatch(CommonActions.reset({ index: routes.length - 1, routes }));
      return;
    }
    const m = createMember(d, g.info, reg.byAdmin);
    if (!m) { back(); return; }
    const by = reg.byAdmin; reg.reset(false);
    if (by) nav.dispatch(CommonActions.reset({ index: 1, routes: [{ name: 'Main' }, { name: 'MemberCreated', params: { id: m.id } }] }));
  };

  const mask = '+91 ••••• ' + digits(ctx === 'renew' ? me?.phone || '' : d.r4 || '').slice(-4);
  const R = (l: string, v: string) => <Row style={{ justifyContent: 'space-between', paddingVertical: 6 }}><T v="small" style={{ flex: 1 }}>{l}</T><T style={{ fontWeight: '700', fontSize: 13.5, flexShrink: 1, textAlign: 'right' }}>{v}</T></Row>;
  const Big = ({ icon, bad, ok }: { icon: string; bad?: boolean; ok?: boolean }) => <View style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: bad ? C.errBg : ok ? C.okBg : C.blueSoft }}><Icon name={icon} size={30} color={bad ? C.err : ok ? C.ok : C.blue} /></View>;
  return (
    <AuthBody header={
      <AuthHeader title="Secure payment" sub={`BBC Skin · Verified merchant · ${inr(FEE)}`} onBack={cancel} icon={<Icon name="lock" size={19} color="#fff" />} />
    }>
      <Row gap={6} style={{ flexWrap: 'wrap', marginBottom: 12 }}>
        {g.steps.map((s, j) => { const dn = j < g.i || (s === 'done' && k === 'done' && !g.fail); const on = j === g.i; return <T key={s} v="tiny" style={{ fontWeight: '700', color: dn ? C.ok : on ? C.blue : C.mut }}>{dn && j < g.i ? '✓ ' : ''}{LAB[s]}{j < g.steps.length - 1 ? '  ›' : ''}</T>; })}
      </Row>
      {g.fail ? (
        <View style={{ alignItems: 'center', gap: 8, paddingVertical: 8 }}><Big icon="x" bad /><T style={{ fontSize: 18, fontWeight: '800' }}>Payment failed</T><T v="small" center>The bank could not complete this payment. No amount was deducted.</T><Btn title="Try again" onPress={back} style={{ alignSelf: 'stretch' }} /></View>
      ) : g.busy ? (
        <View style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}><ActivityIndicator size="large" color={C.blue} /><T style={{ fontWeight: '700' }} center>{g.bt}</T><T v="small">Please don’t close or go back.</T></View>
      ) : k === 'approve' ? (
        <View style={{ alignItems: 'center', gap: 8 }}><Big icon="phone" /><T style={{ fontSize: 17, fontWeight: '800' }}>Approve in your UPI app</T><T v="small" center>Open GPay, PhonePe or Paytm, find the {inr(FEE)} request from BBC Skin and enter your UPI PIN.</T><Btn title="I’ve approved in my UPI app" onPress={go} style={{ alignSelf: 'stretch' }} /></View>
      ) : k === 'otp' ? (
        <>
          <T v="h3">Enter OTP</T><T v="small">{d.pm === 'net' ? (d.p5 || 'Your bank') + ' sent' : 'Your bank sent'} a 6-digit OTP to {mask}.</T>
          <Field value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={6} placeholder="••••••" inputStyle={{ textAlign: 'center', fontSize: 22, letterSpacing: 8 }} error={g.err} style={{ marginTop: 8 }} />
          <T v="tiny" center style={{ marginTop: 6 }}>Demo OTP: 123456</T>
          <Btn title={`Verify & pay ${inr(FEE)}`} onPress={go} />
        </>
      ) : k === 'bank' ? (
        <>
          <View style={{ backgroundColor: C.blueSoft, borderRadius: 12, padding: 12 }}><T style={{ fontWeight: '800', color: C.navy }}>{d.p5 || 'Your bank'}</T><T v="small">Net banking · secure login</T></View>
          <Field label="Customer ID" placeholder="Customer ID" value={cu} onChangeText={setCu} autoCapitalize="none" />
          <Field label="Password" placeholder="Password" secureTextEntry value={cp} onChangeText={setCp} error={g.err} />
          <Btn title="Login & continue" onPress={go} />
        </>
      ) : (
        <>
          <View style={{ alignItems: 'center', gap: 6 }}><Big icon="check" ok /><T style={{ fontSize: 19, fontWeight: '800' }}>Payment successful</T><T style={{ fontSize: 26, fontWeight: '800', color: C.navy }}>{inr(FEE)}</T></View>
          <View style={{ borderTopWidth: 1, borderTopColor: C.line, borderStyle: 'dashed', marginTop: 10, paddingTop: 6 }}>
            {R('Paid to', 'BBC Skin')}{R('Method', g.info.method)}{g.info.ref ? R('Reference', g.info.ref) : null}{R('Transaction ID', g.info.txn)}{R('Date', dfmt(g.info.paidOn))}
          </View>
          <Btn title={ctx === 'renew' ? 'Submit renewal for approval' : reg.byAdmin ? 'Submit member for approval' : 'Submit registration for approval'} onPress={finish} />
        </>
      )}
      <Row gap={6} style={{ justifyContent: 'center', marginTop: 16 }}><Icon name="lock" size={13} color={C.mut} /><T v="tiny">Encrypted checkout · Please don’t refresh or go back</T></Row>
    </AuthBody>
  );
}

export function RenewScreen() {
  const { go, back } = useGo();
  const { draft, patch, byAdmin } = useReg();
  const [errs, setErrs] = useState<Record<string, string>>({});
  const admin = useApp(isAdmin);
  useEffect(() => { if (!useReg.getState().draft.pm) patch({ pm: 'qr' }); }, []);
  return (
    <AuthBody header={<AuthHeader title="Renew membership" sub={`BBC Annual Membership · ${inr(FEE)} for 365 days`} onBack={back} />}>
      <PaymentPanel errs={errs} byAdmin={admin && byAdmin} />
      <Btn title={`Pay ${inr(FEE)} securely`} icon="lock" onPress={() => { const e = validateStep(4, draft, []); setErrs(e); if (!Object.keys(e).length) go('PayGateway', { ctx: 'renew' }); }} />
      <T v="small" center style={{ marginTop: 12 }}>A BBC Skin administrator verifies your payment before approval.</T>
    </AuthBody>
  );
}
