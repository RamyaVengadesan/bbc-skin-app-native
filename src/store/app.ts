import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  ADMIN_ID, DAY_MS, DAYS, DEMO_ADMIN_EMAIL, DEMO_MEMBER_EMAIL, FEE, LEAST_ACTIVE_DAYS, PLAN_NAME, REMINDER_DAYS,
} from '../config';
import { seedAnns, seedEvents, seedMembers, seedMsgs, seedNotifs, seedRes } from '../data/seed';
import { dfmt, inr, ymd } from '../lib/format';
import { toast } from './toast';
import { defaultPerms, PermKey } from './perms';
import type {
  ActMode, Announcement, CatalogueItem, EventItem, FeatureKey, LedgerRow, Member, MemberStatus, Msg, MsgType, Notif,
  PayInfo, PollOption, RegDraft, Resource, Role,
} from '../types';
import { digits } from '../lib/format';

/* ------------------------------------------------------------------ *
 * This store is the app's single data source. For the frontend review
 * it keeps everything on the device (AsyncStorage). When the backend is
 * approved, every action below becomes one API call and the rest of the
 * app does not change.
 * ------------------------------------------------------------------ */

export type ContentKind = 'ann' | 'ev' | 'res';
type Perms = ReturnType<typeof defaultPerms>;

interface Data {
  members: Member[];
  msgs: Msg[];
  anns: Announcement[];
  events: EventItem[];
  res: Resource[];
  notifs: Notif[];
  pref: { ann: boolean; events: boolean; msgs: boolean };
  perms: Perms;
  log: { ts: number; t: string }[];
  payments: LedgerRow[];
  session: number | null;
}

interface Actions {
  boot: () => void;
  resetDemo: () => void;
  login: (id: string, pw: string) => { ok: boolean; err?: string };
  quickLogin: (kind: 'member' | 'admin') => boolean;
  logout: () => void;
  findAccount: (id: string) => Member | undefined;
  resetPassword: (memberId: number, pw: string) => void;
  createMember: (d: RegDraft, info: PayInfo, byAdmin: boolean) => Member | null;
  finishRenew: (info: PayInfo) => { ok: boolean; msg?: string };
  saveProfile: (patch: Partial<Member>) => void;
  setAvatar: (uri: string) => void;
  saveCatalogue: (item: Omit<CatalogueItem, 'id'> & { id?: number }) => void;
  deleteCatalogue: (id: number) => void;
  setPref: (k: 'ann' | 'events' | 'msgs') => void;
  setSleep: (sleep: boolean) => void;
  deactivateSelf: () => void;
  readNotif: (id: number) => void;
  readAll: () => void;
  regEvent: (id: number) => void;
  /* chat */
  sendMsg: (m: Partial<Msg> & { tx: string }) => Msg | null;
  editMsg: (id: number, tx: string) => void;
  deleteMsg: (id: number) => void;
  react: (id: number, e: string) => void;
  star: (id: number) => void;
  report: (id: number) => void;
  forward: (id: number) => void;
  vote: (id: number, i: number) => void;
  /* admin */
  decide: (id: number, to: 'approved' | 'rejected') => void;
  bulkApprove: (ids: number[]) => number;
  toggleBlock: (id: number, reason?: string) => void;
  toggleRestrict: (id: number, f: FeatureKey) => void;
  adminDeactivate: (id: number) => void;
  togglePerm: (role: Role, k: PermKey) => void;
  saveContent: (kind: ContentKind, d: any) => void;
  togglePublish: (kind: ContentKind, id: number) => void;
  deleteContent: (kind: ContentKind, id: number) => void;
  modRemove: (id: number) => void;
  modDismiss: (id: number) => void;
  modSuspend: (msgId: number) => void;
  simSoon: () => void;
  simExpire: () => void;
  planCheck: () => void;
  trackActivity: () => void;
  /* chat presence (not persisted) */
  typing: { by: number; name: string } | null;
  setTyping: (t: { by: number; name: string } | null) => void;
  autoReply: (x: Msg) => void;
}

export type AppState = Data & Actions;

/* ------------------------------ helpers ------------------------------ */
const nid = () => Date.now() + Math.floor(Math.random() * 1000);

export const getMember = (s: Data, id: number | null | undefined) => (id == null ? undefined : s.members.find((m) => m.id === id));
export const meOf = (s: Data) => getMember(s, s.session);
export const payOk = (m: Member) => !!(m.plan && m.plan.txn && (m.plan.payStatus === 'paid' || m.plan.payStatus === 'verified'));
export const isPend = (m: Member) => (m.status === 'pending' && payOk(m)) || !!(m.plan && m.plan.renewPending);
export const dleft = (m?: Member | null) => (m && m.plan && m.plan.end ? Math.ceil((m.plan.end - Date.now()) / DAY_MS) : null);
export const liveMember = (m?: Member | null) => !!m && (m.role === 'BBC Skin Admin' || (m.status === 'approved' && !!m.plan && !!m.plan.end && m.plan.end > Date.now()));
export const canDo = (s: Data, a: PermKey) => {
  const m = meOf(s);
  return !!m && m.status === 'approved' && liveMember(m) && !!s.perms[m.role]?.[a];
};
export const isAdmin = (s: Data) => canDo(s, 'settings');
export const isProtected = (s: Data, m?: Member) => !m || m.id === s.session || m.role === 'BBC Skin Admin';
export const peopleOf = (s: Data) => s.members.filter((m) => m.status === 'approved' && m.role !== 'BBC Skin Admin');
export const visibleOf = (s: Data) => peopleOf(s).filter((m) => (m.visible && !m.sleep && !m.deact) || m.id === s.session);
export const upcomingOf = (s: Data) => s.events.filter((e) => e.status === 'published' && e.date >= ymd(new Date())).sort((a, b) => a.date.localeCompare(b.date));
export const pubAnns = (s: Data) => s.anns.filter((a) => a.status === 'published').sort((a, b) => b.d.localeCompare(a.d));
export const unreadOf = (s: Data) => s.notifs.filter((n) => !n.read && (!n.for || n.for === s.session)).length;
export const groupMembers = (s: Data) => [...s.members.filter((m) => m.role === 'BBC Skin Admin'), ...peopleOf(s)];
export const actOf = (m: Member): ActMode =>
  m.status !== 'approved' ? 'na' : m.deact ? 'deact' : m.sleep ? 'sleep' : Date.now() - (m.lastActive || 0) > LEAST_ACTIVE_DAYS * DAY_MS ? 'least' : 'active';
export const rcount = (m: Member) => (m.restrict ? Object.values(m.restrict).filter(Boolean).length : 0);
export const nMsgs = (s: Data, m: Member) => s.msgs.filter((x) => x.by === m.id).length;
export const nEvts = (s: Data, m: Member) => s.events.filter((e) => e.regs.includes(m.id)).length;
export const scoreOf = (s: Data, m: Member) => nMsgs(s, m) + nEvts(s, m) * 2;
export const ledgerOf = (s: Data, id: number) => s.payments.filter((x) => x.memberId === id).sort((a, b) => b.paidOn - a.paidOn);
export const isOnline = (s: Data, m?: Member) => {
  if (!m) return false;
  if (m.id === s.session) return true;
  if (m.status !== 'approved' || m.sleep || m.deact) return false;
  if (m.role !== 'BBC Skin Admin' && actOf(m) !== 'active') return false;
  return Date.now() - (m.lastActive || 0) < 3e5 || (m.id * 5 + Math.floor(Date.now() / 9e5)) % 3 === 0;
};

export const payValid = (info: PayInfo) =>
  !!info && info.amt === FEE && info.days === DAYS && !!info.txn &&
  (info.method === 'UPI QR' ? /^UTR \d{12}$/.test(info.ref || '') : info.method === 'Cash / bank transfer' ? (info.ref || '').length >= 4 : true);

const dupPay = (s: Data, info: PayInfo) =>
  s.payments.some((x) => x.txn === info.txn || ((info.method === 'UPI QR' || info.method === 'Cash / bank transfer') && !!info.ref && x.method === info.method && x.ref === info.ref));

const ledgerRow = (m: Member, info: PayInfo, type: 'registration' | 'renewal'): LedgerRow => ({
  id: 'PAY' + info.txn, memberId: m.id, type, txn: info.txn, ref: info.ref || '', method: info.method || '', amt: info.amt || FEE,
  paidOn: info.paidOn || Date.now(), status: 'paid', verifiedOn: null, start: null, end: null,
});

export const CANNED: Record<MsgType, string[]> = {
  Opportunity: ['Interesting opportunity! I will share it with my network.', 'This looks useful for us. Let\'s discuss the details here.'],
  Activity: ['Count me in! 🙌', 'Great initiative, thanks for sharing.'],
  Message: ['Thanks for sharing! 👍', 'Well said. Happy to collaborate.', 'Good point, thanks everyone.'],
};

/* ------------------------------ store ------------------------------ */
function freshData(): Data {
  return {
    members: seedMembers(), msgs: seedMsgs(), anns: seedAnns(), events: seedEvents(), res: seedRes(), notifs: seedNotifs(),
    pref: { ann: true, events: true, msgs: true }, perms: defaultPerms(), log: [], payments: [], session: null,
  };
}

export const useApp = create<AppState>()(
  persist(
    (set, get) => {
      /** apply a mutation to a draft copy of the data and save */
      const mut = (fn: (d: Data) => void) => {
        const s = get();
        const d: Data = {
          members: s.members.map((m) => ({ ...m, plan: m.plan ? { ...m.plan } : undefined, restrict: m.restrict ? { ...m.restrict } : undefined })),
          msgs: s.msgs.map((m) => ({ ...m })), anns: s.anns.map((a) => ({ ...a })), events: s.events.map((e) => ({ ...e, regs: [...e.regs] })),
          res: s.res.map((r) => ({ ...r })), notifs: s.notifs.map((n) => ({ ...n })), pref: { ...s.pref },
          perms: JSON.parse(JSON.stringify(s.perms)), log: [...s.log], payments: s.payments.map((p) => ({ ...p })), session: s.session,
        };
        fn(d);
        set(d);
      };
      const lg = (d: Data, t: string) => { d.log.unshift({ ts: Date.now(), t }); d.log = d.log.slice(0, 30); };
      const notify = (d: Data, ty: string, t: string, x: string, forId?: number) => {
        d.notifs.unshift({ id: nid(), ty, t, x, ts: Date.now(), read: false, for: forId });
      };
      const mb = (d: Data, id: number) => d.members.find((m) => m.id === id);

      const startPlan = (d: Data, m: Member) => {
        const p = m.plan || (m.plan = { amt: FEE, days: DAYS });
        const now = Date.now(), paid = p.paidOn || now;
        const base = p.end && p.end > paid ? p.end : paid;
        p.start = p.end && p.end > paid ? p.start : paid;
        p.end = base + DAYS * DAY_MS;
        p.payStatus = 'verified'; p.verifiedOn = now; p.renewPending = false; p.rem10 = false;
        const row = d.payments.find((x) => x.txn === p.txn);
        if (row) Object.assign(row, { status: 'verified', verifiedOn: now, start: base, end: p.end });
        notify(d, 'plan', 'Membership active', `Payment verified. Your ${PLAN_NAME} is active until ${dfmt(p.end)}.`, m.id);
      };

      return {
        ...freshData(),
        typing: null,

        /* ---------- lifecycle ---------- */
        boot: () => {
          mut((d) => {
            // drop unpaid pending registrations
            d.members = d.members.filter((m) => m.role === 'BBC Skin Admin' || m.status !== 'pending' || payOk(m));
            if (d.session && !mb(d, d.session)) d.session = null;
            d.members.forEach((m) => { if (m.role !== 'BBC Skin Admin' && m.lastActive == null) m.lastActive = Date.now() - ((m.id * 7) % 40) * DAY_MS; });
            // ledger for existing plans
            d.members.forEach((m) => {
              const p = m.plan;
              if (p && p.txn && !d.payments.some((x) => x.txn === p.txn)) {
                d.payments.push({ id: 'PAY' + p.txn, memberId: m.id, type: 'registration', txn: p.txn, ref: p.ref || '', method: p.method || '', amt: p.amt || FEE,
                  paidOn: p.paidOn || Date.now(), status: (p.payStatus as LedgerRow['status']) || 'verified', verifiedOn: p.verifiedOn || null, start: p.start || null, end: p.end || null, legacy: !!p.legacy });
              }
            });
          });
          get().planCheck();
        },
        resetDemo: () => { set({ ...freshData(), typing: null }); get().boot(); toast('Demo data reset'); },

        /* ---------- auth ---------- */
        findAccount: (id) => {
          const q = id.trim().toLowerCase();
          return get().members.find((x) => x.email.toLowerCase() === q || (!!x.phone && digits(x.phone) === digits(q) && digits(q).length >= 10));
        },
        login: (id, pw) => {
          const m = get().findAccount(id);
          if (!m || m.pw !== pw) return { ok: false, err: 'Incorrect email/mobile or password.' };
          if (m.status === 'pending' && !payOk(m)) return { ok: false, err: 'Payment is required before an account can be approved or used. Please complete registration with payment, or contact BBC Skin.' };
          mut((d) => {
            d.session = m.id;
            const x = mb(d, m.id)!;
            if (x.status === 'approved' && x.deact === 'self') { x.deact = null; x.lastActive = Date.now(); }
          });
          if (m.deact === 'self') toast('Welcome back! Your profile is active again.');
          else if (m.deact) toast('Your profile is deactivated by BBC Skin and hidden from the directory.');
          return { ok: true };
        },
        quickLogin: (kind) => {
          const email = kind === 'admin' ? DEMO_ADMIN_EMAIL : DEMO_MEMBER_EMAIL;
          const m = get().members.find((x) => x.email === email);
          if (!m) { toast('Demo account missing. Use Reset demo data.'); return false; }
          mut((d) => { d.session = m.id; });
          return true;
        },
        logout: () => mut((d) => { d.session = null; }),
        resetPassword: (id, pw) => mut((d) => { const m = mb(d, id); if (m) m.pw = pw; }),

        createMember: (r, info, byAdmin) => {
          const s = get();
          if (!payValid(info) || dupPay(s, info)) { toast('Payment is invalid or this reference was already used. Enter a new, valid payment.'); return null; }
          const g = (k: keyof RegDraft) => String((r[k] as string) || '').trim();
          const m: Member = {
            id: nid(), name: g('r1'), biz: g('r2'), email: g('r3'), phone: g('r4'), desig: g('r5'), ind: r.r6 || 'Other', loc: g('r7'), desc: g('r8'),
            services: g('r9').split(',').map((x) => x.trim()).filter(Boolean), offer: '', need: '', cat: [], img: r.img || '',
            since: String(new Date().getFullYear()), status: 'pending', role: 'Pending User', visible: true, lastActive: Date.now(), pw: r.r10 || '',
            by: byAdmin ? 'admin' : 'self', plan: { ...info, payStatus: 'paid' },
          };
          mut((d) => {
            d.members.push(m);
            d.payments.push(ledgerRow(m, m.plan as unknown as PayInfo, 'registration'));
            notify(d, 'payment', 'Payment received', `${inr(FEE)} received (Txn ${info.txn}). Waiting for admin verification.`, m.id);
            notify(d, 'payment', 'New registration with payment', `${m.name} (${m.biz}) paid ${inr(FEE)} · Txn ${info.txn}. Please verify and approve.`, ADMIN_ID);
            lg(d, (byAdmin ? 'Admin created member ' : 'New registration with payment: ') + m.name);
            if (!byAdmin) d.session = m.id;
          });
          return m;
        },
        finishRenew: (info) => {
          const s = get(), m = meOf(s);
          if (!m) return { ok: false };
          if (!payValid(info) || dupPay(s, info)) return { ok: false, msg: 'Payment is invalid or this reference was already used. Enter a new, valid payment.' };
          if (m.plan?.renewPending) return { ok: false, msg: 'A renewal is already under verification' };
          if (m.status === 'approved' && (dleft(m) ?? 0) > REMINDER_DAYS) return { ok: false, msg: `Renewal opens ${REMINDER_DAYS} days before expiry` };
          mut((d) => {
            const x = mb(d, m.id)!;
            const p = x.plan || (x.plan = { amt: FEE, days: DAYS });
            d.payments.push(ledgerRow(x, info, 'renewal'));
            Object.assign(p, info, { renewPending: true, payStatus: 'paid' });
            notify(d, 'payment', 'Renewal payment received', `${inr(FEE)} received (Txn ${info.txn}). Waiting for admin verification.`, x.id);
            notify(d, 'payment', 'Renewal payment received', `${x.name} renewed and paid ${inr(FEE)} · Txn ${info.txn}. Please verify.`, ADMIN_ID);
            lg(d, 'Renewal payment: ' + x.name);
          });
          return { ok: true };
        },

        /* ---------- member ---------- */
        saveProfile: (patch) => mut((d) => { const m = mb(d, d.session!); if (m) Object.assign(m, patch); }),
        setAvatar: (uri) => mut((d) => { const m = mb(d, d.session!); if (m) m.img = uri; }),
        saveCatalogue: (item) => mut((d) => {
          const m = mb(d, d.session!); if (!m) return;
          if (item.id) { const it = m.cat.find((x) => x.id === item.id); if (it) Object.assign(it, item); }
          else m.cat.push({ id: nid(), n: item.n, c: item.c, d: item.d, p: item.p });
        }),
        deleteCatalogue: (id) => mut((d) => { const m = mb(d, d.session!); if (m) m.cat = m.cat.filter((x) => x.id !== id); }),
        setPref: (k) => mut((d) => { d.pref[k] = !d.pref[k]; }),
        setSleep: (sleep) => mut((d) => {
          const m = mb(d, d.session!); if (!m) return;
          m.sleep = sleep; if (!sleep) m.lastActive = Date.now();
          lg(d, (sleep ? 'Sleep mode on: ' : 'Active again: ') + m.name);
        }),
        deactivateSelf: () => mut((d) => {
          const m = mb(d, d.session!); if (!m || m.role === 'BBC Skin Admin') return;
          m.deact = 'self'; lg(d, 'Profile deactivated: ' + m.name); d.session = null;
        }),
        readNotif: (id) => mut((d) => { const n = d.notifs.find((x) => x.id === id); if (n) n.read = true; }),
        readAll: () => mut((d) => { d.notifs.forEach((n) => { if (!n.for || n.for === d.session) n.read = true; }); }),
        regEvent: (id) => {
          const s = get(), e = s.events.find((x) => x.id === id);
          if (!e) return;
          if (e.date < ymd(new Date())) return toast('This event has ended');
          if (s.session != null && e.regs.includes(s.session)) return toast('You are already registered');
          mut((d) => {
            const ev = d.events.find((x) => x.id === id)!; ev.regs.push(d.session!);
            notify(d, 'event', 'Registration confirmed', ev.t, d.session!);
          });
          toast('You are registered');
        },

        /* ---------- chat ---------- */
        sendMsg: (m) => {
          const s = get();
          if (!canDo(s, 'community')) { toast('Access blocked: approved members only'); return null; }
          const x: Msg = { id: nid(), by: s.session!, ts: Date.now(), ty: m.ty || 'Message', att: [], ...m };
          mut((d) => { d.msgs.push(x); });
          return x;
        },
        editMsg: (id, tx) => mut((d) => { const x = d.msgs.find((y) => y.id === id); if (x && x.by === d.session) { x.tx = tx; x.ed = true; } }),
        deleteMsg: (id) => mut((d) => { d.msgs = d.msgs.filter((y) => !(y.id === id && y.by === d.session)); }),
        react: (id, e) => mut((d) => {
          const x = d.msgs.find((y) => y.id === id); if (!x) return;
          x.re = { ...(x.re || {}) };
          const a = (x.re[e] = [...(x.re[e] || [])]);
          const i = a.indexOf(d.session!); if (i >= 0) a.splice(i, 1); else a.push(d.session!);
        }),
        star: (id) => mut((d) => { const x = d.msgs.find((y) => y.id === id); if (x) x.sr = !x.sr; }),
        report: (id) => mut((d) => { const x = d.msgs.find((y) => y.id === id); if (x) x.rep = true; }),
        forward: (id) => {
          const s = get(), x = s.msgs.find((y) => y.id === id);
          if (!x || !canDo(s, 'community')) return;
          mut((d) => { d.msgs.push({ id: nid(), by: d.session!, ts: Date.now(), ty: 'Message', tx: x.tx, att: x.att || [], img: x.img, fw: getMember(s, x.by)?.name || 'Member' }); });
          toast('Forwarded to the community');
        },
        vote: (id, i) => mut((d) => {
          const x = d.msgs.find((y) => y.id === id); if (!x?.poll) return;
          x.poll = { ...x.poll, o: x.poll.o.map((o: PollOption, k: number) => ({ ...o, v: [...o.v.filter((u) => u !== d.session), ...(k === i ? [d.session!] : [])] })) };
        }),
        setTyping: (t) => set({ typing: t }),
        autoReply: (x) => {
          const s0 = get(), my = s0.session;
          if (my == null) return;
          const mm = (x.tx || '').match(/@([A-Z][a-zA-Z]+(?: [A-Z][a-zA-Z]+)?)/);
          const pool = peopleOf(s0).filter((p) => p.id !== my);
          let who = mm ? pool.find((p) => p.name === mm[1]) : undefined;
          const ment = !!who;
          if (!who) who = pool[Math.floor(Math.random() * pool.length)];
          if (!who) return;
          const w = who;
          const arr = CANNED[x.ty] || CANNED.Message;
          const txt = ment ? `Thanks for the mention, ${getMember(s0, my)!.name.split(' ')[0]}! Happy to talk details here in the community.` : arr[Math.floor(Math.random() * arr.length)];
          setTimeout(() => { if (get().session === my) get().setTyping({ by: w.id, name: w.name.split(' ')[0] }); }, 900);
          setTimeout(() => {
            if (get().session !== my) return;
            get().setTyping(null);
            mut((d) => {
              d.msgs.push({ id: nid(), by: w.id, ts: Date.now(), ty: 'Message', tx: txt, att: [], rp: x.id });
            });
          }, 2700);
        },

        /* ---------- admin ---------- */
        decide: (id, to) => {
          const s = get();
          if (!canDo(s, 'approve')) return toast('Blocked: your role lacks the “approve” permission');
          const m0 = getMember(s, id);
          if (!m0 || isProtected(s, m0)) return toast('The administrator account is protected');
          if (to === 'approved') {
            if (!isPend(m0)) return toast('Nothing to approve');
            if (!payOk(m0) || m0.plan?.payStatus !== 'paid') return toast('Payment not received. Cannot approve.');
          }
          mut((d) => {
            const m = mb(d, id)!, p = m.plan || ({} as NonNullable<Member['plan']>), ren = !!p.renewPending;
            if (to === 'approved') {
              m.status = 'approved'; if (m.role === 'Pending User') m.role = 'Member';
              startPlan(d, m); lg(d, 'Verified payment and approved ' + m.name);
            } else if (ren) {
              p.renewPending = false; p.payStatus = 'refund due';
              const row = d.payments.find((x) => x.txn === p.txn); if (row) row.status = 'refund due';
              notify(d, 'plan', 'Renewal not approved', 'Your renewal payment will be refunded. Please contact BBC Skin.', m.id);
              lg(d, 'Rejected renewal: ' + m.name);
            } else {
              m.status = 'rejected'; m.role = 'Pending User';
              if (p.txn) { p.payStatus = 'refund due'; const row = d.payments.find((x) => x.txn === p.txn); if (row) row.status = 'refund due'; }
              lg(d, 'Rejected ' + m.name);
            }
          });
          toast(to === 'approved' ? 'Payment verified · member approved' : 'Rejected');
        },
        bulkApprove: (ids) => {
          const s = get();
          if (!canDo(s, 'approve')) { toast('Blocked: your role lacks the “approve” permission'); return 0; }
          const L = ids.map((i) => getMember(s, i)).filter((m): m is Member => !!m && !isProtected(s, m) && isPend(m) && payOk(m));
          if (!L.length) return 0;
          mut((d) => {
            L.forEach((x) => { const m = mb(d, x.id)!; m.status = 'approved'; if (m.role === 'Pending User') m.role = 'Member'; startPlan(d, m); });
            lg(d, `Verified payments and approved ${L.length} member${L.length === 1 ? '' : 's'}`);
          });
          toast(`${L.length} member${L.length === 1 ? '' : 's'} approved`);
          return L.length;
        },
        toggleBlock: (id, reason) => {
          const s = get();
          if (!canDo(s, 'members')) return toast('Blocked: your role lacks the “members” permission');
          const m0 = getMember(s, id);
          if (!m0 || isProtected(s, m0)) return toast('The administrator account is protected');
          const blocking = m0.status !== 'suspended';
          mut((d) => {
            const m = mb(d, id)!;
            m.blockReason = blocking ? (reason || '').trim() : '';
            m.status = (blocking ? 'suspended' : 'approved') as MemberStatus;
            if (!blocking) notify(d, 'access', 'Account unblocked', 'BBC Skin restored your access.', m.id);
            lg(d, (blocking ? 'Blocked ' : 'Unblocked ') + m.name);
          });
          toast(blocking ? 'Member blocked' : 'Member unblocked');
        },
        toggleRestrict: (id, f) => {
          const s = get();
          if (!canDo(s, 'members')) return toast('Blocked: your role lacks the “members” permission');
          const m0 = getMember(s, id);
          if (!m0 || isProtected(s, m0)) return;
          const labels: Record<FeatureKey, string> = { chat: 'Community chat', dir: 'Member directory', events: 'Events', learn: 'Learning hub' };
          const on = !m0.restrict?.[f];
          mut((d) => {
            const m = mb(d, id)!; m.restrict = { ...(m.restrict || {}), [f]: on };
            notify(d, 'access', on ? 'Access restricted' : 'Access restored', on ? `BBC Skin restricted your access to ${labels[f]}.` : `Your access to ${labels[f]} is restored.`, m.id);
            lg(d, (on ? 'Restricted ' : 'Restored ') + labels[f] + ' for ' + m.name);
          });
          toast(on ? labels[f] + ' restricted' : labels[f] + ' allowed');
        },
        adminDeactivate: (id) => {
          const s = get();
          if (!canDo(s, 'members')) return toast('Blocked: your role lacks the “members” permission');
          const m0 = getMember(s, id);
          if (!m0 || isProtected(s, m0)) return;
          const on = !m0.deact;
          mut((d) => {
            const m = mb(d, id)!; m.deact = on ? 'admin' : null;
            notify(d, 'access', on ? 'Profile deactivated' : 'Profile reactivated', on ? 'BBC Skin deactivated your profile. It is hidden from the directory.' : 'BBC Skin reactivated your profile.', m.id);
            lg(d, (on ? 'Deactivated profile: ' : 'Reactivated profile: ') + m.name);
          });
          toast(on ? 'Profile deactivated' : 'Profile reactivated');
        },
        togglePerm: (role, k) => {
          if (!canDo(get(), 'settings')) return;
          if (role === 'BBC Skin Admin') return toast('Admin permissions are locked');
          mut((d) => { d.perms[role][k] = !d.perms[role][k]; lg(d, `Permission “${k}” ${d.perms[role][k] ? 'granted to ' : 'removed from '}${role}`); });
        },
        saveContent: (kind, dr) => {
          if (!canDo(get(), 'publish')) return toast('Blocked: your role lacks the “publish” permission');
          mut((d) => {
            const L: any[] = kind === 'ann' ? d.anns : kind === 'ev' ? d.events : d.res;
            let it = dr.id ? L.find((x) => x.id === dr.id) : null;
            if (!it) { it = { id: nid() }; if (kind === 'ev') it.regs = []; L.push(it); }
            if (kind === 'ann') Object.assign(it, { t: dr.t, b: dr.b, status: dr.status, d: it.d || ymd(new Date()) });
            if (kind === 'ev') Object.assign(it, { t: dr.t, date: dr.date, time: dr.time, loc: dr.loc, mode: dr.mode, desc: dr.b, status: dr.status, link: dr.link || '', poster: dr.poster || '', gallery: dr.gallery || [] });
            if (kind === 'res') Object.assign(it, { t: dr.t, ty: dr.ty, cat: dr.cat, d: dr.b, status: dr.status, file: dr.file || null });
            if (dr.status === 'published' && kind !== 'res') notify(d, kind === 'ann' ? 'ann' : 'event', kind === 'ann' ? 'New announcement' : 'New official event', dr.t);
            lg(d, (dr.id ? 'Updated ' : 'Created ') + { ann: 'announcement', ev: 'event', res: 'resource' }[kind] + ': ' + dr.t);
          });
          toast('Saved');
        },
        togglePublish: (kind, id) => {
          if (!canDo(get(), 'publish')) return toast('Blocked: your role lacks the “publish” permission');
          let wasOn = false;
          mut((d) => {
            const L: any[] = kind === 'ann' ? d.anns : kind === 'ev' ? d.events : d.res;
            const it = L.find((x) => x.id === id); if (!it) return;
            wasOn = it.status === 'published';
            it.status = wasOn ? (kind === 'ev' ? 'unpublished' : 'archived') : 'published';
            if (!wasOn && kind !== 'res') notify(d, kind === 'ann' ? 'ann' : 'event', kind === 'ann' ? 'New announcement' : 'New official event', it.t);
            lg(d, (wasOn ? 'Unpublished ' : 'Published ') + it.t);
          });
          toast(wasOn ? 'Removed from member view' : 'Published to members');
        },
        deleteContent: (kind, id) => {
          if (!canDo(get(), 'publish')) return toast('Blocked: your role lacks the “publish” permission');
          mut((d) => {
            const L: any[] = kind === 'ann' ? d.anns : kind === 'ev' ? d.events : d.res;
            const i = L.findIndex((x) => x.id === id); if (i < 0) return;
            lg(d, 'Deleted ' + L[i].t); L.splice(i, 1);
          });
          toast('Deleted');
        },
        modRemove: (id) => { mut((d) => { const x = d.msgs.find((y) => y.id === id); if (x) { lg(d, 'Removed a message by ' + (mb(d, x.by)?.name || 'member')); d.msgs = d.msgs.filter((y) => y.id !== id); } }); toast('Message removed'); },
        modDismiss: (id) => { mut((d) => { const x = d.msgs.find((y) => y.id === id); if (x) { x.rep = false; lg(d, 'Dismissed a report'); } }); toast('Report dismissed'); },
        modSuspend: (msgId) => {
          const s = get(), x = s.msgs.find((y) => y.id === msgId), m0 = x && getMember(s, x.by);
          if (!m0 || isProtected(s, m0)) return toast('The administrator account is protected');
          mut((d) => { const m = mb(d, m0.id)!; m.status = 'suspended'; lg(d, `Suspended ${m.name} (moderation)`); });
          toast('Member suspended');
        },

        /* ---------- plan lifecycle ---------- */
        simSoon: () => { mut((d) => { const m = mb(d, d.session!); if (!m?.plan) return; m.plan.end = Date.now() + REMINDER_DAYS * DAY_MS - 60000; m.plan.start = m.plan.end - DAYS * DAY_MS; m.plan.rem10 = false; m.plan.renewPending = false; }); get().planCheck(); },
        simExpire: () => { mut((d) => { const m = mb(d, d.session!); if (m?.plan) m.plan.end = Date.now() - 1000; }); get().planCheck(); },
        planCheck: () => {
          const now = Date.now(); let ch = false;
          const sess = get().session; let toastMsg = '';
          mut((d) => {
            d.members.forEach((m) => {
              if (m.role === 'BBC Skin Admin') return;
              if (m.status === 'approved' && (!m.plan || !m.plan.txn || !m.plan.end)) {
                const st = now - (((m.id * 37) % 200) + 20) * DAY_MS;
                m.plan = { amt: FEE, days: DAYS, method: 'UPI', ref: '', txn: 'BBC' + ('0000' + m.id).slice(-6), paidOn: st, start: st, end: st + DAYS * DAY_MS, payStatus: 'verified', legacy: true };
                if (!d.payments.some((x) => x.txn === m.plan!.txn)) d.payments.push({ id: 'PAY' + m.plan.txn, memberId: m.id, type: 'registration', txn: m.plan.txn!, ref: '', method: 'UPI', amt: FEE, paidOn: st, status: 'verified', verifiedOn: st, start: st, end: m.plan.end!, legacy: true });
                ch = true;
              }
              if (m.status === 'approved' && m.plan && m.plan.end) {
                const left = Math.ceil((m.plan.end - now) / DAY_MS), p = m.plan;
                if (left <= 0) { m.status = 'expired'; notify(d, 'plan', 'Membership expired', `Your plan ended on ${dfmt(p.end!)}. Renew for ${inr(FEE)} to continue.`, m.id); lg(d, 'Membership expired: ' + m.name); ch = true; }
                else if (left <= REMINDER_DAYS && !p.rem10) { p.rem10 = true; notify(d, 'plan', 'Membership expiring soon', `Your plan expires in ${left} day${left === 1 ? '' : 's'} (${dfmt(p.end!)}). Renew to stay connected.`, m.id); lg(d, '10-day reminder sent: ' + m.name); ch = true; if (m.id === sess) toastMsg = 'Reminder: your membership expires in ' + left + ' day' + (left === 1 ? '' : 's'); }
              }
            });
          });
          if (toastMsg) toast(toastMsg);
          void ch;
        },
        trackActivity: () => {
          const s = get(), m = meOf(s);
          if (m && m.role !== 'BBC Skin Admin' && m.status === 'approved' && !m.deact && Date.now() - (m.lastActive || 0) > 6e4) mut((d) => { const x = mb(d, m.id); if (x) x.lastActive = Date.now(); });
        },
      };
    },
    {
      name: 'bbc_rn_v1',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        members: s.members, msgs: s.msgs, anns: s.anns, events: s.events, res: s.res, notifs: s.notifs, pref: s.pref,
        perms: s.perms, log: s.log, payments: s.payments, session: s.session,
      }),
    },
  ),
);

/* convenient hooks */
export const useMe = () => useApp((s) => meOf(s));
export const useIsAdmin = () => useApp((s) => isAdmin(s));
export const useMember = (id?: number | null) => useApp((s) => getMember(s, id));
