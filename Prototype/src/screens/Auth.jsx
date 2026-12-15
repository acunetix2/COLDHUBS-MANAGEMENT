import { useEffect, useRef, useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { DEMO_CODE, delay, normalisePhone, validPhone, prettyPhone, STAFF_ACCOUNT, passwordProblem } from '../data';
import { LangSwitch, DisplaySettings } from '../components/ui';

/*
  Sign in, create account and reset password: one short, centred card each.
  Kept minimal on purpose (only the fields the task needs) while keeping visible labels,
  inline errors, show/hide password, recovery routes and a way to get help.
*/

function AuthShell({ children }) {
  const { t, toast, textSize, contrast } = useApp();
  return (
    <div className="app auth-app" data-text={textSize} data-contrast={contrast}>
      <header className="auth-bar">
        <a className="link-btn muted" href="#/site">
          <Icon.arrowLeft /> {t('PixelPath website')}
        </a>
        <div className="auth-top-tools">
          <DisplaySettings compact />
          <LangSwitch compact />
        </div>
      </header>
      <main className="auth-main" id="main" tabIndex={-1}>
        <div className="auth-card">
          <div className="auth-brand">
            <span className="logo"><Icon.snowflake size={24} strokeWidth={2.2} /></span>
            <strong>Cold Storage</strong>
          </div>
          {children}
        </div>
        <p className="auth-help">
          <Icon.phone size={16} /> {t('Need help?')} <a href="tel:+254700123456">{t('Call the facility')}</a>
        </p>
      </main>
      <div className="toast-region" aria-live="polite" role="status">
        {toast && (
          <div key={toast.id} className={`toast toast-${toast.kind}`}>
            {toast.kind === 'error' ? <Icon.alert size={20} /> : <Icon.check size={20} strokeWidth={2.4} />}
            <span>{toast.msg}</span>
          </div>
        )}
      </div>
    </div>
  );
}

function FieldError({ id, children }) {
  if (!children) return null;
  return (
    <p className="field-error" id={id} role="alert">
      <Icon.alert size={16} /> <span>{children}</span>
    </p>
  );
}

// A labelled input with its error; the error replaces the hint, so each field shows one message at a time.
function Field({ id, label, error, hint, extra, children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <div className="label-row">
        <label htmlFor={id}>{label}</label>
        {extra}
      </div>
      {children}
      {error ? <FieldError id={`${id}-err`}>{error}</FieldError> : hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
    </div>
  );
}

function PasswordInput({ id, value, onChange, autoComplete, error, hasHint, inputRef }) {
  const { t } = useApp();
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  return (
    <>
      <div className="secret">
        <input
          id={id}
          ref={inputRef}
          className="input"
          type={show ? 'text' : 'password'}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyUp={(e) => setCaps(!!e.getModifierState?.('CapsLock'))}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : hasHint ? `${id}-hint` : undefined}
        />
        <button type="button" className="secret-toggle" onClick={() => setShow((s) => !s)} aria-pressed={show} aria-label={show ? t('Hide password') : t('Show password')}>
          {show ? t('Hide') : t('Show')}
        </button>
      </div>
      {caps && <p className="hint hint-amber"><Icon.alert size={16} /> {t('Caps Lock is on.')}</p>}
    </>
  );
}

const pwMessage = (t, problem) =>
  ({
    short: t('Use at least 8 characters.'),
    mix: t('Use both letters and numbers.'),
    common: t('That password is too easy to guess. Choose another.'),
  })[problem];

function Submit({ busy, label, busyLabel }) {
  return (
    <button type="submit" className="btn btn-primary btn-block" disabled={busy} aria-busy={busy}>
      {busy && <span className="spinner" aria-hidden="true" />}
      {busy ? busyLabel : label}
    </button>
  );
}

const REASON = {
  request: 'Sign in to start a storage request.',
  bookings: 'Sign in to see your bookings.',
  booking: 'Sign in to see your booking.',
  account: 'Sign in to see your account.',
};

/* ---------------------------------------------------------------- Sign in */
export function Login() {
  const { t, route, go, signIn, staffSignIn, accounts, online, browseAsGuest } = useApp();
  // Where to go after signing in: an explicit "next", or the page that needed an account.
  const next = route.next ?? (['login', 'signup'].includes(route.name) ? undefined : route.name);
  const [mode, setMode] = useState('signin'); // signin | forgot
  const [who, setWho] = useState(route.who ?? 'customer');
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [busy, setBusy] = useState(false);
  const idRef = useRef(null);
  const pwRef = useRef(null);
  const staff = who === 'staff';

  const switchWho = (w) => {
    setWho(w);
    setId('');
    setPw('');
    setErrors({});
    setFormError('');
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!id.trim()) errs.id = staff ? t('Enter your staff ID.') : t('Enter your phone number.');
    else if (!staff && !validPhone(id)) errs.id = t('Enter a Kenyan mobile number, for example 0712 345 678.');
    if (!pw) errs.pw = t('Enter your password.');
    setErrors(errs);
    setFormError('');
    if (errs.id) return idRef.current?.focus();
    if (errs.pw) return pwRef.current?.focus();
    setBusy(true);
    await delay(500);
    setBusy(false);
    if (!online) return setFormError(t('No connection. Check your data or Wi-Fi and try again.'));
    if (staff) {
      if (id.trim().toUpperCase() === STAFF_ACCOUNT.id && pw === STAFF_ACCOUNT.password) return staffSignIn();
    } else {
      const acc = accounts.find((a) => a.phone === normalisePhone(id) && a.password === pw);
      if (acc) return signIn(acc, next);
    }
    setAttempts((a) => a + 1);
    setFormError(staff ? t('Staff ID or password is not correct.') : t('Phone number or password is not correct.'));
    setPw('');
    pwRef.current?.focus();
  };

  const fillTestAccount = (w) => {
    switchWho(w);
    if (w === 'customer') {
      setId('0712 345 678');
      setPw('farmer123');
    } else {
      setId(STAFF_ACCOUNT.id);
      setPw(STAFF_ACCOUNT.password);
    }
  };

  if (mode === 'forgot') {
    return (
      <AuthShell>
        <ForgotPassword initialPhone={staff ? '' : id} onDone={() => setMode('signin')} />
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h1 className="auth-h1">{t('Sign in')}</h1>
      {next && REASON[next] && <p className="auth-lead">{t(REASON[next])}</p>}

      <div className="auth-seg" role="radiogroup" aria-label={t('I am signing in as')}>
        <button type="button" role="radio" aria-checked={!staff} onClick={() => switchWho('customer')}>{t('Farmer or trader')}</button>
        <button type="button" role="radio" aria-checked={staff} onClick={() => switchWho('staff')}>{t('Facility staff')}</button>
      </div>

      {formError && (
        <div className="auth-alert" role="alert">
          <Icon.alert size={18} />
          <p>
            {formError}
            {attempts >= 3 && (staff ? ` ${t('Ask the facility manager to reset it.')}` : ` ${t('You can reset your password below.')}`)}
          </p>
        </div>
      )}

      <form onSubmit={submit} noValidate>
        <Field id="login-id" label={staff ? t('Staff ID') : t('Phone number')} error={errors.id}>
          <input
            id="login-id"
            ref={idRef}
            className="input"
            type={staff ? 'text' : 'tel'}
            inputMode={staff ? 'text' : 'tel'}
            autoComplete="username"
            autoCapitalize={staff ? 'characters' : 'off'}
            spellCheck={false}
            placeholder={staff ? 'STAFF-01' : '0712 345 678'}
            value={id}
            onChange={(e) => setId(e.target.value)}
            aria-invalid={!!errors.id}
            aria-describedby={errors.id ? 'login-id-err' : undefined}
          />
        </Field>
        <Field
          id="login-pw"
          label={t('Password')}
          error={errors.pw}
          extra={!staff && <button type="button" className="link-btn small" onClick={() => setMode('forgot')}>{t('Forgot password?')}</button>}
        >
          <PasswordInput id="login-pw" inputRef={pwRef} value={pw} onChange={setPw} autoComplete="current-password" error={errors.pw} />
        </Field>
        <Submit busy={busy} label={t('Sign in')} busyLabel={t('Signing in…')} />
      </form>

      {!staff && (
        <p className="auth-alt">
          {t('New here?')}{' '}
          <button type="button" className="link-btn" onClick={() => go('signup', { next })}>{t('Create an account')}</button>
          <br />
          <button type="button" className="link-btn" onClick={browseAsGuest}>{t('Browse without an account')}</button>
        </p>
      )}

      <details className="test-accts">
        <summary>{t('Test accounts (prototype)')}</summary>
        <ul>
          <li>
            <span>{t('Farmer')}: <code>0712 345 678</code> / <code>farmer123</code></span>
            <button type="button" className="link-btn" onClick={() => fillTestAccount('customer')}>{t('Use')}</button>
          </li>
          <li>
            <span>{t('Staff')}: <code>{STAFF_ACCOUNT.id}</code> / <code>{STAFF_ACCOUNT.password}</code></span>
            <button type="button" className="link-btn" onClick={() => fillTestAccount('staff')}>{t('Use')}</button>
          </li>
          <li><span>{t('SMS code for new accounts')}: <code>{DEMO_CODE}</code></span></li>
        </ul>
      </details>
    </AuthShell>
  );
}

/* One-time SMS code, with a resend timer. */
function CodeStep({ phone, onVerified, onBack, title }) {
  const { t, online, notify } = useApp();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [wait, setWait] = useState(30);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (wait <= 0) return undefined;
    const tm = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(tm);
  }, [wait]);

  const verify = async (e) => {
    e.preventDefault();
    if (code.length !== 4) {
      setError(t('Enter the 4-digit code from the SMS.'));
      return ref.current?.focus();
    }
    setBusy(true);
    await delay(500);
    setBusy(false);
    if (!online) return setError(t('No connection. Check your data or Wi-Fi and try again.'));
    if (code !== DEMO_CODE) {
      setError(t('That code is not correct. Check the SMS or send a new code.'));
      setCode('');
      return ref.current?.focus();
    }
    onVerified();
  };

  return (
    <>
      <h1 className="auth-h1">{title}</h1>
      <p className="auth-lead">
        {t('Enter the code we sent to {phone}.', { phone: prettyPhone(phone) })}{' '}
        <button type="button" className="link-btn" onClick={onBack}>{t('Change number')}</button>
      </p>
      <form onSubmit={verify} noValidate>
        <Field id="otp" label={t('4-digit code')} error={error}>
          <input
            id="otp"
            ref={ref}
            className="input input-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={4}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            aria-invalid={!!error}
            aria-describedby={error ? 'otp-err' : undefined}
            autoFocus
          />
        </Field>
        <Submit busy={busy} label={t('Verify')} busyLabel={t('Checking…')} />
      </form>
      <p className="auth-alt">
        {wait > 0 ? (
          <span className="muted">{t('Send a new code in {n} s', { n: wait })}</span>
        ) : (
          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setWait(30);
              notify(t('New code sent by SMS to {phone}.', { phone: prettyPhone(phone) }));
            }}
          >
            {t('Send a new code')}
          </button>
        )}
      </p>
    </>
  );
}

/* ---------------------------------------------------------------- Forgot password */
function ForgotPassword({ initialPhone, onDone }) {
  const { t, accounts, setAccounts, notify } = useApp();
  const [step, setStep] = useState('phone'); // phone | code | password
  const [phone, setPhone] = useState(initialPhone);
  const [pw, setPw] = useState('');
  const [error, setError] = useState('');

  const sendCode = (e) => {
    e.preventDefault();
    if (!validPhone(phone)) return setError(t('Enter a Kenyan mobile number, for example 0712 345 678.'));
    if (!accounts.some((a) => a.phone === normalisePhone(phone))) return setError(t('No account uses this number. Check it, or create an account.'));
    setError('');
    setStep('code');
  };

  const save = (e) => {
    e.preventDefault();
    const problem = passwordProblem(pw);
    if (problem) return setError(pwMessage(t, problem));
    setAccounts((list) => list.map((a) => (a.phone === normalisePhone(phone) ? { ...a, password: pw } : a)));
    notify(t('Password changed. Sign in with your new password.'));
    onDone();
  };

  return (
    <>
      <button type="button" className="link-btn muted auth-back" onClick={onDone}>
        <Icon.arrowLeft /> {t('Back to sign in')}
      </button>
      {step === 'phone' && (
        <>
          <h1 className="auth-h1">{t('Reset your password')}</h1>
          <p className="auth-lead">{t('We will send a code by SMS to the number you registered with.')}</p>
          <form onSubmit={sendCode} noValidate>
            <Field id="reset-phone" label={t('Phone number')} error={error}>
              <input id="reset-phone" className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!error} aria-describedby={error ? 'reset-phone-err' : undefined} autoFocus />
            </Field>
            <Submit label={t('Send code')} />
          </form>
        </>
      )}
      {step === 'code' && <CodeStep phone={phone} title={t('Enter the code')} onVerified={() => { setError(''); setStep('password'); }} onBack={() => setStep('phone')} />}
      {step === 'password' && (
        <>
          <h1 className="auth-h1">{t('Choose a new password')}</h1>
          <form onSubmit={save} noValidate>
            <Field id="new-pw" label={t('New password')} error={error} hint={t('At least 8 characters, with letters and numbers.')}>
              <PasswordInput id="new-pw" value={pw} onChange={setPw} autoComplete="new-password" error={error} hasHint />
            </Field>
            <Submit label={t('Save password')} />
          </form>
        </>
      )}
    </>
  );
}

/* ---------------------------------------------------------------- Create account */
export function Signup() {
  const { t, route, go, accounts, setAccounts, signIn, online, lang } = useApp();
  const [step, setStep] = useState('details'); // details | code
  const [f, setF] = useState({ name: '', phone: '', pw: '', consent: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [netError, setNetError] = useState(false);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const exists = validPhone(f.phone) && accounts.some((a) => a.phone === normalisePhone(f.phone));

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!f.name.trim()) errs.name = t('Enter your name.');
    if (!validPhone(f.phone)) errs.phone = t('Enter a Kenyan mobile number, for example 0712 345 678.');
    else if (exists) errs.phone = t('This number already has an account.');
    const problem = passwordProblem(f.pw);
    if (problem) errs.pw = pwMessage(t, problem);
    if (!f.consent) errs.consent = t('Please agree so we can keep your booking details.');
    setErrors(errs);
    const first = ['name', 'phone', 'pw', 'consent'].find((k) => errs[k]);
    if (first) return document.getElementById(`su-${first}`)?.focus();
    setBusy(true);
    setNetError(false);
    await delay(500);
    setBusy(false);
    if (!online) return setNetError(true);
    setStep('code');
  };

  // After the phone is verified, the account is created and the user is signed in straight away.
  const created = () => {
    const acc = { name: f.name.trim(), phone: normalisePhone(f.phone), password: f.pw, lang, returning: false };
    setAccounts((list) => [...list, acc]);
    signIn(acc, route.next ?? 'home');
  };

  if (step === 'code') {
    return (
      <AuthShell>
        <CodeStep phone={f.phone} title={t('Verify your phone')} onVerified={created} onBack={() => setStep('details')} />
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <h1 className="auth-h1">{t('Create an account')}</h1>
      <p className="auth-lead">{t('Takes about a minute.')}</p>
      {netError && (
        <div className="auth-alert" role="alert">
          <Icon.alert size={18} />
          <p>{t('Not sent – check your connection and try again. Your details are kept.')}</p>
        </div>
      )}
      <form onSubmit={submit} noValidate>
        <Field id="su-name" label={t('Full name')} error={errors.name}>
          <input id="su-name" className="input" autoComplete="name" value={f.name} onChange={(e) => set('name')(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'su-name-err' : undefined} />
        </Field>
        <Field
          id="su-phone"
          label={t('Phone number')}
          error={
            errors.phone && (
              <>
                {errors.phone}{' '}
                {exists && <button type="button" className="link-btn" onClick={() => go('login', { next: route.next })}>{t('Sign in instead')}</button>}
              </>
            )
          }
          hint={t('We send a code to check it is yours.')}
        >
          <input id="su-phone" className="input" type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" value={f.phone} onChange={(e) => set('phone')(e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'su-phone-err' : 'su-phone-hint'} />
        </Field>
        <Field id="su-pw" label={t('Password')} error={errors.pw} hint={t('At least 8 characters, with letters and numbers.')}>
          <PasswordInput id="su-pw" value={f.pw} onChange={set('pw')} autoComplete="new-password" error={errors.pw} hasHint />
        </Field>
        <div className={`field ${errors.consent ? 'has-error' : ''}`}>
          <label className="check">
            <input id="su-consent" type="checkbox" checked={f.consent} onChange={(e) => set('consent')(e.target.checked)} aria-describedby={errors.consent ? 'su-consent-err' : undefined} />
            <span>{t('The facility may keep my name and phone number to manage my bookings. They are never shared.')}</span>
          </label>
          <FieldError id="su-consent-err">{errors.consent}</FieldError>
        </div>
        <Submit busy={busy} label={t('Create account')} busyLabel={t('Sending code…')} />
      </form>
      <p className="auth-alt">
        {t('Already have an account?')}{' '}
        <button type="button" className="link-btn" onClick={() => go('login', { next: route.next })}>{t('Sign in')}</button>
      </p>
    </AuthShell>
  );
}
