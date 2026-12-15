// Prototype data and helpers. "Today" is fixed so the storyboard dates match the report.
export const TODAY = new Date(2026, 11, 14);
export const CRATE_KG = 20;
export const RATE = 50; // KES per crate per day
export const TOTAL_CRATES = 120;
export const MAX_KG = 2000;
export const FACILITY_TEL = 'tel:+254700123456';
export const FACILITY_PHONE = '0700 123 456';
export const DEMO_CODE = '4821';
// Farm pickup: the facility truck collects produce from the customer's home or farm.
export const PICKUP_FEE = 300; // KES per trip
export const PICKUP_SLOTS = ['7am – 10am', '10am – 1pm', '1pm – 4pm'];
export const emptyLocation = () => ({ area: '', landmark: '', coords: null });

export const PRODUCE = [
  { id: 'mangoes', en: 'Mangoes', sw: 'Maembe', ruleEn: 'Mature but firm, no cuts or bruises.', ruleSw: 'Yamekomaa lakini bado magumu, bila michubuko.' },
  { id: 'avocados', en: 'Avocados', sw: 'Parachichi', ruleEn: 'Hard and green, with the stalk attached.', ruleSw: 'Magumu na ya kijani, yakiwa na kikonyo.' },
  { id: 'tomatoes', en: 'Tomatoes', sw: 'Nyanya', ruleEn: 'Firm, sorted by ripeness, no cracks.', ruleSw: 'Imara, zimepangwa kwa ukomavu, bila nyufa.' },
  { id: 'beans', en: 'French beans', sw: 'Maharagwe machanga', ruleEn: 'Fresh, dry and packed loosely.', ruleSw: 'Mabichi, makavu na yamepakiwa bila kubanwa.' },
  { id: 'other', en: 'Other', sw: 'Mengine', ruleEn: 'Call us first so we can check the right temperature.', ruleSw: 'Piga simu kwanza tuangalie joto linalofaa.' },
];

export const produceName = (id, lang, other) => {
  if (id === 'other' && other) return other;
  const p = PRODUCE.find((x) => x.id === id);
  return p ? p[lang] : '';
};

const pad = (n) => String(n).padStart(2, '0');
export const dkey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseKey = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d, n) => {
  const x = new Date(typeof d === 'string' ? parseKey(d) : d);
  x.setDate(x.getDate() + n);
  return x;
};
const asDate = (d) => (typeof d === "string" ? parseKey(d) : d);
export const daysBetween = (a, b) => Math.round((parseKey(dkey(asDate(b))) - parseKey(dkey(asDate(a)))) / 86400000);

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  sw: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ago', 'Sep', 'Okt', 'Nov', 'Des'],
};
const WEEKDAYS = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  sw: ['Jpi', 'Jtt', 'Jnn', 'Jtn', 'Alh', 'Iju', 'Jmo'],
};
export const fmtDate = (k, lang = 'en', withYear = true) => {
  const d = typeof k === 'string' ? parseKey(k) : k;
  return `${d.getDate()} ${MONTHS[lang][d.getMonth()]}${withYear ? ' ' + d.getFullYear() : ''}`;
};
export const weekday = (d, lang = 'en') => WEEKDAYS[lang][d.getDay()];
export const money = (n) => 'KES ' + Math.round(n).toLocaleString('en-KE');
export const nowTime = () => {
  const d = new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
export const crateEstimate = (kg) => Math.ceil(Number(kg) / CRATE_KG);
export const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// Free crates per day for the next weeks (maintained by staff in the real system).
const FREE_PATTERN = [18, 22, 26, 31, 24, 19, 40, 44, 38, 35, 28, 30, 45, 50, 48, 42, 36, 40, 52, 55, 47, 44, 39, 41, 50, 53, 49, 46, 44, 48];
export const initialCapacity = () => {
  const cap = {};
  FREE_PATTERN.forEach((n, i) => (cap[dkey(addDays(TODAY, i))] = n));
  return cap;
};
export const freeOn = (cap, k) => cap[k] ?? 40;
export const freeFor = (cap, start, days) => {
  let min = Infinity;
  for (let i = 0; i < days; i++) min = Math.min(min, freeOn(cap, dkey(addDays(start, i))));
  return min;
};
export const findLaterStart = (cap, start, days, crates) => {
  for (let i = 1; i <= 21; i++) {
    const s = dkey(addDays(start, i));
    if (freeFor(cap, s, days) >= crates) return s;
  }
  return null;
};

export const initialBays = () => [
  { id: 'A', size: 30, used: 24 },
  { id: 'B', size: 30, used: 10 },
  { id: 'C', size: 30, used: 18 },
  { id: 'D', size: 30, used: 30 },
];

export const seedIntakes = () => [
  { ref: 'IN-1039', owner: 'other', customer: 'Peter Kamau', phone: '0722 111 222', produce: 'avocados', kg: 160, date: dkey(TODAY), notes: 'Picked yesterday evening', inspection: 'pending' },
  { ref: 'IN-1040', owner: 'other', customer: 'Grace Achieng', phone: '0733 444 555', produce: 'tomatoes', kg: 120, date: dkey(addDays(TODAY, 1)), notes: '', inspection: 'pending' },
];

export const seedBookings = () => [
  { ref: 'CS-0412', owner: 'other', customer: 'Peter Kamau', phone: '0722 111 222', produce: 'avocados', crates: 8, start: dkey(addDays(TODAY, -2)), days: 10, status: 'stored', bay: 'A', paid: false },
  { ref: 'CS-0419', owner: 'other', customer: 'Grace Achieng', phone: '0733 444 555', produce: 'tomatoes', crates: 6, start: dkey(addDays(TODAY, 1)), days: 5, status: 'booked', bay: null, paid: false },
  { ref: 'CS-0405', owner: 'other', customer: 'John Mutua', phone: '0711 987 654', produce: 'beans', crates: 4, start: dkey(addDays(TODAY, -6)), days: 7, status: 'ready', bay: 'C', paid: false },
];

export const returningBookings = (user) => [
  { ref: 'CS-0391', owner: 'me', customer: user.name, phone: user.phone, produce: 'avocados', crates: 8, start: dkey(addDays(TODAY, -5)), days: 10, status: 'ready', bay: 'B', paid: false },
  { ref: 'CS-0377', owner: 'me', customer: user.name, phone: user.phone, produce: 'tomatoes', crates: 5, start: dkey(addDays(TODAY, -24)), days: 7, status: 'collected', bay: 'C', paid: true },
];

export const daysStored = (b) => {
  if (!['stored', 'ready', 'requested'].includes(b.status)) return b.status === 'collected' ? b.days : 0;
  return Math.max(1, Math.min(daysBetween(b.start, TODAY) + 1, 60));
};
export const pickupFee = (b) => (b.delivery === 'pickup' ? PICKUP_FEE : 0);
export const bookingCharge = (b) => b.crates * b.days * RATE + pickupFee(b);
export const runningCharge = (b) => b.crates * daysStored(b) * RATE + pickupFee(b);
// Space that a booking holds in the cold room, as a change to free crates per day.
export const shiftCapacity = (cap, start, days, crates) => {
  const next = { ...cap };
  for (let i = 0; i < days; i++) {
    const k = dkey(addDays(start, i));
    next[k] = Math.max(0, (next[k] ?? 40) + crates);
  }
  return next;
};

// ---------- Accounts (prototype only: no real authentication) ----------
export const normalisePhone = (v) => v.replace(/[\s-]/g, '').replace(/^\+?254/, '0');
export const validPhone = (v) => /^0[17]\d{8}$/.test(normalisePhone(v));
export const prettyPhone = (v) => {
  const p = normalisePhone(v);
  return `${p.slice(0, 4)} ${p.slice(4, 7)} ${p.slice(7)}`;
};
// Password rule, shown to the user before they type: at least 8 characters with a letter and a number.
const COMMON = ['password', 'password1', '12345678', '123456789', 'qwerty123', 'abc12345'];
export const passwordProblem = (p) => {
  if (p.length < 8) return 'short';
  if (!/[a-z]/i.test(p) || !/\d/.test(p)) return 'mix';
  if (COMMON.includes(p.toLowerCase())) return 'common';
  return null;
};

export const STAFF_ACCOUNT = { id: 'STAFF-01', password: 'staff123', name: 'Otieno W.' };

// Mwikali is a returning customer with booking history.
export const seedAccounts = () => [{ name: 'Mwikali K.', phone: '0712345678', password: 'farmer123', lang: 'en', returning: true }];
