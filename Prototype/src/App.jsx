import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { makeT } from './i18n';
import {
  TODAY, addDays, dkey, initialCapacity, initialBays, seedIntakes, seedBookings,
  returningBookings, nowTime, RATE, seedAccounts, prettyPhone, STAFF_ACCOUNT,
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
import StaffIntake from './screens/StaffIntake';
import StaffAllocation from './screens/StaffAllocation';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export const newRequest = () => ({
  step: 1,
  produce: null,
  other: '',
  kg: '',
  date: dkey(addDays(TODAY, 1)),
  notes: '',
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
  'staff-intake': StaffIntake,
  'staff-allocation': StaffAllocation,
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
    setRoleState('customer');
    setLang(acc.lang ?? lang);
    setBookings((b) => [...(acc.returning ? returningBookings(u) : []), ...b.filter((x) => x.owner !== 'me')]);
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
    setBookings((b) => b.filter((x) => x.owner !== 'me'));
    go('login', { who: wasStaff ? 'staff' : 'customer' });
    notify(t('You have signed out.'));
  };

  const saveDraft = useCallback(() => {
    setRequest((r) => (r ? { ...r, savedAt: nowTime(), savedOffline: !online } : r));
  }, [online]);

  const submitIntake = (r) => {
    const ref = `IN-${counters.current.intake++}`;
    setIntakes((list) => [
      { ref, owner: 'me', customer: user?.name, phone: user?.phone, produce: r.produce, other: r.other, kg: Number(r.kg), date: r.date, notes: r.notes, inspection: 'pending' },
      ...list,
    ]);
    return ref;
  };

  const applyDecision = useCallback((d) => {
    setIntakes((list) => list.map((i) => (i.ref === d.ref ? { ...i, inspection: d.decision, reason: d.reason, checklist: d.checklist, inspector: d.inspector, decidedAt: nowTime() } : i)));
  }, []);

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

  const createBooking = (r) => {
    const ref = `CS-0${counters.current.cs++}`;
    const crates = r.crates;
    setCapacity((cap) => {
      const next = { ...cap };
      for (let i = 0; i < r.days; i++) {
        const k = dkey(addDays(r.start, i));
        next[k] = Math.max(0, (next[k] ?? 40) - crates);
      }
      return next;
    });
    setBookings((b) => [
      { ref, owner: 'me', customer: user?.name, phone: user?.phone, produce: r.produce, other: r.other, kg: Number(r.kg), crates, start: r.start, days: r.days, status: 'booked', bay: null, paid: false, intakeRef: r.intakeRef, amount: crates * r.days * RATE },
      ...b,
    ]);
    return ref;
  };

  const updateBooking = (ref, patch) => setBookings((b) => b.map((x) => (x.ref === ref ? { ...x, ...patch } : x)));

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
    setRoleState('customer');
    counters.current = { cs: 428, intake: 1042 };
    go('login');
  };

  const value = {
    t, lang, setLang, role, user, route, go, request, setRequest, startRequest, signIn, staffSignIn, browseAsGuest, signOut,
    accounts, setAccounts, textSize, setTextSize, contrast, setContrast,
    intakes, applyDecision, submitIntake, queue, setQueue, bookings, createBooking, updateBooking, capacity, squeezeCapacity,
    bays, setBays, online, setOnline, conflict, setConflict, toast, notify, drawer, setDrawer, saveDraft, resetAll,
  };

  const AUTH = ['login', 'signup'];
  const NEEDS_ACCOUNT = ['bookings', 'booking', 'account'];
  const STAFF_ONLY = ['staff-intake', 'staff-allocation'];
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
