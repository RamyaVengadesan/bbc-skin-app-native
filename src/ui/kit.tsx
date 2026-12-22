import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { ReactNode, useState } from 'react';
import {
  ActivityIndicator, Modal, Pressable, ScrollView, StyleProp, StyleSheet, Text, TextInput, TextInputProps, TextStyle, View, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useR } from '../lib/responsive';
import { imgSrc, BALSAM_DARK, BALSAM_LIGHT } from '../lib/img';
import { ini } from '../lib/format';
import { C, R, shadow } from '../theme';
import { Icon, IconName } from './Icon';

/* ---------------------------------- Text ---------------------------------- */
type TV = 'title' | 'h2' | 'h3' | 'body' | 'small' | 'tiny' | 'label' | 'cap';
export function T({ v = 'body', color, style, children, bold, center, lines, ...rest }: {
  v?: TV; color?: string; style?: StyleProp<TextStyle>; children?: ReactNode; bold?: boolean; center?: boolean; lines?: number; onPress?: () => void; adjustsFontSizeToFit?: boolean; minimumFontScale?: number;
}) {
  const { fs } = useR();
  const flat = StyleSheet.flatten(style) as TextStyle | undefined;
  const autoLh = flat?.fontSize != null && flat.lineHeight == null ? { lineHeight: Math.round(flat.fontSize * 1.25) } : null;
  const base: Record<TV, TextStyle> = {
    title: { fontSize: fs(22), fontWeight: '800', color: C.navy },
    h2: { fontSize: fs(18), fontWeight: '700', color: C.navy },
    h3: { fontSize: fs(15.5), fontWeight: '700', color: C.ink },
    body: { fontSize: fs(14.5), color: C.ink, lineHeight: fs(21) },
    small: { fontSize: fs(13), color: C.mut, lineHeight: fs(18) },
    tiny: { fontSize: fs(11.5), color: C.mut },
    label: { fontSize: fs(13), fontWeight: '600', color: C.ink },
    cap: { fontSize: fs(12), fontWeight: '700', color: C.navy, letterSpacing: 0.6, textTransform: 'uppercase' },
  };
  return (
    <Text
      maxFontSizeMultiplier={1.25}
      numberOfLines={lines}
      ellipsizeMode="tail"
      style={[base[v], autoLh, { flexShrink: 1 }, bold && { fontWeight: '700' }, center && { textAlign: 'center' }, color ? { color } : null, style]}
      {...rest}
    >
      {children}
    </Text>
  );
}

/* ---------------------------------- Card ---------------------------------- */
export function Card({ children, style, onPress, pad = 13, accent }: { children?: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; pad?: number; accent?: string }) {
  const s: ViewStyle = { backgroundColor: C.card, borderRadius: R.md, borderWidth: 1, borderColor: C.line, padding: pad, marginBottom: 10, ...(accent ? { borderLeftWidth: 4, borderLeftColor: accent } : null) };
  if (onPress) return <Pressable onPress={onPress} android_ripple={{ color: '#0B2B5E14' }} style={({ pressed }) => [s, style, pressed && { opacity: 0.92 }]}>{children}</Pressable>;
  return <View style={[s, style]}>{children}</View>;
}

/* --------------------------------- Buttons -------------------------------- */
type BV = 'primary' | 'light' | 'outline' | 'ok' | 'accent' | 'danger' | 'ghost';
export function Btn({ title, onPress, v = 'primary', small, icon, disabled, loading, style, full = true }: {
  title: string; onPress?: () => void; v?: BV; small?: boolean; icon?: IconName; disabled?: boolean; loading?: boolean; style?: StyleProp<ViewStyle>; full?: boolean;
}) {
  const { fs } = useR();
  const bg = { primary: C.blue, light: '#fff', outline: '#fff', ok: C.ok, accent: C.magenta, danger: '#fff', ghost: 'transparent' }[v];
  const fg = { primary: '#fff', light: C.navy, outline: C.navy, ok: '#fff', accent: '#fff', danger: C.err, ghost: C.blue }[v];
  const border = v === 'light' ? C.line : v === 'outline' ? C.navy : v === 'danger' ? C.line : 'transparent';
  const st: ViewStyle = {
    backgroundColor: bg, borderColor: border, borderWidth: border === 'transparent' ? 0 : 1.5, borderRadius: small ? 20 : 12,
    paddingVertical: small ? 8 : 13, paddingHorizontal: small ? 14 : 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    opacity: disabled ? 0.55 : 1, alignSelf: small || !full ? 'flex-start' : 'stretch', marginTop: small ? 0 : 10,
  };
  return (
    <Pressable disabled={disabled || loading} onPress={onPress} accessibilityRole="button" accessibilityLabel={title}
      style={({ pressed }) => [st, pressed && { opacity: 0.85, transform: [{ scale: 0.985 }] }, style]}>
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Icon name={icon} size={small ? 15 : 18} color={fg} /> : null}
      <Text maxFontSizeMultiplier={1.2} style={{ color: fg, fontWeight: '700', fontSize: fs(small ? 13 : 15) }}>{title}</Text>
    </Pressable>
  );
}

/* ----------------------------------- Tag ---------------------------------- */
export function Tag({ children, kind = 'n', style }: { children: ReactNode; kind?: 'n' | 'ok' | 'w' | 'e' | 'o'; style?: StyleProp<ViewStyle> }) {
  const m = { n: [C.blueSoft, C.navy], ok: [C.okBg, C.ok], w: [C.warnBg, C.warn], e: [C.errBg, C.err], o: [C.navy, '#fff'] }[kind];
  return (
    <View style={[{ backgroundColor: m[0], borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start' }, style]}>
      <Text maxFontSizeMultiplier={1.2} style={{ color: m[1], fontSize: 12, fontWeight: '700' }}>{children}</Text>
    </View>
  );
}
export const statusTag = (s: string) => {
  const k = ({ approved: 'ok', published: 'ok', pending: 'w', draft: 'w', unpublished: 'w', archived: 'w', rejected: 'e', suspended: 'e', expired: 'e', cancelled: 'e' } as Record<string, 'ok' | 'w' | 'e'>)[s] || 'n';
  return <Tag kind={k}>{s === 'suspended' ? 'blocked' : s === 'approved' ? 'active' : s}</Tag>;
};

/* --------------------------------- Chips ---------------------------------- */
export function Chips<V extends string>({ items, value, onChange, style }: { items: { v: V; label: string }[]; value: V; onChange: (v: V) => void; style?: StyleProp<ViewStyle> }) {
  const { fs } = useR();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[{ flexGrow: 0, marginBottom: 12 }, style]} contentContainerStyle={{ gap: 6, paddingVertical: 2, paddingRight: 8 }}>
      {items.map((it) => {
        const on = it.v === value;
        return (
          <Pressable key={it.v} onPress={() => onChange(it.v)} style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: on ? C.navy : '#fff', borderWidth: 1, borderColor: on ? C.navy : C.line }}>
            <Text maxFontSizeMultiplier={1.2} style={{ fontSize: fs(13), color: on ? '#fff' : C.mut, fontWeight: on ? '700' : '500' }}>{it.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/* --------------------------------- Avatar --------------------------------- */
export function Avatar({ name, img, size = 44, online, ring, color }: { name: string; img?: string | number | null; size?: number; online?: boolean; ring?: boolean; color?: string }) {
  const src = imgSrc(img);
  const bg = color || C.navy;
  const fg = bg === '#fff' || bg === '#FFFFFF' ? C.navy : '#fff';
  return (
    <View style={{ width: size, height: size }}>
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderWidth: ring ? 2 : 0, borderColor: '#fff' }}>
        {src ? <Image source={src} style={StyleSheet.absoluteFill} contentFit="cover" transition={120} /> : <Text maxFontSizeMultiplier={1} style={{ color: fg, fontWeight: '700', fontSize: Math.round(size * 0.36) }}>{ini(name || 'M')}</Text>}
      </View>
      {online ? <View style={{ position: 'absolute', right: 0, bottom: 0, width: Math.max(9, size * 0.26), height: Math.max(9, size * 0.26), borderRadius: 99, backgroundColor: '#1E9E57', borderWidth: 2, borderColor: '#fff' }} /> : null}
    </View>
  );
}

/* --------------------------------- Layout --------------------------------- */
export function Row({ children, style, gap = 12, onPress }: { children?: ReactNode; style?: StyleProp<ViewStyle>; gap?: number; onPress?: () => void }) {
  const s: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap };
  return onPress ? <Pressable onPress={onPress} style={[s, style]}>{children}</Pressable> : <View style={[s, style]}>{children}</View>;
}
export const Grow = ({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[{ flex: 1, minWidth: 0 }, style]}>{children}</View>;
export const Hr = ({ style }: { style?: StyleProp<ViewStyle> }) => <View style={[{ height: 1, backgroundColor: C.line }, style]} />;
export const Gap = ({ h = 10 }: { h?: number }) => <View style={{ height: h }} />;

export function Empty({ children }: { children: ReactNode }) {
  return <View style={{ alignItems: 'center', padding: 28 }}><T v="small" center>{children}</T></View>;
}
export function Lab({ children }: { children: ReactNode }) {
  return <T v="cap" style={{ marginTop: 4, marginBottom: 8, marginLeft: 4, color: C.navy }}>{children}</T>;
}
export function H3({ children, icon, right, onRight, bar }: { children: ReactNode; icon?: IconName; right?: string; onRight?: () => void; bar?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 18, marginBottom: 8, marginHorizontal: 2 }}>
      {icon ? <Icon name={icon} size={17} color={C.blue} /> : bar ? <View style={{ width: 3, height: 14, borderRadius: 2, backgroundColor: '#F05A28' }} /> : null}
      <T v="cap" style={{ flex: 1 }}>{children}</T>
      {right ? <Pressable onPress={onRight} hitSlop={10}><T v="label" color={C.blue}>{right}</T></Pressable> : null}
    </View>
  );
}

/* ---------------------------------- Inputs -------------------------------- */
export function Field({ label, icon, error, right, style, inputStyle, ...p }: TextInputProps & { label?: string; icon?: IconName; error?: string; right?: ReactNode; style?: StyleProp<ViewStyle>; inputStyle?: StyleProp<TextStyle> }) {
  const { fs } = useR();
  const [focus, setFocus] = useState(false);
  return (
    <View style={style}>
      {label ? <T v="label" style={{ marginTop: 14, marginBottom: 5, marginLeft: 2 }}>{label}</T> : null}
      <View style={{ flexDirection: 'row', alignItems: p.multiline ? 'flex-start' : 'center', gap: 8, borderWidth: 1.5, borderColor: error ? C.errDeep : focus ? C.blue : '#BCCDE4', backgroundColor: focus ? '#fff' : '#F9FBFE', borderRadius: 12, paddingHorizontal: 12, minHeight: p.multiline ? 96 : 48 }}>
        {icon ? <View style={{ marginTop: p.multiline ? 13 : 0 }}><Icon name={icon} size={18} color={C.mut} /></View> : null}
        <TextInput
          placeholderTextColor="#98A2B3" maxFontSizeMultiplier={1.2}
          onFocus={(e) => { setFocus(true); p.onFocus?.(e); }} onBlur={(e) => { setFocus(false); p.onBlur?.(e); }}
          style={[{ flex: 1, minWidth: 0, paddingVertical: p.multiline ? 12 : 12, fontSize: fs(15), color: C.ink, textAlignVertical: p.multiline ? 'top' : 'center', minHeight: p.multiline ? 90 : undefined }, inputStyle]}
          {...p}
        />
        {right}
      </View>
      {error ? <T v="small" color={C.errDeep} style={{ marginTop: 4, marginLeft: 2 }}>{error}</T> : null}
    </View>
  );
}

export function PasswordField(p: TextInputProps & { label?: string; error?: string }) {
  const [show, setShow] = useState(false);
  return (
    <Field icon="lock" {...p} secureTextEntry={!show} autoCapitalize="none" autoCorrect={false}
      right={<Pressable hitSlop={10} onPress={() => setShow((x) => !x)}><T v="label" color={C.navy} style={{ fontWeight: '700' }}>{show ? 'Hide' : 'Show'}</T></Pressable>} />
  );
}

export function SearchBox({ value, onChangeText, placeholder, style, onFilter, filterCount }: { value: string; onChangeText: (t: string) => void; placeholder: string; style?: StyleProp<ViewStyle>; onFilter?: () => void; filterCount?: number }) {
  const { fs } = useR();
  return (
    <View style={[{ flexDirection: 'row', gap: 8, marginBottom: 10 }, style]}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, borderRadius: 24, paddingHorizontal: 14 }}>
        <Icon name="search" size={18} color={C.mut} />
        <TextInput value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#98A2B3" returnKeyType="search" autoCorrect={false}
          style={{ flex: 1, minWidth: 0, paddingVertical: 11, fontSize: fs(14.5), color: C.ink }} maxFontSizeMultiplier={1.2} />
        {value ? <Pressable hitSlop={10} onPress={() => onChangeText('')}><Icon name="x" size={16} color={C.mut} /></Pressable> : null}
      </View>
      {onFilter ? (
        <Pressable onPress={onFilter} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: filterCount ? C.navy : '#fff', borderWidth: 1, borderColor: filterCount ? C.navy : C.line, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="sliders" size={19} color={filterCount ? '#fff' : C.navy} />
          {filterCount ? <View style={{ position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.magenta, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 10.5, fontWeight: '700' }}>{filterCount}</Text></View> : null}
        </Pressable>
      ) : null}
    </View>
  );
}

export function Toggle({ on, onPress, label, sub }: { on: boolean; onPress: () => void; label?: string; sub?: string }) {
  const sw = (
    <View style={{ width: 44, height: 26, borderRadius: 13, backgroundColor: on ? C.navy : '#B9C6D6', justifyContent: 'center' }}>
      <View style={{ position: 'absolute', left: on ? 21 : 3, width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' }} />
    </View>
  );
  if (!label) return <Pressable onPress={onPress} accessibilityRole="switch" accessibilityState={{ checked: on }}>{sw}</Pressable>;
  return (
    <Pressable onPress={onPress} accessibilityRole="switch" accessibilityState={{ checked: on }} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 12 }}>
      <View style={{ flex: 1 }}><T v="label" style={{ fontSize: 14.5 }}>{label}</T>{sub ? <T v="tiny">{sub}</T> : null}</View>
      {sw}
    </Pressable>
  );
}

export function Segmented<V extends string>({ items, value, onChange }: { items: { v: V; label: string }[]; value: V; onChange: (v: V) => void }) {
  return (
    <View style={{ flexDirection: 'row', backgroundColor: '#E8EEF7', borderRadius: 12, padding: 3, borderWidth: 1, borderColor: '#D9E2F0' }}>
      {items.map((i) => {
        const on = i.v === value;
        return (
          <Pressable key={i.v} onPress={() => onChange(i.v)} style={{ flex: 1, paddingVertical: 10, borderRadius: 9, backgroundColor: on ? '#fff' : 'transparent', alignItems: 'center', ...(on ? { shadowColor: '#0B2B5E', shadowOpacity: 0.18, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2 } : null) }}>
            <T v="label" color={on ? C.navy : C.mut} style={{ fontWeight: '700' }}>{i.label}</T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Red gradient log-out button used on Settings and Profile */
export function LogoutBtn({ onPress }: { onPress: () => void }) {
  const { fs } = useR();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Log out" style={({ pressed }) => ({ marginTop: 12, opacity: pressed ? 0.9 : 1, shadowColor: '#C0382B', shadowOpacity: 0.35, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 5 })}>
      <LinearGradient colors={['#EF4D55', '#C0382B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 26, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <Icon name="out" size={18} color="#fff" />
        <Text maxFontSizeMultiplier={1.2} style={{ color: '#fff', fontWeight: '800', fontSize: fs(15.5) }}>Log out</Text>
      </LinearGradient>
    </Pressable>
  );
}

/* ---------------------------- Bottom sheet / Select ----------------------- */
export function Sheet({ visible, onClose, title, children, maxH = 0.75 }: { visible: boolean; onClose: () => void; title?: string; children: ReactNode; maxH?: number }) {
  const ins = useSafeAreaInsets();
  const { h } = useR();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View style={{ flex: 1, backgroundColor: C.scrim, justifyContent: 'flex-end' }}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={{ backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: h * maxH, paddingBottom: ins.bottom + 8, width: '100%', maxWidth: 620, alignSelf: 'center' }}>
          <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: '#D0D5DD', marginTop: 8 }} />
          {title ? <T v="h3" style={{ paddingHorizontal: 18, paddingTop: 12, paddingBottom: 6 }}>{title}</T> : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}

export function SelectField({ label, value, options, onChange, placeholder = 'Select', error, icon }: { label?: string; value: string; options: { v: string; label: string }[]; onChange: (v: string) => void; placeholder?: string; error?: string; icon?: IconName }) {
  const [open, setOpen] = useState(false);
  const cur = options.find((o) => o.v === value);
  return (
    <View>
      {label ? <T v="label" style={{ marginTop: 12, marginBottom: 5, marginLeft: 2 }}>{label}</T> : null}
      <Pressable onPress={() => setOpen(true)} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1.5, borderColor: error ? C.errDeep : '#BCCDE4', backgroundColor: '#F9FBFE', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 13 }}>
        {icon ? <Icon name={icon} size={18} color={C.mut} /> : null}
        <T style={{ flex: 1 }} color={cur ? C.ink : '#98A2B3'} lines={1}>{cur ? cur.label : placeholder}</T>
        <Icon name="chevD" size={18} color={C.mut} />
      </Pressable>
      {error ? <T v="small" color={C.errDeep} style={{ marginTop: 4, marginLeft: 2 }}>{error}</T> : null}
      <Sheet visible={open} onClose={() => setOpen(false)} title={label || placeholder}>
        <ScrollView keyboardShouldPersistTaps="handled">
          {options.map((o) => (
            <Pressable key={o.v} onPress={() => { onChange(o.v); setOpen(false); }} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#EEF0F4' }}>
              <T style={{ flex: 1, fontWeight: o.v === value ? '700' : '400' }}>{o.label}</T>
              {o.v === value ? <Icon name="check" size={18} color={C.blue} /> : null}
            </Pressable>
          ))}
        </ScrollView>
      </Sheet>
    </View>
  );
}

/* ---------------------------------- Grid ---------------------------------- */
/** Equal-width responsive grid: measures its own width so tiles always fit, whatever the screen size. */
export function Grid({ cols, gap = 8, children, style }: { cols: number; gap?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const [w, setW] = useState(0);
  const items = React.Children.toArray(children);
  const iw = w ? Math.floor((w - gap * (cols - 1)) / cols) : 0;
  return (
    <View onLayout={(e) => setW(Math.floor(e.nativeEvent.layout.width))} style={[{ flexDirection: 'row', flexWrap: 'wrap', gap }, style]}>
      {w ? items.map((c, i) => <View key={i} style={{ width: iw }}>{c}</View>) : null}
    </View>
  );
}

/* ----------------------------------- Pic ---------------------------------- */
/**
 * Image that fills its parent's width at a fixed ratio. Width is measured and the height is set in pixels,
 * because percentage-width + aspectRatio images can collapse to zero height on some Android devices.
 */
export function Pic({ source, ratio = 1, radius = 0, style, onPress, fit = 'cover' }: { source: any; ratio?: number; radius?: number; style?: StyleProp<ViewStyle>; onPress?: () => void; fit?: 'cover' | 'contain' }) {
  const [w, setW] = useState(0);
  const body = (
    <View onLayout={(e) => setW(Math.floor(e.nativeEvent.layout.width))} style={[{ width: '100%', borderRadius: radius, overflow: 'hidden', backgroundColor: '#DCE2EE' }, style]}>
      {w ? <Image source={source} style={{ width: w, height: Math.round(w / ratio) }} contentFit={fit} transition={120} /> : <View style={{ height: 1 }} />}
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{body}</Pressable> : body;
}

/* --------------------------------- Misc ---------------------------------- */
export function PoweredBy({ light, style }: { light?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: 20, marginBottom: 8 }, style]}>
      <T v="tiny" color={light ? '#DCE6FA' : C.mut} style={{ letterSpacing: 1 }}>POWERED BY</T>
      <Image source={light ? BALSAM_LIGHT : BALSAM_DARK} style={{ width: 78, height: 30 }} contentFit="contain" />
    </View>
  );
}

export function ListGroup({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ backgroundColor: '#fff', borderRadius: R.md, borderWidth: 1, borderColor: C.line, overflow: 'hidden', marginBottom: 14 }, style]}>{children}</View>;
}

export function InfoRow({ icon, label, value, first }: { icon: IconName; label: string; value: string; first?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: first ? 0 : 1, borderTopColor: '#EDF2F9', alignItems: 'flex-start' }}>
      <View style={{ marginTop: 2 }}><Icon name={icon} size={19} color={C.blue} /></View>
      <View style={{ flex: 1, minWidth: 0 }}><T v="tiny">{label}</T><T style={{ fontWeight: '600' }}>{value}</T></View>
    </View>
  );
}

export function Badge({ n, color = C.magenta, style }: { n: number | string; color?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ minWidth: 18, height: 18, borderRadius: 9, backgroundColor: color, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 }, style]}>
      <Text maxFontSizeMultiplier={1} style={{ color: '#fff', fontSize: 10.5, fontWeight: '700' }}>{n}</Text>
    </View>
  );
}

export const shadows = shadow;