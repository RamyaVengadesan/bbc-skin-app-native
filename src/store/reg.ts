import { create } from 'zustand';
import type { PayInfo, RegDraft } from '../types';

/** Short-lived (not saved) state for the registration / payment / renewal flows. */
interface GW { ctx: 'reg' | 'renew'; pm: NonNullable<RegDraft['pm']>; steps: string[]; i: number; busy: boolean; bt: string; err: string; fail: boolean; id: number; info: PayInfo }
interface RegState {
  draft: RegDraft;
  step: number;
  byAdmin: boolean;
  failNext: boolean;
  gw: GW | null;
  patch: (p: Partial<RegDraft>) => void;
  setStep: (n: number) => void;
  setBy: (b: boolean) => void;
  setFail: (b: boolean) => void;
  setGw: (g: GW | null | ((g: GW | null) => GW | null)) => void;
  reset: (byAdmin?: boolean) => void;
}
export const useReg = create<RegState>((set) => ({
  draft: {}, step: 1, byAdmin: false, failNext: false, gw: null,
  patch: (p) => set((s) => ({ draft: { ...s.draft, ...p } })),
  setStep: (step) => set({ step }),
  setBy: (byAdmin) => set({ byAdmin }),
  setFail: (failNext) => set({ failNext }),
  setGw: (g) => set((s) => ({ gw: typeof g === 'function' ? g(s.gw) : g })),
  reset: (byAdmin = false) => set({ draft: {}, step: 1, byAdmin, failNext: false, gw: null }),
}));
export type { GW };
