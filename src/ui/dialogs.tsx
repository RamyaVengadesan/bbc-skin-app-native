import React, { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';
import { C } from '../theme';
import { useToast } from '../store/toast';
import { Btn, Field, T } from './kit';

type Cfg =
  | { kind: 'confirm'; message: string; ok: string; danger?: boolean; resolve: (v: boolean) => void }
  | { kind: 'form'; title: string; fields: { key: string; label: string; placeholder?: string }[]; ok: string; resolve: (v: Record<string, string> | null) => void };

const useDlg = create<{ cfg: Cfg | null; set: (c: Cfg | null) => void }>((set) => ({ cfg: null, set: (cfg) => set({ cfg }) }));

export const confirmDlg = (message: string, opts: { ok?: string; danger?: boolean } = {}) =>
  new Promise<boolean>((resolve) => useDlg.getState().set({ kind: 'confirm', message, ok: opts.ok || 'OK', danger: opts.danger, resolve }));
export const formDlg = (title: string, fields: { key: string; label: string; placeholder?: string }[], ok = 'Add') =>
  new Promise<Record<string, string> | null>((resolve) => useDlg.getState().set({ kind: 'form', title, fields, ok, resolve }));

export function DialogHost() {
  const cfg = useDlg((s) => s.cfg);
  const [vals, setVals] = useState<Record<string, string>>({});
  useEffect(() => { setVals({}); }, [cfg]);
  if (!cfg) return null;
  const close = () => useDlg.getState().set(null);
  const done = (v: any) => { close(); cfg.resolve(v); };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={() => done(cfg.kind === 'confirm' ? false : null)} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, backgroundColor: C.scrim, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, padding: 20, width: '100%', maxWidth: 360 }}>
          {cfg.kind === 'confirm' ? (
            <>
              <T style={{ marginBottom: 16 }}>{cfg.message}</T>
              <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'flex-end' }}>
                <Btn title="Cancel" v="light" small onPress={() => done(false)} />
                <Btn title={cfg.ok} v={cfg.danger ? 'accent' : 'primary'} small onPress={() => done(true)} />
              </View>
            </>
          ) : (
            <>
              <T v="h3">{cfg.title}</T>
              {cfg.fields.map((f) => (
                <Field key={f.key} label={f.label} placeholder={f.placeholder} value={vals[f.key] || ''} onChangeText={(t) => setVals((v) => ({ ...v, [f.key]: t }))} />
              ))}
              <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'flex-end', marginTop: 16 }}>
                <Btn title="Cancel" v="light" small onPress={() => done(null)} />
                <Btn title={cfg.ok} small onPress={() => done(vals)} />
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

export function ToastHost() {
  const { msg, id } = useToast();
  const ins = useSafeAreaInsets();
  const op = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState('');
  useEffect(() => {
    if (!msg) return;
    setShown(msg);
    op.setValue(0);
    Animated.sequence([Animated.timing(op, { toValue: 1, duration: 180, useNativeDriver: true }), Animated.delay(2200), Animated.timing(op, { toValue: 0, duration: 220, useNativeDriver: true })]).start();
  }, [id]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 16, right: 16, bottom: ins.bottom + 84, alignItems: 'center', opacity: op, zIndex: 99, elevation: 99 }}>
      <View style={{ backgroundColor: '#14213D', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22, maxWidth: 420 }}>
        <T v="small" color="#fff" center style={{ fontSize: 13.5 }}>{shown}</T>
      </View>
    </Animated.View>
  );
}
