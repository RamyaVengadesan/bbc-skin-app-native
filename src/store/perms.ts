import type { Role } from '../types';

export type PermKey = 'community' | 'directory' | 'events' | 'learning' | 'moderate' | 'approve' | 'members' | 'publish' | 'settings';
export const PERM_LIST: [PermKey, string][] = [
  ['community', 'Community chat'], ['directory', 'Member directory'], ['events', 'Events'], ['learning', 'Learning'],
  ['moderate', 'Remove chat messages'], ['approve', 'Approve registrations'], ['members', 'Manage members'],
  ['publish', 'Publish announcements, events, resources'], ['settings', 'Settings & roles'],
];
export const ROLES: Role[] = ['Pending User', 'Member', 'BBC Skin Admin'];

export function defaultPerms(): Record<Role, Record<PermKey, boolean>> {
  const basic: PermKey[] = ['community', 'directory', 'events', 'learning'];
  const out = {} as Record<Role, Record<PermKey, boolean>>;
  ROLES.forEach((r) => {
    out[r] = {} as Record<PermKey, boolean>;
    PERM_LIST.forEach(([k]) => { out[r][k] = r === 'BBC Skin Admin' || (r === 'Member' && basic.includes(k)); });
  });
  return out;
}
