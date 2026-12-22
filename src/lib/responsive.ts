import { useWindowDimensions } from 'react-native';

const BASE_W = 390;
export const MAX_CONTENT = 620; // content never gets wider than this (tablets, foldables, landscape)

/**
 * Responsive helpers. Every layout in the app reads from here, so one change affects all screens.
 *  - fs(n):   font size that scales gently with screen width (never below 90% / above 112%)
 *  - sp(n):   spacing that scales the same way
 *  - cw:      width of the content column
 *  - sm/xs:   small (<360dp) and very small (<330dp) phones
 */
export function useR() {
  const { width: w, height: h } = useWindowDimensions();
  const k = Math.min(1.12, Math.max(0.9, w / BASE_W));
  const cw = Math.min(w, MAX_CONTENT);
  return {
    w,
    h,
    cw,
    k,
    sm: w < 360,
    xs: w < 330,
    tablet: w >= 600,
    short: h < 640,
    fs: (n: number) => Math.round(n * k * 10) / 10,
    sp: (n: number) => Math.round(n * k),
    /** number of grid columns for tiles of about `min` dp */
    cols: (min: number, gap = 8, pad = 24) => Math.max(1, Math.floor((cw - pad + gap) / (min + gap))),
  };
}
