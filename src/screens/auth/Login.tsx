import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { SHOW_DEMO_LOGINS } from '../../config';
import { useGo } from '../../navigation/useGo';
import { useApp } from '../../store/app';
import { useReg } from '../../store/reg';
import { C } from '../../theme';
import { Icon } from '../../ui/Icon';
import { Btn, Field, PasswordField, Row, T } from '../../ui/kit';
import { AuthBody, AuthHeader } from './parts';

export function LoginScreen() {
  const { go, back } = useGo();
  const login = useApp((s) => s.login);
  const quick = useApp((s) => s.quickLogin);
  const reset = useReg((s) => s.reset);
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState<{ id?: string; pw?: string }>({});
  const submit = () => {
    const e: typeof err = {};
    if (!id.trim()) e.id = 'Enter your email or mobile number.';
    if (!pw) e.pw = 'Enter your password.';
    if (!e.id && !e.pw) { const r = login(id, pw); if (!r.ok) e.pw = r.err; }
    setErr(e);
  };
  const Q = ({ icon, color, t, s, k }: any) => (
    <Pressable onPress={() => quick(k)} style={{ flex: 1, backgroundColor: '#F2F7FE', borderWidth: 1.5, borderColor: C.line, borderRadius: 14, padding: 14, gap: 3 }}>
      <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: color, alignItems: 'center', justifyContent: 'center', marginBottom: 4 }}><Icon name={icon} size={20} color="#fff" /></View>
      <T style={{ fontWeight: '700', color: C.navy }}>{t}</T><T v="tiny">{s}</T>
    </Pressable>
  );
  return (
    <AuthBody header={<AuthHeader title="Welcome back" sub="Log in to your BBC community" onBack={back} logo />}>
      {SHOW_DEMO_LOGINS ? (
        <>
          <T v="label" color={C.navy} style={{ marginBottom: 8 }}>Quick access (prototype)</T>
          <Row gap={10}><Q icon="user" color="#1A5AD6" t="Member" s="Kumaravel" k="member" /><Q icon="shield" color="#7A3FD0" t="Admin" s="BBC Skin team" k="admin" /></Row>
          <Row gap={10} style={{ marginTop: 14 }}><View style={{ flex: 1, height: 1, backgroundColor: C.line }} /><T v="tiny">or sign in manually</T><View style={{ flex: 1, height: 1, backgroundColor: C.line }} /></Row>
        </>
      ) : null}
      <Field label="Email or mobile number" icon="mail" placeholder="you@example.com" value={id} onChangeText={setId} autoCapitalize="none" keyboardType="email-address" error={err.id} />
      <PasswordField label="Password" placeholder="Password" value={pw} onChangeText={setPw} error={err.pw} onSubmitEditing={submit} />
      <Btn title="Log in" onPress={submit} />
      <Row style={{ justifyContent: 'space-between', marginTop: 14 }}>
        <Pressable hitSlop={10} onPress={() => go('Forgot')}><T v="label" color={C.navy} style={{ fontWeight: '700', fontSize: 14.5 }}>Forgot password?</T></Pressable>
        <Pressable hitSlop={10} onPress={() => { reset(false); go('Register'); }}><T v="label" color={C.navy} style={{ fontWeight: '700', fontSize: 14.5 }}>Create account</T></Pressable>
      </Row>
    </AuthBody>
  );
}

export function ForgotScreen() {
  const { back, nav } = useGo();
  const find = useApp((s) => s.findAccount);
  const resetPw = useApp((s) => s.resetPassword);
  const [s, setS] = useState(1);
  const [id, setId] = useState('');
  const [mid, setMid] = useState(0);
  const [mask, setMask] = useState('');
  const [otp, setOtp] = useState('');
  const [exp, setExp] = useState(0);
  const [tries, setTries] = useState(0);
  const [code, setCode] = useState('');
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const [err, setErr] = useState<Record<string, string>>({});
  const gen = () => { setOtp(String(Math.floor(100000 + Math.random() * 900000))); setExp(Date.now() + 300000); setTries(0); };
  const send = () => {
    const m = find(id);
    if (!id.trim()) return setErr({ id: 'Enter your email or mobile number.' });
    if (!m) return setErr({ id: 'No account found with this email or mobile number.' });
    setMid(m.id);
    setMask(id.includes('@') ? m.email.replace(/^(.).*(@.*)$/, '$1•••$2') : '•••• •••• ' + m.phone.replace(/\D/g, '').slice(-4));
    gen(); setErr({}); setS(2);
  };
  const verify = () => {
    const o = code.replace(/\D/g, '');
    if (o.length !== 6) return setErr({ code: 'Enter the 6-digit OTP.' });
    if (Date.now() > exp) return setErr({ code: 'This OTP has expired. Tap Resend OTP.' });
    if (o !== otp) { const t = tries + 1; setTries(t); if (t >= 5) setOtp('x'); return setErr({ code: t >= 5 ? 'Too many wrong attempts. Tap Resend OTP to get a new one.' : 'Incorrect OTP. Please try again.' }); }
    setErr({}); setS(3);
  };
  const reset = () => {
    const e: Record<string, string> = {};
    if (a.length < 6) e.a = 'Use at least 6 characters.'; else if (a !== b) e.b = 'Passwords do not match.';
    setErr(e); if (Object.keys(e).length) return;
    resetPw(mid, a); nav.goBack();
  };
  const titles = ['Forgot password', 'Verify OTP', 'Create new password'];
  const subs = ['Enter your registered email or mobile number. We will send you a 6-digit OTP.', `Enter the 6-digit OTP sent to ${mask}.`, 'OTP verified. Choose a new password for your account.'];
  return (
    <AuthBody header={<AuthHeader title={titles[s - 1]} sub={subs[s - 1]} onBack={() => (s > 1 ? setS(1) : back())} />}>
      {s === 1 ? (<><Field label="Email or mobile number" icon="mail" value={id} onChangeText={setId} autoCapitalize="none" placeholder="you@example.com" error={err.id} /><Btn title="Send OTP" onPress={send} /></>) : null}
      {s === 2 ? (
        <>
          <T v="label" style={{ marginBottom: 5 }}>One-time password</T>
          <Field value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} placeholder="••••••" inputStyle={{ textAlign: 'center', fontSize: 22, letterSpacing: 8 }} error={err.code} />
          <Btn title="Verify OTP" onPress={verify} />
          <Row style={{ justifyContent: 'space-between', marginTop: 12 }}>
            <Pressable onPress={() => { gen(); setErr({}); }}><T v="label" color={C.blue}>Resend OTP</T></Pressable>
            <Pressable onPress={() => setS(1)}><T v="label" color={C.blue}>Change number / email</T></Pressable>
          </Row>
          <View style={{ marginTop: 14, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, alignItems: 'center' }}>
            <T style={{ fontWeight: '700' }}>Demo only</T>
            <T v="small" center>No SMS or email is sent in this prototype. Your OTP is</T>
            <T style={{ fontSize: 20, letterSpacing: 4, fontWeight: '800', color: C.navy }}>{otp === 'x' ? '——' : otp}</T>
          </View>
        </>
      ) : null}
      {s === 3 ? (<><PasswordField label="New password" placeholder="At least 6 characters" value={a} onChangeText={setA} error={err.a} /><PasswordField label="Confirm new password" placeholder="Repeat new password" value={b} onChangeText={setB} error={err.b} /><Btn title="Save new password" onPress={reset} /></>) : null}
    </AuthBody>
  );
}