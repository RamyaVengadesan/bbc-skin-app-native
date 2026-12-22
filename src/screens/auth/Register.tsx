import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { DAYS, FEE, PLAN_NAME, SHOW_DEMO_LOGINS, UPI_ID, UPI_NAME } from '../../config';
import { BANKS, BANK_COLORS, IND, PLAN_SHORT } from '../../data/sectors';
import { cardBrand, digits, inr, luhn } from '../../lib/format';
import { UPI_QR } from '../../lib/img';
import { pickImage } from '../../lib/pick';
import { useGo } from '../../navigation/useGo';
import { useReg } from '../../store/reg';
import { toast } from '../../store/toast';
import { C } from '../../theme';
import type { RegDraft } from '../../types';
import { Icon } from '../../ui/Icon';
import { Avatar, Btn, Field, Row, SelectField, T, Tag } from '../../ui/kit';
import { useApp } from '../../store/app';
import { AuthBody, AuthHeader } from './parts';
import { Clipboard } from './clip';

type Errs = Record<string, string>;
export const PMS: { k: NonNullable<RegDraft['pm']>; short: string; title: string; sub: string; icon: string }[] = [
  { k: 'qr', short: 'UPI QR', title: 'UPI QR', sub: 'Scan with GPay, PhonePe or Paytm', icon: 'qr' },
  { k: 'upi', short: 'UPI ID', title: 'UPI ID', sub: 'Pay with your UPI ID', icon: 'upi' },
  { k: 'card', short: 'Card', title: 'Credit / Debit card', sub: 'Visa, Mastercard, RuPay', icon: 'card' },
  { k: 'net', short: 'Net banking', title: 'Net banking', sub: 'All major Indian banks', icon: 'net' },
  { k: 'cash', short: 'Cash / transfer', title: 'Cash / bank transfer', sub: 'Recorded by the admin', icon: 'cash' },
];

export function validateStep(s: number, d: RegDraft, emails: string[]): Errs {
  const e: Errs = {}; const g = (k: keyof RegDraft) => String((d[k] as string) || '').trim();
  if (s === 1) {
    if (g('r1').length < 2) e.r1 = 'Enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(g('r3'))) e.r3 = 'Enter a valid email address.'; else if (emails.includes(g('r3').toLowerCase())) e.r3 = 'This email is already registered.';
    if (digits(g('r4')).length < 10) e.r4 = 'Enter a valid phone number.';
    if ((d.r10 || '').length < 6) e.r10 = 'Use at least 6 characters.';
    if (d.r10 !== d.r11) e.r11 = 'Passwords do not match.';
  }
  if (s === 2) {
    if (g('r2').length < 2) e.r2 = 'Enter your business name.';
    if (g('r5').length < 2) e.r5 = 'Enter your designation.';
    if (!d.r6) e.r6 = 'Select your work category.';
    if (g('r7').length < 2) e.r7 = 'Enter your location.';
  }
  if (s === 3) {
    if (g('r8').length < 10) e.r8 = 'Describe your business (min 10 characters).';
    if (!g('r9')) e.r9 = 'List at least one service.';
    if (!d.r12) e.r12 = 'Please accept the terms to continue.';
  }
  if (s === 4) {
    const pm = d.pm;
    if (!pm) e.pay = 'Select a payment option to continue.';
    else if (pm === 'qr') { if (!/^\d{12}$/.test(g('p7'))) e.p7 = 'Enter the 12-digit UTR number shown in your UPI app after paying.'; }
    else if (pm === 'upi') { if (!/^[\w.\-]{2,}@[a-z]{2,}$/i.test(g('p1'))) e.p1 = 'Enter a valid UPI ID, e.g. name@bank.'; }
    else if (pm === 'card') {
      const n = digits(g('p2')); const x = g('p3').match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
      if (n.length < 13 || n.length > 19 || !luhn(n)) e.p2 = 'Enter a valid card number.';
      if (g('p8').length < 2) e.p8 = 'Enter the name on the card.';
      if (!x) e.p3 = 'Use MM/YY.'; else if (new Date(2000 + +x[2], +x[1], 1) <= new Date()) e.p3 = 'Card has expired.';
      if (!/^\d{3,4}$/.test(g('p4'))) e.p4 = 'Enter the 3 or 4 digit CVV.';
    } else if (pm === 'net') { if (!d.p5) e.p5 = 'Select your bank.'; }
    else if (g('p6').length < 4) e.p6 = 'Enter the receipt or reference number.';
  }
  return e;
}

export function PaymentPanel({ errs, byAdmin }: { errs: Errs; byAdmin: boolean }) {
  const { draft: d, patch } = useReg();
  const [ord] = useState(() => 'BBC' + String(Date.now()).slice(-8));
  const pms = PMS.filter((p) => p.k !== 'cash' || byAdmin);
  const cur = PMS.find((p) => p.k === d.pm);
  return (
    <>
      <View style={{ borderWidth: 1, borderColor: '#E3EAF4', borderRadius: 16, backgroundColor: '#F7FAFE', padding: 16 }}>
        <Row><Image source={require('../../../assets/images/bbc-logo.jpg')} style={{ width: 40, height: 40, borderRadius: 20 }} /><View><T style={{ fontWeight: '800', color: C.navy }}>BBC Skin</T><Row gap={4}><Icon name="check" size={12} color={C.ok} /><T v="tiny" color={C.ok} bold>Verified merchant</T></Row></View></Row>
        <View style={{ borderTopWidth: 1, borderTopColor: '#D6DFEC', borderStyle: 'dashed', marginTop: 12, paddingTop: 12 }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}><T style={{ flex: 1, fontWeight: '700', color: C.navy }}>{PLAN_NAME}</T><T style={{ fontSize: 26, fontWeight: '800', color: C.navy }}>{inr(FEE)}</T></Row>
          <Row style={{ justifyContent: 'space-between', marginTop: 6 }}><T v="tiny">Valid for {DAYS} days</T><T v="tiny">Order {ord}</T></Row>
        </View>
      </View>
      <T v="cap" style={{ marginTop: 18, marginBottom: 8, color: '#475467', fontSize: 11.5 }}>Choose how to pay</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {pms.map((p) => {
          const on = d.pm === p.k;
          return (
            <Pressable key={p.k} onPress={() => patch({ pm: p.k })} accessibilityState={{ selected: on }} style={{ width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 7, paddingHorizontal: 9, borderRadius: 12, borderWidth: 1.5, borderColor: on ? C.blue : '#DCE3EE', backgroundColor: on ? C.blueSoft : '#fff' }}>
              <View style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: on ? '#fff' : '#E8EEF9', alignItems: 'center', justifyContent: 'center' }}><Icon name={p.icon} size={16} color={C.navy} /></View><T style={{ fontWeight: '700', flexShrink: 1, color: C.navy }} lines={1}>{p.short}</T>
            </Pressable>
          );
        })}
      </View>
      {cur ? (
        <View style={{ marginTop: 14, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 12 }}>
          <T style={{ fontWeight: '700', fontSize: 15 }}>{cur.title}</T><T v="small">{cur.sub}</T>
          {d.pm === 'qr' ? (
            <>
              <View style={{ alignItems: 'center', gap: 6, marginTop: 12, padding: 14, borderRadius: 14, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff' }}>
                <Image source={UPI_QR} style={{ width: 190, height: 186 }} contentFit="contain" accessibilityLabel="Indian Overseas Bank UPI QR code" />
                <T style={{ fontWeight: '800', color: C.navy, fontSize: 16 }}>Scan &amp; pay {inr(FEE)}</T>
                <T v="small" center>{UPI_NAME}{'\n'}Indian Overseas Bank</T>
                <Pressable onPress={() => Clipboard(UPI_ID)} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: C.blueSoft, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}><T style={{ fontWeight: '700' }}>{UPI_ID}</T><Icon name="copy" size={15} color={C.blue} /></Pressable>
              </View>
              <Field label="UTR / transaction ID" icon="file" keyboardType="number-pad" maxLength={12} placeholder="12-digit UTR from your UPI app" value={d.p7 || ''} onChangeText={(t) => patch({ p7: digits(t) })} error={errs.p7} />
              <T v="small" style={{ marginTop: 4 }}>This QR does not fill the amount for you, so type {inr(FEE)} in your UPI app. After paying, copy the 12-digit UTR from the payment success screen.</T>
            </>
          ) : null}
          {d.pm === 'upi' ? (
            <>
              <Field label="UPI ID" icon="upi" autoCapitalize="none" placeholder="yourname@bank" value={d.p1 || ''} onChangeText={(t) => patch({ p1: t })} error={errs.p1} />
              <Row gap={6} style={{ marginTop: 8 }}>{['@okaxis', '@ybl', '@paytm', '@oksbi'].map((h) => <Pressable key={h} onPress={() => patch({ p1: (d.p1 || '').split('@')[0] + h })} style={{ backgroundColor: C.blueSoft, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 6 }}><T v="label" color={C.navy}>{h}</T></Pressable>)}</Row>
              <T v="small" style={{ marginTop: 6 }}>A collect request is sent to this UPI ID. Approve it with your UPI PIN.</T>
            </>
          ) : null}
          {d.pm === 'card' ? (
            <>
              <Field label="Card number" icon="lock" keyboardType="number-pad" maxLength={23} placeholder="1234 5678 9012 3456" value={d.p2 || ''} onChangeText={(t) => patch({ p2: digits(t).slice(0, 19).replace(/(.{4})/g, '$1 ').trim() })} error={errs.p2} right={<T v="tiny" style={{ fontWeight: '800' }}>{cardBrand(d.p2 || '')}</T>} />
              <Field label="Name on card" icon="user" placeholder="As printed on the card" value={d.p8 || ''} onChangeText={(t) => patch({ p8: t })} error={errs.p8} />
              <Row gap={10} style={{ alignItems: 'flex-start' }}>
                <View style={{ flex: 1 }}><Field label="Expiry" icon="cal" keyboardType="number-pad" maxLength={5} placeholder="MM/YY" value={d.p3 || ''} onChangeText={(t) => { let x = digits(t).slice(0, 4); if (x.length >= 3) x = x.slice(0, 2) + '/' + x.slice(2); patch({ p3: x }); }} error={errs.p3} /></View>
                <View style={{ flex: 1 }}><Field label="CVV" icon="lock" keyboardType="number-pad" secureTextEntry maxLength={4} placeholder="•••" value={d.p4 || ''} onChangeText={(t) => patch({ p4: digits(t).slice(0, 4) })} error={errs.p4} /></View>
              </Row>
            </>
          ) : null}
          {d.pm === 'net' ? (
            <>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                {BANKS.map((b, i) => (
                  <Pressable key={b} onPress={() => patch({ p5: b })} style={{ width: '48%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 12, borderWidth: 1.5, borderColor: d.p5 === b ? C.blue : C.line, backgroundColor: d.p5 === b ? C.blueSoft : '#fff' }}>
                    <View style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: BANK_COLORS[i], alignItems: 'center', justifyContent: 'center' }}><T color="#fff" style={{ fontSize: 11, fontWeight: '800' }}>{b.split(' ').map((w) => w[0]).join('').slice(0, 2)}</T></View>
                    <T v="small" color={C.ink} style={{ flex: 1, fontWeight: '600' }}>{b}</T>
                  </Pressable>
                ))}
              </View>
              {errs.p5 ? <T v="small" color={C.errDeep}>{errs.p5}</T> : null}
              <T v="small" style={{ marginTop: 6 }}>You will be redirected to your bank to log in securely.</T>
            </>
          ) : null}
          {d.pm === 'cash' ? <Field label="Receipt / bank reference no." icon="file" placeholder="Cash receipt or UTR number" value={d.p6 || ''} onChangeText={(t) => patch({ p6: t })} error={errs.p6} /> : null}
        </View>
      ) : <T v="small" center style={{ marginTop: 14 }}>Select a payment option to continue.</T>}
      {errs.pay ? <T v="small" color={C.errDeep} style={{ marginTop: 10 }}>{errs.pay}</T> : null}
      <Row style={{ alignItems: 'flex-start', marginTop: 16, backgroundColor: '#EAF6EF', borderWidth: 1, borderColor: '#CBE6D6', borderRadius: 12, padding: 12 }}>
        <Icon name="shield" size={17} color={C.ok} /><View style={{ flex: 1 }}><T style={{ fontWeight: '800', color: '#14653B', fontSize: 13 }}>Secure checkout</T><T v="small" color="#2C7A4F" style={{ fontSize: 12.5 }}>Your payment details are encrypted. Card details are never saved by BBC.</T></View>
      </Row>
    </>
  );
}

export function RegisterScreen() {
  const { go, back } = useGo();
  const { draft: d, patch, step, setStep, byAdmin, reset, failNext, setFail } = useReg();
  const members = useApp((s) => s.members);
  const [errs, setErrs] = useState<Errs>({});
  const T4 = ['Account', 'Business', 'About', 'Membership & payment'];
  const g = (k: keyof RegDraft) => String((d[k] as string) || '');
  const onBack = () => { setErrs({}); if (step > 1) setStep(step - 1); else { reset(false); back(); } };
  const next = () => {
    const e = validateStep(step, d, members.map((m) => m.email.toLowerCase()));
    setErrs(e); if (Object.keys(e).length) return;
    if (step < 4) { setStep(step + 1); return; }
    go('PayGateway', { ctx: 'reg' });
  };
  const fill = () => {
    patch({ r1: 'Rohan Mehta', r2: 'Mehta Foods', r3: 'rohan' + (Date.now() % 100000) + '@example.com', r4: '+91 98765 43210', r5: 'Founder', r6: 'Manufacturing', r7: 'Madurai', r8: 'Packaged snacks and spices for retail partners.', r9: 'Snacks, Spices', r10: 'demo123', r11: 'demo123', r12: true, p1: 'rohan@okaxis', p7: String(Date.now()).slice(-12) });
    setErrs({}); toast('Sample details filled');
  };
  return (
    <AuthBody header={<AuthHeader title={byAdmin ? 'Create member' : 'Create your account'} sub={`Step ${step} of 4 · ${T4[step - 1]}`} onBack={onBack} progress={step / 4} />}>
      {step === 1 ? (
        <>
          <Row style={{ marginBottom: 4 }}>
            <Pressable onPress={async () => { const u = await pickImage(); if (u) patch({ img: u }); }}><View style={{ opacity: 1 }}>{d.img ? <Avatar name="" img={d.img} size={64} /> : <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' }}><Icon name="cam" size={26} color="#fff" /></View>}</View></Pressable>
            <View style={{ flex: 1 }}><T style={{ fontWeight: '700' }}>Profile photo</T><T v="small">Add your real photo (optional)</T></View>
            <Btn title="Upload" v="outline" small onPress={async () => { const u = await pickImage(); if (u) patch({ img: u }); }} />
          </Row>
          <Field label="Full name" icon="user" placeholder="Your full name" value={g('r1')} onChangeText={(t) => patch({ r1: t })} error={errs.r1} autoCapitalize="words" />
          <Field label="Email address" icon="mail" placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" value={g('r3')} onChangeText={(t) => patch({ r3: t })} error={errs.r3} />
          <Field label="Phone number" icon="phone" placeholder="+91 98765 43210" keyboardType="phone-pad" value={g('r4')} onChangeText={(t) => patch({ r4: t })} error={errs.r4} />
          <Field label="Password" icon="lock" secureTextEntry autoCapitalize="none" placeholder="Min 6 characters" value={g('r10')} onChangeText={(t) => patch({ r10: t })} error={errs.r10} />
          <Field label="Confirm password" icon="lock" secureTextEntry autoCapitalize="none" placeholder="Repeat password" value={g('r11')} onChangeText={(t) => patch({ r11: t })} error={errs.r11} />
        </>
      ) : null}
      {step === 2 ? (
        <>
          <Field label="Business name" icon="brief" placeholder="e.g. Morgan Retail Co." value={g('r2')} onChangeText={(t) => patch({ r2: t })} error={errs.r2} />
          <Field label="Designation" icon="user" placeholder="e.g. Founder" value={g('r5')} onChangeText={(t) => patch({ r5: t })} error={errs.r5} />
          <SelectField label="Work category" placeholder="Select work category" icon="tag" value={g('r6')} options={IND.map((x) => ({ v: x, label: x }))} onChange={(v) => patch({ r6: v })} error={errs.r6} />
          <Field label="Location" icon="pin" placeholder="City" value={g('r7')} onChangeText={(t) => patch({ r7: t })} error={errs.r7} />
        </>
      ) : null}
      {step === 3 ? (
        <>
          <Field label="Business description" multiline placeholder="What does your business do?" value={g('r8')} onChangeText={(t) => patch({ r8: t })} error={errs.r8} />
          <Field label="Services offered" icon="brief" placeholder="Comma separated, e.g. Web design, Hosting" value={g('r9')} onChangeText={(t) => patch({ r9: t })} error={errs.r9} />
          <Pressable onPress={() => patch({ r12: !d.r12 })} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 16 }}>
            <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: d.r12 ? C.navy : '#B8C4D6', backgroundColor: d.r12 ? C.navy : '#fff', alignItems: 'center', justifyContent: 'center' }}>{d.r12 ? <Icon name="check" size={14} color="#fff" /> : null}</View>
            <T style={{ flex: 1 }}>I accept the community terms and privacy policy.</T>
          </Pressable>
          {errs.r12 ? <T v="small" color={C.errDeep} style={{ marginTop: 4 }}>{errs.r12}</T> : null}
          <View style={{ marginTop: 16, borderRadius: 14, backgroundColor: '#F4F8FE', borderWidth: 1, borderColor: '#E3EAF4', padding: 14 }}>
            <Row gap={8}><Icon name="shield" size={16} color={C.navy} /><T style={{ fontWeight: '800', color: C.navy }}>Membership payment</T></Row>
            {[['Plan', PLAN_NAME], ['Validity', `${DAYS} days from approval`]].map(([a, b]) => <Row key={a} style={{ justifyContent: 'space-between', paddingVertical: 6 }}><T v="small">{a}</T><T style={{ fontWeight: '700', flexShrink: 1, textAlign: 'right' }}>{b}</T></Row>)}
            <Row style={{ justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#E3EAF4', paddingTop: 8 }}><T v="small">Amount to pay</T><T style={{ fontSize: 20, fontWeight: '800', color: C.navy }}>{inr(FEE)}</T></Row>
            <T v="small" style={{ marginTop: 8 }}><T v="small" bold color={C.ink}>No payment, no submission.</T> Your registration reaches BBC Skin only after the payment is completed in the next step. The app opens after admin approval, and access ends automatically after {DAYS} days.</T>
            <Row gap={6} style={{ flexWrap: 'wrap', marginTop: 8 }}>{PLAN_SHORT.map((x) => <Tag key={x}>{x}</Tag>)}</Row>
          </View>
        </>
      ) : null}
      {step === 4 ? <PaymentPanel errs={errs} byAdmin={byAdmin} /> : null}
      <Btn title={step < 3 ? 'Continue' : step === 3 ? 'Continue to payment' : `Pay ${inr(FEE)} securely`} icon={step === 4 ? 'lock' : undefined} onPress={next} />
      {step === 1 && SHOW_DEMO_LOGINS ? <Btn title="Fill sample details" v="outline" onPress={fill} /> : null}
      {step === 4 && SHOW_DEMO_LOGINS ? <Pressable onPress={() => { setFail(!failNext); toast(failNext ? 'Next payment will succeed' : 'Next payment will fail (demo)'); }} style={{ alignSelf: 'center', marginTop: 10 }}><T v="tiny" color={C.blue}>{failNext ? '✓ Next payment will fail (tap to undo)' : 'Demo: make the next payment fail'}</T></Pressable> : null}
      <T v="small" center style={{ marginTop: 12 }}>{step === 4 ? (byAdmin ? 'The new member goes to Approvals for verification.' : 'A BBC Skin administrator verifies your payment before approval.') : byAdmin ? 'The new member goes to Approvals, the same as any registration.' : 'A BBC Skin administrator reviews every registration.'}</T>
    </AuthBody>
  );
}