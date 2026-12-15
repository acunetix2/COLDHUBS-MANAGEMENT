import { useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { normalisePhone, passwordProblem, delay } from '../data';
import { PageHeader, Notice, HelpCard, DisplaySettings } from '../components/ui';

const PW_MSG = {
  short: 'Use at least 8 characters.',
  mix: 'Use both letters and numbers.',
  common: 'That password is too easy to guess. Choose another.',
};

// My account: who is signed in, language, display, change password and sign out.
export default function Account() {
  const { t, user, role, lang, setLang, signOut, accounts, setAccounts, notify, online } = useApp();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ current: '', pw: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const staff = role === 'staff';
  const acc = !staff && accounts.find((a) => a.phone === normalisePhone(user.phone ?? ''));

  const changePassword = async (e) => {
    e.preventDefault();
    const errs = {};
    if (f.current !== acc?.password) errs.current = t('That is not your current password.');
    const problem = passwordProblem(f.pw);
    if (problem) errs.pw = t(PW_MSG[problem]);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    await delay(500);
    setBusy(false);
    if (!online) return setErrors({ form: t('Not sent – check your connection and try again.') });
    setAccounts((list) => list.map((a) => (a === acc ? { ...a, password: f.pw } : a)));
    setF({ current: '', pw: '' });
    setOpen(false);
    notify(t('Password changed.'));
  };

  const pwField = (k, label, hint) => (
    <div className={`field ${errors[k] ? 'has-error' : ''}`}>
      <label htmlFor={`acc-${k}`}>{label}</label>
      <input
        id={`acc-${k}`}
        className="input"
        type="password"
        autoComplete={k === 'current' ? 'current-password' : 'new-password'}
        value={f[k]}
        onChange={(e) => setF((x) => ({ ...x, [k]: e.target.value }))}
        aria-invalid={!!errors[k]}
        aria-describedby={errors[k] ? `acc-${k}-err` : hint ? `acc-${k}-hint` : undefined}
      />
      {errors[k] ? (
        <p className="field-error" id={`acc-${k}-err`} role="alert"><Icon.alert size={16} /> {errors[k]}</p>
      ) : (
        hint && <p className="hint" id={`acc-${k}-hint`}>{hint}</p>
      )}
    </div>
  );

  return (
    <div className="page">
      <PageHeader title={t('My account')} subtitle={t('Your details, display and password.')} />
      <div className="with-aside">
        <div className="stack">
          <section className="card form-card">
            <div className="acct-head">
              <span className="avatar avatar-lg">{user.name[0]}</span>
              <div>
                <h2 className="card-title">{user.name}</h2>
                <p className="muted">{staff ? `${t('Facility staff')} · ${user.staffId}` : `${t('Customer')} · ${user.phone}`}</p>
              </div>
            </div>
            <fieldset className="field">
              <legend>{t('Language')}</legend>
              <div className="chips">
                <button type="button" className={`chip ${lang === 'en' ? 'on' : ''}`} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
                <button type="button" className={`chip ${lang === 'sw' ? 'on' : ''}`} aria-pressed={lang === 'sw'} onClick={() => setLang('sw')}>Kiswahili</button>
              </div>
            </fieldset>

            <h3 className="sub-title">{t('Display')}</h3>
            <DisplaySettings />

            {!staff && (
              <>
                <h3 className="sub-title">{t('Password')}</h3>
                {!open ? (
                  <button type="button" className="btn btn-secondary" onClick={() => setOpen(true)}>{t('Change password')}</button>
                ) : (
                  <form onSubmit={changePassword} noValidate className="pin-form">
                    {errors.form && <Notice tone="error" role="alert" title={errors.form} />}
                    {pwField('current', t('Current password'))}
                    {pwField('pw', t('New password'), t('At least 8 characters, with letters and numbers.'))}
                    <div className="btn-row">
                      <button type="submit" className="btn btn-primary" disabled={busy}>{t('Save password')}</button>
                      <button type="button" className="btn btn-secondary" onClick={() => { setOpen(false); setErrors({}); }}>{t('Cancel')}</button>
                    </div>
                  </form>
                )}
              </>
            )}

            <h3 className="sub-title">{t('Sign out')}</h3>
            <p className="muted">{t('Using a shared phone or tablet? Sign out when you finish so others cannot see your bookings.')}</p>
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={signOut}>
                <Icon.logout size={20} /> {t('Sign out')}
              </button>
            </div>
          </section>
        </div>
        <aside className="aside">
          <section className="card side-card">
            <h3 className="side-title">{t('Your privacy')}</h3>
            <p className="muted">{t('We keep only your name and phone number, to manage your bookings. Only you and facility staff can see them.')}</p>
          </section>
          <HelpCard />
        </aside>
      </div>
    </div>
  );
}
