/**
 * App-wide configuration. Business rules that a real backend must repeat server-side
 * are collected here so they live in exactly one place.
 */
export const APP_NAME = 'BBC';
export const APP_FULL_NAME = 'Beyond Business Community';
export const TAGLINE = 'Connect | Collaborate | Learn | Grow | Give Back';

/** Annual membership */
export const FEE = 3000;
export const DAYS = 365;
export const DAY_MS = 86_400_000;
export const PLAN_NAME = 'BBC Annual Membership';
export const REMINDER_DAYS = 10;
export const LEAST_ACTIVE_DAYS = 15;

/** UPI details shown on the payment screen (demo confirmation only: no money moves) */
export const UPI_ID = 'contactskinforum@IOB';
export const UPI_NAME = 'Synchronization of Knowledge and Information Network';

/** Review-stage switches. Set both to false for the production build. */
export const SHOW_DEMO_LOGINS = true; // one-tap "Enter as Member / Admin" on the first screen
export const DEMO_TOOLS = true; //      "preview expiry" tools on My membership
export const DEMO_MEMBER_EMAIL = 'member@bbc.demo';
export const DEMO_ADMIN_EMAIL = 'admin@bbc.demo';

export const ADMIN_ID = 100;
export const MAX_MESSAGE_LENGTH = 500;
export const PAGE_SIZE = 20;
