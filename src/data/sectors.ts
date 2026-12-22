export const IND = [
  'Retail', 'Sales', 'Developer', 'Designer', 'Technology', 'Marketing', 'Consulting', 'Finance', 'Education', 'Healthcare',
  'Real Estate', 'Trading', 'Freelancer', 'Manufacturing', 'Logistics', 'Food & Catering', 'Organic Food & Agriculture',
  'Tailoring & Apparel', 'Textiles & Handloom', 'Home Interiors & Furnishing', 'Cleaning & Facility Services',
  'Events & Photography', 'Gardening & Landscaping', 'Vehicle Care & Maintenance', 'Childcare & Learning', 'Other',
];

export interface Sector { name: string; icon: string; color: string; bg: string; inds: string[] }
export const SECTORS: Sector[] = [
  { name: 'Food & Beverages', icon: 'fork', color: '#E8590C', bg: '#FFEEDD', inds: ['Food & Catering', 'Organic Food & Agriculture'] },
  { name: 'Manufacturing', icon: 'factory', color: '#1565D8', bg: '#E0EDFD', inds: ['Manufacturing'] },
  { name: 'Retail & Trading', icon: 'store', color: '#7B2CBF', bg: '#F1E5FC', inds: ['Retail', 'Trading', 'Sales'] },
  { name: 'IT & Technology', icon: 'laptop', color: '#0C8577', bg: '#E0F7F1', inds: ['Technology', 'Developer', 'Designer'] },
  { name: 'Health & Wellness', icon: 'heart', color: '#D9540B', bg: '#FFF3DC', inds: ['Healthcare'] },
  { name: 'Construction & Property', icon: 'helmet', color: '#A86F00', bg: '#E3F0FD', inds: ['Real Estate', 'Home Interiors & Furnishing'] },
  { name: 'Textiles & Apparel', icon: 'shirt', color: '#C2255C', bg: '#FDE7F0', inds: ['Tailoring & Apparel', 'Textiles & Handloom'] },
  { name: 'Education & Childcare', icon: 'cap', color: '#3B4CC0', bg: '#E8EAFC', inds: ['Education', 'Childcare & Learning'] },
  { name: 'Events & Media', icon: 'camera', color: '#9C36B5', bg: '#F7E6FA', inds: ['Events & Photography', 'Marketing'] },
  { name: 'Business Services', icon: 'brief', color: '#2B5C8A', bg: '#E4EEF6', inds: [] },
];
export const sectorOf = (ind: string) => (SECTORS.find((x) => x.inds.includes(ind)) || SECTORS[SECTORS.length - 1]).name;

export const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Indian Bank', 'Canara Bank', 'Indian Overseas Bank', 'Other bank'];
export const BANK_COLORS = ['#1D4E9E', '#004C8F', '#B02A30', '#97144D', '#0B5FA5', '#D6403B', '#1A3E8C', '#5B6B82'];

export const PLAN_FEATURES: [string, string, string][] = [
  ['chat', 'Community chat', 'Shared community chat with photos, voice notes, polls and @mentions'],
  ['users', 'Member directory', 'Find and view every BBC member by industry and location'],
  ['bag', 'Business profile & catalogue', 'Your own business profile and product / service catalogue'],
  ['shield', 'Verified member badge', '“BBC verified member” tag on your profile'],
  ['cal', 'Events', 'Register for official BBC events and meets'],
  ['book', 'Learning hub', 'Articles, videos and short courses'],
  ['mega', 'Announcements & opportunities', 'Official updates and business opportunities from BBC Skin'],
  ['bell', 'Alerts & reminders', 'In-app alerts, event reminders and plan-expiry reminders'],
];
export const PLAN_SHORT = ['Community chat', 'Member directory', 'Catalogue on your profile', 'Verified badge', 'Events', 'Learning hub', 'Updates', 'Alerts'];
