import { CHAT_PHOTOS } from '../data/seed';

export const LOGO_BBC = require('../../assets/images/bbc-logo.jpg');
export const LOGO_ADMIN = require('../../assets/images/admin-logo.png');
export const BALSAM_DARK = require('../../assets/images/balsam-dark.png');
export const BALSAM_LIGHT = require('../../assets/images/balsam-light.png');
export const UPI_QR = require('../../assets/images/upi-qr.png');

/** Turns a stored image reference (file/data uri or a bundled asset key) into an Image source. */
export function imgSrc(ref?: string | number | null): any {
  if (ref === undefined || ref === null || ref === '') return undefined;
  if (typeof ref === 'number') return ref;
  if (ref === 'bundled:admin') return LOGO_ADMIN;
  if (ref.startsWith('bundled:')) return (CHAT_PHOTOS as Record<string, any>)[ref.slice(8)];
  return { uri: ref };
}
