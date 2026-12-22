import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import type { TextStyle } from 'react-native';

type Lib = 'f' | 'i' | 'm';
const MAP: Record<string, [Lib, string]> = {
  home: ['f', 'home'], chat: ['f', 'message-circle'], users: ['f', 'users'], cal: ['f', 'calendar'], book: ['f', 'book-open'],
  bell: ['f', 'bell'], back: ['f', 'chevron-left'], chev: ['f', 'chevron-right'], chevD: ['f', 'chevron-down'], chevU: ['f', 'chevron-up'],
  send: ['i', 'send'], clip: ['f', 'paperclip'], box: ['f', 'package'], user: ['f', 'user'], pin: ['f', 'map-pin'], search: ['f', 'search'],
  mega: ['m', 'bullhorn-outline'], bulb: ['m', 'lightbulb-on-outline'], bag: ['f', 'shopping-bag'], check: ['f', 'check'], x: ['f', 'x'],
  cog: ['f', 'settings'], plus: ['f', 'plus'], tag: ['f', 'tag'], dash: ['f', 'credit-card'], file: ['f', 'file-text'], img: ['f', 'image'],
  cam: ['f', 'camera'], phone: ['f', 'phone'], mobile: ['f', 'smartphone'], mail: ['f', 'mail'], lock: ['f', 'lock'], out: ['f', 'log-out'], shield: ['f', 'shield'],
  brief: ['f', 'briefcase'], flag: ['f', 'flag'], trash: ['f', 'trash-2'], reply: ['f', 'corner-up-left'], fwd: ['f', 'corner-up-right'], copy: ['f', 'copy'],
  ban: ['f', 'slash'], sliders: ['f', 'sliders'], grid: ['f', 'grid'], qr: ['m', 'qrcode-scan'], upi: ['f', 'smartphone'], chart: ['f', 'bar-chart'], flagO: ['f', 'flag'], card: ['f', 'credit-card'],
  net: ['m', 'bank-outline'], cash: ['m', 'cash'], dots: ['f', 'more-vertical'], mic: ['f', 'mic'], star: ['f', 'star'], eye: ['f', 'eye'],
  eyeOff: ['f', 'eye-off'], edit: ['f', 'edit-2'], link: ['f', 'link'], clock: ['f', 'clock'], info: ['f', 'info'], alert: ['f', 'alert-circle'],
  up: ['f', 'arrow-up'], poll: ['f', 'bar-chart-2'], smile: ['f', 'smile'], contact: ['f', 'user-plus'], fork: ['m', 'silverware-fork-knife'],
  factory: ['m', 'factory'], store: ['m', 'storefront-outline'], laptop: ['f', 'monitor'], heart: ['f', 'heart'], helmet: ['m', 'hard-hat'],
  shirt: ['m', 'tshirt-crew-outline'], cap: ['m', 'school-outline'], camera: ['f', 'camera'], download: ['f', 'download'], play: ['i', 'play'],
  video: ['f', 'video'], doc: ['f', 'file'], refresh: ['f', 'refresh-cw'], ext: ['f', 'external-link'], globe: ['f', 'globe'],
};

export type IconName = keyof typeof MAP | (string & {});

export function Icon({ name, size = 20, color = '#111B21', style }: { name: IconName; size?: number; color?: string; style?: TextStyle }) {
  const m = MAP[name] || MAP.info;
  if (m[0] === 'f') return <Feather name={m[1] as any} size={size} color={color} style={style} />;
  if (m[0] === 'i') return <Ionicons name={m[1] as any} size={size} color={color} style={style} />;
  return <MaterialCommunityIcons name={m[1] as any} size={size} color={color} style={style} />;
}