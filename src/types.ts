export type Role = 'Pending User' | 'Member' | 'BBC Skin Admin';
export type MemberStatus = 'pending' | 'approved' | 'rejected' | 'suspended' | 'expired';
export type PayStatus = 'paid' | 'verified' | 'refund due';
export type ActMode = 'active' | 'sleep' | 'least' | 'deact' | 'na';
export type FeatureKey = 'chat' | 'dir' | 'events' | 'learn';

export interface CatalogueItem { id: number; n: string; c: string; d: string; p: string }

export interface Plan {
  amt: number;
  days: number;
  method?: string;
  ref?: string;
  txn?: string;
  paidOn?: number;
  start?: number;
  end?: number;
  payStatus?: PayStatus;
  verifiedOn?: number | null;
  renewPending?: boolean;
  rem10?: boolean;
  legacy?: boolean;
}

export interface Member {
  id: number;
  name: string;
  biz: string;
  desig: string;
  ind: string;
  loc: string;
  desc: string;
  services: string[];
  offer: string;
  need: string;
  cat: CatalogueItem[];
  img?: string | number;
  email: string;
  phone: string;
  status: MemberStatus;
  role: Role;
  visible: boolean;
  since: string;
  pw: string;
  sleep?: boolean;
  deact?: 'self' | 'admin' | null;
  lastActive?: number;
  restrict?: Partial<Record<FeatureKey, boolean>>;
  blockReason?: string;
  plan?: Plan;
  by?: 'admin' | 'self';
}

export type MsgType = 'Message' | 'Opportunity' | 'Activity';
export interface PollOption { t: string; v: number[] }
export interface Msg {
  id: number;
  by: number;
  ts: number;
  ty: MsgType;
  tx: string;
  att: string[];
  img?: string | number; // uri or bundled asset id
  vn?: number; // voice note seconds
  poll?: { q: string; o: PollOption[] };
  rp?: number; // reply to message id
  re?: Record<string, number[]>;
  sr?: boolean;
  ed?: boolean;
  fw?: string;
  rep?: boolean;
}

export interface Announcement { id: number; t: string; b: string; d: string; status: 'draft' | 'published' | 'archived' }
export interface EventItem {
  id: number;
  t: string;
  date: string;
  time: string;
  loc: string;
  mode: 'In person' | 'Online';
  desc: string;
  status: 'unpublished' | 'published' | 'cancelled';
  link?: string;
  poster?: string;
  gallery?: string[];
  regs: number[];
}
export interface ResourceFile { name: string; size: number; uri: string }
export interface Resource {
  id: number;
  t: string;
  ty: 'Article' | 'Video' | 'Course';
  cat: string;
  d: string;
  status: 'published' | 'archived';
  file?: ResourceFile | null;
}
export interface Notif { id: number; ty: string; t: string; x: string; ts: number; read: boolean; for?: number }
export interface LedgerRow {
  id: string;
  memberId: number;
  type: 'registration' | 'renewal';
  txn: string;
  ref: string;
  method: string;
  amt: number;
  paidOn: number;
  status: 'paid' | 'verified' | 'refund due';
  verifiedOn: number | null;
  start: number | null;
  end: number | null;
  legacy?: boolean;
}
export interface PayInfo {
  amt: number;
  days: number;
  method: string;
  ref: string;
  txn: string;
  paidOn: number;
}
export interface RegDraft {
  r1?: string; r2?: string; r3?: string; r4?: string; r5?: string; r6?: string; r7?: string; r8?: string; r9?: string;
  r10?: string; r11?: string; r12?: boolean; img?: string;
  pm?: 'qr' | 'upi' | 'card' | 'net' | 'cash';
  p1?: string; p2?: string; p3?: string; p4?: string; p5?: string; p6?: string; p7?: string; p8?: string;
}