import { DAY_MS } from '../config';

export const inr = (n: number) => '₹' + Number(n).toLocaleString('en-IN');
const pad = (n: number) => String(n).padStart(2, '0');
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => ymd(new Date());
export const dplus = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
export const ago = (min: number) => Date.now() - min * 60_000;

export const dfmt = (ts: number) =>
  new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
export const fmt = (ts: number) =>
  new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
export const tm = (ts: number) => new Date(ts).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
export const dstr = (d: string) =>
  new Date(d + 'T00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
export const mon = (d: string) => new Date(d + 'T00:00').toLocaleString('en', { month: 'short' });
export const day2 = (d: string) => d.slice(8, 10);
export const ini = (n: string) => n.split(' ').map((x) => x[0]).slice(0, 2).join('').toUpperCase();
export const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
export const fsz = (n: number) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
export const agoTxt = (ts?: number) => {
  if (!ts) return 'no activity yet';
  const d = Math.floor((Date.now() - ts) / DAY_MS);
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago';
};
export const dayLabel = (ts: number) => {
  const dd = new Date(ts).toDateString();
  if (dd === new Date().toDateString()) return 'Today';
  if (dd === new Date(Date.now() - DAY_MS).toDateString()) return 'Yesterday';
  return new Date(ts).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};
export const isUrl = (u?: string) => /^https?:\/\/\S+$/i.test(u || '');
export const digits = (s: string) => (s || '').replace(/\D/g, '');
export const luhn = (n: string) => {
  let t = 0, d = false;
  for (let i = n.length - 1; i >= 0; i--) { let x = +n[i]; if (d) { x *= 2; if (x > 9) x -= 9; } t += x; d = !d; }
  return t % 10 === 0;
};
export const cardBrand = (n: string) => {
  const s = digits(n);
  return /^4/.test(s) ? 'VISA' : /^(5[1-5]|2[2-7])/.test(s) ? 'MASTERCARD' : /^(60|65|81|82|508)/.test(s) ? 'RUPAY' : /^3[47]/.test(s) ? 'AMEX' : '';
};
export const txnId = () => 'BBC' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 900 + 100);
