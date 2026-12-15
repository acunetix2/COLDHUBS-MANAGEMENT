import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { makeT } from './i18n';
import {
  TODAY, addDays, dkey, initialCapacity, initialBays, seedIntakes, seedBookings,
  returningBookings, nowTime, seedAccounts, prettyPhone, STAFF_ACCOUNT,
  emptyLocation, bookingCharge, shiftCapacity, freeFor, feeRefundable,
} from './data';
import Layout from './components/Layout';
import Home from './screens/Home';
import Availability from './screens/Availability';
import { Login, Signup } from './screens/Auth';
import Account from './screens/Account';
import Request from './screens/Request';
import Bookings from './screens/Bookings';
import BookingDetail from './screens/BookingDetail';
import Help from './screens/Help';
import ProduceCheck from './screens/ProduceCheck';
import StaffIntake from './screens/StaffIntake';
import StaffAllocation from './screens/StaffAllocation';
import StaffPickups from './screens/StaffPickups';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export const newRequest = () => ({
  step: 1,
  produce: null,
  other: '',
  kg: '',
  date: dkey(addDays(TODAY, 1)),
  notes: '',
  delivery: 'dropoff', // dropoff | pickup
  location: emptyLocation(),
  pickupSlot: null,
  scan: null, // AI pre-check result
  intakeRef: null,
  crates: null,
  start: null,
  days: 7,
  bookingRef: null,
  savedAt: null,
  savedOffline: false,
  changed: [],
  conflictShown: false,
});

const SCREENS = {
  home: Home,
  availability: Availability,
  login: Login,
  signup: Signup,
  account: Account,
  request: Request,
  bookings: Bookings,
  booking: BookingDetail,
  help: Help,
  scan: ProduceCheck,
  'staff-intake': StaffIntake,
  'staff-allocation': StaffAllocation,
  'staff-pickups': StaffPickups,
};

export default function App() {
  const [lang, setLang] = useState('en');
  const readPref = (k, d) => {
    try {
      return localStorage.getItem(k) ?? d;
    } catch {
      return d;
    }
  };
  const [textSize, setTextSizeState] = useState(() => readPref('cs-text', 'normal'));
  const [contrast, setContrastState] = useState(() => readPref('cs-contrast', 'normal'));
  const savePref = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* storage blocked: keep the setting for this visit only */
    }
  };
  const setTextSize = (v) => {
    setTextSizeState(v);
    savePref('cs-text', v);
  };
  const setContrast = (v) => {
    setContrastState(v);
    savePref('cs-contrast', v);
  };
  const [role, setRoleState] = useState('customer');
  const [user, setUser] = useState(null);
  const [accounts, setAccounts] = useState(seedAccounts);
  // The prototype opens on the sign-in page, like the apps people already use.
  const [route, setRoute] = useState({ name: 'login' });
  const [request, setRequest] = useState(null);
  const [intakes, setIntakes] = useState(seedIntakes);
  const [bookings, setBookings] = useState(seedBookings);
  const [capacity, setCapacity] = useState(initialCapacity);
  const [bays, setBays] = useState(initialBays);
  const [online, setOnline] = useState(true);
  const [conflict, setConflict] = useState(false);
  const [toast, setToast] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [queue, setQueue] = useState([]);
  const [savedPlaces, setSavedPlaces] = useState([]);
  // Farm pickup progress, keyed by the intake reference (or booking reference): { status, driver, at }.
  const [pickups, setPickups] = useState(() => ({}));
  const counters = useRef({ cs: 428, intake: 1042 });
  const toastTimer = useRef();
  const t = useMemo(() => makeT(lang), [lang]);

  useEffect(() => {
    document.documentElement.lang = lang === 'sw' ? 'sw' : 'en';
    document.title = 'Cold Storage Management System';
  }, [lang]);

  const notify = useCallback((msg, kind = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ msg, kind, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  const go = useCallback((name, params = {}) => {
    setRoute({ name, ...params });
    setDrawer(false);
    window.scrollTo(0, 0);
  }, []);

  const startRequest = useCallback(() => {
    if (!user) return go('login', { next: 'request' });
    setRequest((r) => (r && !r.bookingRef ? r : newRequest()));
    go('request');
  }, [user, go]);

  // Customer sign-in. A returning account brings its booking history with it.
  const signIn = (acc, next) => {
    const u = { name: acc.name, phone: prettyPhone(acc.phone) };
    setUser(u);
    setSavedPlaces(acc.places ?? []);
    setRoleState('customer');
    setLang(acc.lang ?? lang);
    // Bookings made earlier in this visit stay in the system; they become "mine" again for the same phone.
    const history = acc.returning ? returningBookings(u) : [];
    setBookings((b) => [
      ...history,
      ...b.filter((x) => !history.some((h) => h.ref === x.ref)).map((x) => ({ ...x, owner: x.phone === u.phone ? 'me' : 'other' })),
    ]);
    notify(t('Signed in as {name}', { name: acc.name }));
    if (next === 'request') {
      setRequest((r) => (r && !r.bookingRef ? r : newRequest()));
      go('request');
    } else go(next && SCREENS[next] && !['login', 'signup'].includes(next) ? next : 'home');
  };

  const staffSignIn = () => {
    setUser({ name: STAFF_ACCOUNT.name, staffId: STAFF_ACCOUNT.id });
    setRoleState('staff');
    notify(t('Signed in as {name}', { name: STAFF_ACCOUNT.name }));
    go('staff-intake');
  };

  // Browse requirements and availability without an account (report, HTA plan 0).
  const browseAsGuest = () => go('home');

  const signOut = () => {
    const wasStaff = role === 'staff';
    setUser(null);
    setRoleState('customer');
    setRequest(null);
    // Keep the customer's bookings so staff can still see and handle them after sign-out.
    setBookings((b) => b.map((x) => (x.owner === 'me' ? { ...x, owner: 'other' } : x)));
    go('login', { who: wasStaff ? 'staff' : 'customer' });
    notify(t('You have signed out.'));
  };

  const saveDraft = useCallback(() => {
    setRequest((r) => (r ? { ...r, savedAt: nowTime(), savedOffline: !online } : r));
  }, [online]);

  const submitIntake = (r) => {
    const ref = `IN-${counters.current.intake++}`;
    setIntakes((list) => [
      { ref, owner: 'me', customer: user?.name, phone: user?.phone, produce: r.produce, other: r.other, kg: Number(r.kg), date: r.date, notes: r.notes, delivery: r.delivery, location: r.location, pickupSlot: r.pickupSlot, scan: r.scan, inspection: 'pending' },
      ...list,
    ]);
    return ref;
  };

  // Staff record the inspection at drop-off or pickup. Rejected produce cancels the linked booking:
  // the space is released and the booking fee refunded, because the farmer did turn up.
  const applyDecision = (d) => {
    setIntakes((list) => list.map((i) => (i.ref === d.ref ? { ...i, inspection: d.decision, reason: d.reason, checklist: d.checklist, inspector: d.inspector, decidedAt: nowTime() } : i)));
    const b = bookings.find((x) => x.intakeRef === d.ref && x.status === 'booked');
    if (!b || d.decision !== 'rejected') return;
    setCapacity((cap) => shiftCapacity(cap, b.start, b.days, b.crates));
    const fee = (b.payments ?? []).find((p) => p.kind === 'fee');
    const refund = fee ? [{ kind: 'refund', amount: fee.amount, method: 'M-Pesa', code: null, at: nowTime() }] : [];
    setBookings((list) => list.map((x) => (x.ref === b.ref ? { ...x, status: 'cancelled', cancelReason: 'Not accepted at inspection', cancelledAt: nowTime(), payments: [...(x.payments ?? []), ...refund] } : x)));
  };

  const squeezeCapacity = (start, days, to) => {
    setCapacity((cap) => {
      const next = { ...cap };
      for (let i = 0; i < days; i++) {
        const k = dkey(addDays(start, i));
        next[k] = Math.min(next[k] ?? 40, to);
      }
      return next;
    });
  };

  const createBooking = (r, payment) => {
    const ref = `CS-0${counters.current.cs++}`;
    const crates = r.crates;
    setCapacity((cap) => shiftCapacity(cap, r.start, r.days, -crates));
    // Remember a new pickup place so the farmer can choose it next time instead of filling it in again.
    if (r.delivery === 'pickup' && r.location?.countyId && !savedPlaces.some((p) => (
      p.countyId === r.location.countyId
      && p.subcounty === r.location.subcounty
      && p.pickupPoint === r.location.pickupPoint
    ))) {
      setSavedPlaces((list) => [...list, { ...r.location, label: list.length ? r.location.pickupPoint : 'Home' }]);
    }
    const b = {
      ref, owner: 'me', customer: user?.name, phone: user?.phone, produce: r.produce, other: r.other, kg: Number(r.kg), crates, start: r.start, days: r.days,
      status: 'booked', bay: null, paid: false, payments: payment ? [payment] : [], intakeRef: r.intakeRef, notes: r.notes, delivery: r.delivery, location: r.location, pickupSlot: r.pickupSlot, scan: r.scan,
    };
    setBookings((list) => [{ ...b, amount: bookingCharge(b) }, ...list]);
    return ref;
  };

  const setPickup = (key, patch) => setPickups((m) => ({ ...m, [key]: { status: 'scheduled', ...m[key], ...patch, at: nowTime() } }));

  const updateBooking = (ref, patch) => setBookings((b) => b.map((x) => (x.ref === ref ? { ...x, ...patch } : x)));

  // Edit or reschedule a booking before drop-off. The old space is released first, then the new
  // dates and crates are reserved. Returns { ok: false, free } when there is not enough space.
  const changeBooking = (ref, patch) => {
    const b = bookings.find((x) => x.ref === ref);
    if (!b) return { ok: false, free: 0 };
    const next = { ...b, ...patch };
    const released = shiftCapacity(capacity, b.start, b.days, b.crates);
    const free = freeFor(released, next.start, next.days);
    if (free < next.crates) return { ok: false, free };
    setCapacity(shiftCapacity(released, next.start, next.days, -next.crates));
    const history = [...(b.history ?? []), { at: nowTime(), what: patch.start !== b.start || patch.days !== b.days ? 'rescheduled' : 'edited' }];
    setBookings((list) => list.map((x) => (x.ref === ref ? { ...next, amount: bookingCharge(next), history } : x)));
    return { ok: true };
  };

  const cancelBooking = (ref, reason) => {
    const b = bookings.find((x) => x.ref === ref);
    if (!b || b.status !== 'booked') return;
    setCapacity((cap) => shiftCapacity(cap, b.start, b.days, b.crates));
    // The booking fee comes back if the farmer cancels at least a day before drop-off.
    const fee = (b.payments ?? []).find((p) => p.kind === 'fee');
    const refund = fee && feeRefundable(b) ? { kind: 'refund', amount: fee.amount, method: 'M-Pesa', code: null, at: nowTime() } : null;
    setBookings((list) => list.map((x) => (x.ref === ref ? { ...x, status: 'cancelled', cancelReason: reason, cancelledAt: nowTime(), payments: [...(x.payments ?? []), ...(refund ? [refund] : [])], feeKept: !!fee && !refund } : x)));
    return { refund: refund?.amount ?? 0, kept: fee && !refund ? fee.amount : 0 };
  };

  const addPayment = (ref, p, patch = {}) =>
    setBookings((list) => list.map((x) => (x.ref === ref ? { ...x, ...patch, payments: [...(x.payments ?? []), p] } : x)));

  // Start a new request with the same produce and delivery details as an earlier booking.
  const bookAgain = (b) => {
    if (!user) return go('login', { next: 'request' });
    setRequest({
      ...newRequest(), step: 2, produce: b.produce, other: b.other ?? '', kg: b.kg ? String(b.kg) : String(b.crates * 20),
      delivery: b.delivery ?? 'dropoff', location: b.location ?? emptyLocation(), pickupSlot: b.pickupSlot ?? null,
    });
    go('request');
  };

  // When the connection returns, flush queued staff decisions and sync the draft.
  useEffect(() => {
    if (!online) return;
    if (queue.length) {
      queue.forEach(applyDecision);
      setQueue([]);
      notify(t('Back online. {n} saved change(s) were sent.', { n: queue.length }));
    }
    setRequest((r) => (r && r.savedOffline ? { ...r, savedOffline: false, savedAt: nowTime() } : r));
  }, [online]); // eslint-disable-line react-hooks/exhaustive-deps


  const resetAll = () => {
    setUser(null);
    setAccounts(seedAccounts());
    setRequest(null);
    setIntakes(seedIntakes());
    setBookings(seedBookings());
    setCapacity(initialCapacity());
    setBays(initialBays());
    setOnline(true);
    setConflict(false);
    setQueue([]);
    setPickups({});
    setSavedPlaces([]);
    setRoleState('customer');
    counters.current = { cs: 428, intake: 1042 };
    go('login');
  };

  const value = {
    t, lang, setLang, role, user, route, go, request, setRequest, startRequest, signIn, staffSignIn, browseAsGuest, signOut,
    accounts, setAccounts, textSize, setTextSize, contrast, setContrast,
    intakes, applyDecision, submitIntake, queue, setQueue, bookings, createBooking, updateBooking, changeBooking, cancelBooking, bookAgain, addPayment, capacity, squeezeCapacity,
    bays, setBays, savedPlaces, pickups, setPickup, online, setOnline, conflict, setConflict, toast, notify, drawer, setDrawer, saveDraft, resetAll,
  };

  const AUTH = ['login', 'signup'];
  const NEEDS_ACCOUNT = ['bookings', 'booking', 'account'];
  const STAFF_ONLY = ['staff-intake', 'staff-allocation', 'staff-pickups'];
  let name = route.name;
  if (STAFF_ONLY.includes(name) && role !== 'staff') name = 'login';
  if (role === 'staff' && !STAFF_ONLY.includes(name) && !['help', 'account', ...AUTH].includes(name)) name = 'staff-intake';
  const blocked = !user && NEEDS_ACCOUNT.includes(name);
  const Screen = blocked ? Login : SCREENS[name] ?? Home;

  return (
    <Ctx.Provider value={value}>
      {AUTH.includes(name) || blocked ? (
        <Screen key={name} />
      ) : (
        <Layout>
          <Screen key={name + (route.ref ?? '')} />
        </Layout>
      )}
    </Ctx.Provider>
  );
}
