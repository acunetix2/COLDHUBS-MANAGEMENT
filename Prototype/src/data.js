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
export const PICKUP_FEE = 300; // KES per trip when the village is not on a pickup route
export const PICKUP_SLOTS = ['7am – 10am', '10am – 1pm', '1pm – 4pm'];
// Pickup routes served by the truck. Farmers pick from these instead of typing an address.
export const PICKUP_AREAS = [
  { id: 'kangundo', name: 'Kangundo', fee: 200, villages: ['Kivaani', 'Kawethei', 'Kanzalu', 'Mbilini', 'Kangundo town'] },
  { id: 'tala', name: 'Tala', fee: 250, villages: ['Tala town', 'Koma Rock', 'Katine', 'Kakuyuni'] },
  { id: 'matungulu', name: 'Matungulu', fee: 300, villages: ['Kyeleni', 'Kalandini', 'Kambusu', 'Sengani'] },
  { id: 'kathiani', name: 'Kathiani', fee: 400, villages: ['Mitaboni', 'Kaewa', 'Iveti', 'Kathiani town'] },
  { id: 'machakos', name: 'Machakos town', fee: 450, villages: ['Mua', 'Kalama', 'Mumbuni', 'Katoloni'] },
];
export const LANDMARKS = ['School', 'Church', 'Mosque', 'Market', 'Shop', 'Road junction', 'Borehole', 'Health centre'];
export const DRIVERS = ['Kioko · KDA 123B', 'Wanjiru · KCF 456M'];
export const emptyLocation = () => ({ areaId: null, village: '', area: '', landmarkType: null, landmark: '', coords: null });
export const areaOf = (loc) => PICKUP_AREAS.find((a) => a.id === loc?.areaId);
export const placeLabel = (areaId, village) => {
  const a = PICKUP_AREAS.find((x) => x.id === areaId);
  return [village, a?.name].filter(Boolean).join(', ');
};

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
  {
    ref: 'IN-1041', owner: 'other', customer: 'Ruth Mwende', phone: '0745 222 818', produce: 'avocados', kg: 200, date: dkey(TODAY), notes: '', inspection: 'pending',
    delivery: 'pickup', pickupSlot: '10am – 1pm',
    location: { areaId: 'kangundo', village: 'Kanzalu', area: 'Kanzalu, Kangundo', landmarkType: 'Market', landmark: 'Opposite the cattle dip', coords: { lat: -1.2741, lng: 37.3602 } },
    scan: { verdict: 'check', score: 68, findings: ['Dark or brown patches on about 12% of the produce. These may be bruises or rot.'], at: '06:40', produce: 'avocados' },
  },
];

export const seedBookings = () => [
  { ref: 'CS-0412', owner: 'other', customer: 'Peter Kamau', phone: '0722 111 222', produce: 'avocados', crates: 8, start: dkey(addDays(TODAY, -2)), days: 10, status: 'stored', bay: 'A', paid: false },
  {
    ref: 'CS-0419', owner: 'other', customer: 'Grace Achieng', phone: '0733 444 555', produce: 'tomatoes', kg: 120, crates: 6, start: dkey(addDays(TODAY, 1)), days: 5, status: 'booked', bay: null, paid: false,
    delivery: 'pickup', pickupSlot: '7am – 10am',
    location: { areaId: 'kathiani', village: 'Mitaboni', area: 'Mitaboni, Kathiani', landmarkType: 'Church', landmark: 'AIC church, green gate', coords: null },
  },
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
export const pickupFee = (b) => (b.delivery === 'pickup' ? areaOf(b.location)?.fee ?? PICKUP_FEE : 0);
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
export const seedAccounts = () => [
  {
    name: 'Mwikali K.', phone: '0712345678', password: 'farmer123', lang: 'en', returning: true,
    places: [{ label: 'Home', areaId: 'kangundo', village: 'Kivaani', area: 'Kivaani, Kangundo', landmarkType: 'School', landmark: 'Kivaani primary, blue gate', coords: { lat: -1.2986, lng: 37.3487 } }],
  },
];

// ---------- Farm pickups (staff) ----------
// One job per pickup that has not reached the facility yet. A confirmed booking replaces its intake.
export function pickupJobs(intakes, bookings) {
  const jobs = [];
  const seen = new Set();
  const base = (x) => ({ customer: x.customer, phone: x.phone, produce: x.produce, other: x.other, kg: x.kg, location: x.location, slot: x.pickupSlot, scan: x.scan, notes: x.notes });
  bookings
    .filter((b) => b.delivery === 'pickup' && b.status === 'booked')
    .forEach((b) => {
      const key = b.intakeRef ?? b.ref;
      seen.add(key);
      jobs.push({ ...base(b), key, ref: b.ref, crates: b.crates, date: b.start });
    });
  intakes
    .filter((i) => i.delivery === 'pickup' && i.inspection === 'pending' && !seen.has(i.ref))
    .forEach((i) => jobs.push({ ...base(i), key: i.ref, ref: i.ref, crates: crateEstimate(i.kg), date: i.date }));
  const slot = (s) => PICKUP_SLOTS.indexOf(s);
  return jobs.sort((a, b) => a.date.localeCompare(b.date) || slot(a.slot) - slot(b.slot));
}

// ---------- Payments ----------
// Booking fee: a commitment payment that holds the space. It is part of the total, not extra.
export const FEE_RATE = 0.1;
export const FEE_MIN = 100;
export const FEE_MAX = 1000;
export const bookingFee = (b) => Math.min(FEE_MAX, Math.max(FEE_MIN, Math.ceil((bookingCharge(b) * FEE_RATE) / 10) * 10));
export const amountPaid = (b) => (b.payments ?? []).reduce((s, p) => s + (p.kind === 'refund' ? -p.amount : p.amount), 0);
export const balanceDue = (b, charge) => Math.max(0, charge - amountPaid(b));
// Cancelling at least one day before drop-off gets the booking fee back.
export const feeRefundable = (b) => daysBetween(TODAY, b.start) >= 1;
export const mpesaCode = () => {
  const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  return 'SL' + Array.from({ length: 8 }, () => c[Math.floor(Math.random() * c.length)]).join('');
};
