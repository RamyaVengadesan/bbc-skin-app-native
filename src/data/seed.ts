import { ADMIN_ID, DAY_MS, DAYS, FEE } from '../config';
import { ago, dplus } from '../lib/format';
import { MEMBER_PHOTOS } from './memberPhotos';
import type { Announcement, CatalogueItem, EventItem, Member, Msg, Notif, Resource } from '../types';

export const CHAT_PHOTOS = {
  veg: require('../../assets/images/chat-veg.jpg'),
  catering: require('../../assets/images/chat-catering.jpg'),
  cotton: require('../../assets/images/chat-cotton.jpg'),
};

const M = (
  id: number, name: string, biz: string, ind: string, loc: string, desc: string,
  services: string[], offer: string, need: string, email: string,
): Member => ({
  id, name, biz, desig: 'Founder', ind, loc, desc, services, offer, need, cat: [], img: MEMBER_PHOTOS[id],
  email, phone: '+91 90000 0' + (1000 + id), status: 'approved', role: 'Member', visible: true,
  since: String(2022 + (id % 4)), pw: 'demo123',
});

const PRICES: Record<number, number[]> = {
  1: [350, 900, 0], 2: [450, 220, 0], 3: [2500, 3500, 3000], 4: [25000, 8000, 6000], 5: [1500, 1200, 0],
  6: [650, 150, 550], 7: [5000, 1500, 4000], 8: [400, 900, 0], 9: [300, 2500, 500], 10: [600, 1800, 0],
};

export function seedMembers(): Member[] {
  const list: Member[] = [
    M(1, 'Kumaravel', 'Green Basket Organic Foods', 'Organic Food & Agriculture', 'Coimbatore',
      'We supply fresh organic vegetables, fruits, and naturally grown groceries to households and local retailers.',
      ['Organic vegetable and fruit delivery', 'Weekly family grocery baskets', 'Farm-to-store supply', 'Custom subscription packages'],
      'Fresh organic produce and reliable local delivery', 'Apartment communities, grocery stores, and health-conscious households', 'member@bbc.demo'),
    M(2, 'Pugazhendi', 'Thanjai Heritage Catering', 'Food & Catering', 'Thanjavur',
      'We provide traditional South Indian catering for family functions, weddings, and corporate gatherings.',
      ['Wedding and reception catering', 'Small-party food packages', 'Traditional festive menus', 'Corporate lunch catering'],
      'Freshly prepared traditional meals and event catering', 'Event planners, wedding halls, offices, and families', 'pugazhendi@bbc.demo'),
    M(3, 'Priya', 'Kovai CleanCare Services', 'Cleaning & Facility Services', 'Coimbatore',
      'We help homes, offices, and commercial spaces stay clean through scheduled and one-time cleaning services.',
      ['Home deep cleaning', 'Office cleaning', 'Move-in and move-out cleaning', 'Shop and showroom cleaning'],
      'Professional cleaning with flexible schedules', 'Apartment associations, offices, landlords, and retail stores', 'priya@bbc.demo'),
    M(4, 'Lakshmi', 'Madurai Wedding Moments', 'Events & Photography', 'Madurai',
      'We capture meaningful celebrations and help families plan memorable weddings and special events.',
      ['Wedding photography', 'Engagement and family shoots', 'Birthday event coverage', 'Event decoration coordination'],
      'Event photography and celebration planning support', 'Wedding planners, banquet halls, families, and event venues', 'lakshmi@bbc.demo'),
    M(5, 'Raj', 'Nellai HomeStyle Interiors', 'Home Interiors & Furnishing', 'Tirunelveli',
      'We help customers improve their living spaces with practical interior styling, furnishings, and décor.',
      ['Room styling consultations', 'Curtains and blinds', 'Furniture selection support', 'Home décor packages'],
      'Affordable home styling and furnishing solutions', 'Homeowners, property developers, rental hosts, and furniture shops', 'raj@bbc.demo'),
    M(6, 'Srinivasan', 'Salem Stitch & Style', 'Tailoring & Apparel', 'Salem',
      'We provide custom tailoring and alterations for everyday wear, uniforms, and special occasions.',
      ['Custom blouse stitching', 'Alterations and repairs', 'School and office uniforms', 'Festive and occasion wear'],
      'Made-to-measure clothing and dependable alterations', 'Schools, boutiques, uniform suppliers, and local families', 'srinivasan@bbc.demo'),
    M(7, 'Kavitha', 'Erode Bloom Landscaping', 'Gardening & Landscaping', 'Erode',
      'We design and maintain attractive green spaces for homes, offices, and small commercial properties.',
      ['Garden design and setup', 'Lawn and plant maintenance', 'Terrace gardens', 'Seasonal plant supply'],
      'Garden setup and regular plant-care services', 'Homeowners, schools, resorts, offices, and property managers', 'kavitha@bbc.demo'),
    M(8, 'Venmathi', 'Trichy Care Mobility', 'Vehicle Care & Maintenance', 'Tiruchirappalli',
      'We offer convenient vehicle cleaning and routine care services for individual and small-business customers.',
      ['Car and two-wheeler washing', 'Interior cleaning', 'Fleet cleaning plans', 'Pickup and drop coordination'],
      'Convenient vehicle cleaning and care packages', 'Apartment communities, taxi operators, used-car dealers, and offices', 'venmathi@bbc.demo'),
    M(9, 'Jothi', 'Vellore Little Steps', 'Childcare & Learning', 'Vellore',
      'We provide activity-based early learning and supervised childcare in a welcoming environment for young children.',
      ['Early-learning activity sessions', 'After-school supervision', 'Weekend creative workshops', 'Parent-child activity days'],
      'Child-friendly learning and supervised activities', 'Parents, working families, schools, and community groups', 'jothi@bbc.demo'),
    M(10, 'Prakash', 'Kanchi PureCotton Textiles', 'Textiles & Handloom', 'Kanchipuram',
      'We source and sell quality traditional textiles, cotton clothing, and gift-ready fabric products.',
      ['Cotton clothing retail', 'Traditional saree selection', 'Bulk textile orders', 'Corporate and festive gift sets'],
      'Traditional textiles and curated fabric gift packages', 'Boutiques, gift shops, wedding shoppers, and retail resellers', 'prakash@bbc.demo'),
  ];
  // catalogue samples
  list.forEach((m) => {
    const pr = PRICES[m.id];
    const cat: CatalogueItem[] = m.services.slice(0, 3).map((n, i) => ({
      id: m.id * 100 + i + 1, n, c: m.ind, d: `${n} from ${m.biz}.`,
      p: pr[i] ? 'From ₹' + pr[i].toLocaleString('en-IN') : 'Price on request',
    }));
    m.cat = cat;
  });

  const admin: Member = {
    id: ADMIN_ID, name: 'BBC Skin Team', biz: 'Beyond Business Community', desig: 'BBC Skin Administrator', ind: 'Consulting',
    loc: 'Puducherry',
    desc: 'Official BBC Skin administration. We publish announcements and events, approve registrations and keep the community useful and respectful.',
    services: ['Community management', 'Official events', 'Member support'],
    offer: 'A trusted network for business owners', need: '', cat: [], img: 'bundled:admin', phone: '', email: 'admin@bbc.demo',
    status: 'approved', role: 'BBC Skin Admin', visible: false, since: '2022', pw: 'admin123',
  };

  // sample registrations waiting in Approvals (paid, awaiting verification)
  const samples: [number, string, string, string, string, number, string, string][] = [
    [201, 'Anitha', 'Pondy Bakes', 'Food & Catering', 'Puducherry', 1, 'UPI QR', 'UTR 512345678901'],
    [202, 'Suresh', 'Sri Vinayaga Hardware', 'Retail', 'Villupuram', 2, 'UPI QR', 'UTR 512345678902'],
    [203, 'Meena', 'Cuddalore Craft Studio', 'Manufacturing', 'Cuddalore', 3, 'Cash / bank transfer', 'RCPT-1043'],
    [204, 'Karthik', 'Auro Digital Works', 'Technology', 'Puducherry', 5, 'Cash / bank transfer', 'NEFT-88217'],
  ];
  const pending: Member[] = samples.map(([id, name, biz, ind, loc, days, method, ref]) => ({
    id, name, biz, desig: 'Founder', ind, loc, desc: 'Sample registration for demo review.', services: [ind], offer: '', need: '',
    cat: [], email: name.toLowerCase() + '.sample@bbc.demo', phone: '+91 90000 0' + (1000 + id), status: 'pending', role: 'Pending User',
    visible: true, since: '2026', pw: 'demo123',
    plan: { amt: FEE, days: DAYS, method, ref, txn: 'BBCS' + id, paidOn: Date.now() - days * DAY_MS, payStatus: 'paid' },
  }));
  return [...list, admin, ...pending];
}

export function seedMsgs(): Msg[] {
  return [
    { id: 21, by: 2, ts: ago(7300), ty: 'Message', tx: 'Good morning BBC family! Reminder that the community guidelines are pinned above.', att: [] },
    { id: 22, by: 9, ts: ago(5700), ty: 'Opportunity', tx: 'We have two free slots for website audits this month for BBC members. Mention me if interested.', att: [] },
    { id: 23, by: 8, ts: ago(4400), ty: 'Message', tx: 'GST due dates are coming up. I will share a simple checklist in Learning.', att: [] },
    { id: 1, by: 2, ts: ago(1500), ty: 'Message', tx: 'Welcome everyone! Please introduce yourself and your business here.', att: [] },
    { id: 2, by: 3, ts: ago(1490), ty: 'Message', tx: 'Hello all, I help growing firms with strategy and funding readiness.', att: [], rp: 1 },
    { id: 3, by: 5, ts: ago(300), ty: 'Opportunity', tx: 'Looking for retail brands to pilot our compostable mailers. Small first order, long-term supply.', att: ['mailer-samples.pdf'], re: { '👍': [2, 3, 8], '🙏': [1] } },
    { id: 4, by: 1, ts: ago(280), ty: 'Message', tx: '@Raj we have three stores and would like to try these. Can you share a price list?', att: [], rp: 3 },
    { id: 5, by: 4, ts: ago(90), ty: 'Opportunity', tx: 'Cold-chain capacity available from Chennai port for Gulf exports. Please mention me for rates.', att: [] },
    { id: 6, by: 10, ts: ago(70), ty: 'Message', tx: '@Lakshmi very useful, we ship handloom to Dubai every month.', att: [], rp: 5 },
    { id: 7, by: 2, ts: ago(30), ty: 'Activity', tx: 'We are hosting a free branding clinic next Friday for BBC members.', att: [] },
    { id: 8, by: 6, ts: ago(12), ty: 'Message', tx: 'Happy to design packaging for any of the new brands joining. 🙌', att: [] },
    { id: 31, by: 1, ts: ago(9), ty: 'Message', tx: 'Fresh stock at Green Basket today. Retail orders are open.', att: [], img: 'bundled:veg' },
    { id: 32, by: 2, ts: ago(7), ty: 'Message', tx: 'Sample spread from last weekend’s wedding. Happy to quote for your event.', att: [], img: 'bundled:catering' },
    { id: 33, by: 10, ts: ago(5), ty: 'Message', tx: 'New cotton and handloom range just arrived. Bulk rates available.', att: [], img: 'bundled:cotton' },
  ];
}

export const seedAnns = (): Announcement[] => [
  { id: 1, t: 'Business Growth Workshop', b: 'A practical session on growing your business online. Register from the Events tab.', d: dplus(-2), status: 'published' },
  { id: 2, t: 'Community guidelines', b: 'Please be respectful and share only useful, relevant information with fellow members. All conversation happens in the common community chat.', d: dplus(-9), status: 'published' },
  { id: 3, t: 'Draft: Annual meet plan', b: 'Not yet published.', d: dplus(-1), status: 'draft' },
];
export const seedEvents = (): EventItem[] => [];
export const seedRes = (): Resource[] => [
  { id: 1, t: 'Digital Marketing Basics', ty: 'Article', cat: 'Marketing', d: 'Choosing channels, budgeting and measuring results.', status: 'published' },
  { id: 2, t: 'Five Levers of Growth', ty: 'Video', cat: 'Growth', d: 'A 12-minute talk on growing a small business.', status: 'published' },
  { id: 3, t: 'Leadership for Small Teams', ty: 'Course', cat: 'Leadership', d: 'Four short lessons on leading with clarity.', status: 'published' },
  { id: 4, t: 'GST and Invoicing Checklist', ty: 'Article', cat: 'Finance', d: 'A simple checklist to stay compliant.', status: 'published' },
];
export const seedNotifs = (): Notif[] => [
  { id: 1, ty: 'approval', t: 'Welcome to BBC', x: 'Your registration was approved by BBC Skin.', ts: ago(2000), read: false },
  { id: 2, ty: 'ann', t: 'New announcement', x: 'Business Growth Workshop', ts: ago(1500), read: false },
  { id: 4, ty: 'msg', t: 'Community activity', x: 'Raj shared an opportunity.', ts: ago(90), read: true },
];