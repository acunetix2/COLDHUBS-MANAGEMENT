import { useApp } from '../App';
import { Icon } from '../icons';
import { TODAY, addDays, dkey, freeOn, produceName, fmtDate, FACILITY_TEL } from '../data';
import { PageHeader, StatusPill } from '../components/ui';

// S1 Welcome / Home, with a compact dashboard for returning customers (hybrid from Alternative 1)
export default function Home() {
  const { t, lang, setLang, user, go, startRequest, request, intakes, bookings, capacity } = useApp();
  const tomorrow = addDays(TODAY, 1);
  const free = freeOn(capacity, dkey(tomorrow));
  const mine = bookings.filter((b) => b.owner === 'me');
  const active = mine.filter((b) => !['collected', 'cancelled'].includes(b.status));
  const stored = active.filter((b) => ['stored', 'ready', 'requested'].includes(b.status));
  const inProgress = request && !request.bookingRef ? request : null;
  const intake = inProgress?.intakeRef && intakes.find((i) => i.ref === inProgress.intakeRef);
  const ready = active.filter((b) => b.status === 'ready');

  return (
    <div className="page">
      <PageHeader
        title={user ? t('Welcome back, {name}', { name: user.name.split(' ')[0] }) : t('Welcome to Cold Storage')}
        subtitle={t('Keep your fresh produce cold and safe, and always know what happens next.')}
      />

      <section className="lang-card card" aria-label={t('Language')}>
        <div className="lang-card-label">
          <Icon.globe size={24} />
          <span>{t('Choose your language')} / <em>Chagua lugha</em></span>
        </div>
        <div className="lang-card-btns">
          <button type="button" className={`btn ${lang === 'en' ? 'btn-dark' : 'btn-secondary'}`} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>English</button>
          <button type="button" className={`btn ${lang === 'sw' ? 'btn-dark' : 'btn-secondary'}`} aria-pressed={lang === 'sw'} onClick={() => setLang('sw')}>Kiswahili</button>
        </div>
      </section>

      {ready.length > 0 && (
        <button type="button" className="alert-row alert-green" onClick={() => go('booking', { ref: ready[0].ref })}>
          <Icon.box size={22} />
          <span>
            <strong>{t('Ready for collection')}</strong> · {ready[0].ref} · {produceName(ready[0].produce, lang, ready[0].other)}
          </span>
          <Icon.chevronRight />
        </button>
      )}

      {inProgress && (
        <button type="button" className="resume card" onClick={() => go('request')}>
          <span className="resume-icon"><Icon.filePlus size={26} /></span>
          <span className="resume-text">
            <strong>{intake?.inspection === 'accepted' && inProgress.step === 3 ? t('Inspection result ready') : t('Continue your storage request')}</strong>
            <span className="muted">
              {t('Step {n} of 5', { n: inProgress.step })}
              {inProgress.produce ? ` · ${produceName(inProgress.produce, lang, inProgress.other)}` : ''}
              {inProgress.kg ? ` · ${inProgress.kg} kg` : ''}
            </span>
          </span>
          {intake && <StatusPill status={intake.inspection} size="sm" />}
          <Icon.chevronRight />
        </button>
      )}

      <section className="hero card">
        <div className="hero-text">
          <h2>{t('Store your produce in the cold room')}</h2>
          <p className="muted">{t('We guide you one step at a time. You can save and come back at any point.')}</p>
          <ol className="hero-steps">
            {['Requirements', 'Produce details', 'Quality check', 'Storage & charges', 'Confirm & pay'].map((s, i) => (
              <li key={s}>
                <span>{i + 1}</span>
                {t(s)}
              </li>
            ))}
          </ol>
          <button type="button" className="btn btn-primary btn-lg" onClick={startRequest}>
            {inProgress ? t('Continue storage request') : t('Start storage request')} <Icon.arrowRight />
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <Icon.snowflake size={120} strokeWidth={1.2} />
        </div>
      </section>

      <h2 className="section-title">{t('Shortcuts')}</h2>
      <section className="tiles">
        <button type="button" className="tile card" onClick={() => go('availability')}>
          <span className="tile-icon"><Icon.calendar size={26} /></span>
          <strong>{t('Check availability')}</strong>
          <span className="muted">{t('{n} crates free tomorrow', { n: free })}</span>
        </button>
        <button type="button" className="tile card" onClick={() => (stored.length === 1 ? go('booking', { ref: stored[0].ref }) : go('bookings'))}>
          <span className="tile-icon"><Icon.snowflake size={26} /></span>
          <strong>{t('My stored produce')}</strong>
          <span className="muted">{user ? t('{n} in storage', { n: stored.length }) : t('Sign in to see it')}</span>
        </button>
        <button type="button" className="tile card" onClick={() => go('bookings')}>
          <span className="tile-icon"><Icon.list size={26} /></span>
          <strong>{t('My bookings')}</strong>
          <span className="muted">{t('{n} active', { n: active.length })}</span>
        </button>
        <button type="button" className="tile card" onClick={() => go('scan')}>
          <span className="tile-icon"><Icon.scan size={26} /></span>
          <strong>{t('AI produce check')}</strong>
          <span className="muted">{t('Photo check before drop-off')}</span>
        </button>
        <a className="tile card" href={FACILITY_TEL}>
          <span className="tile-icon"><Icon.phone size={26} /></span>
          <strong>{t('Call the facility')}</strong>
          <span className="muted">{t('Staff can help you finish')}</span>
        </a>
      </section>

      {active.length > 0 && (
        <>
          <div className="section-head">
            <h2 className="section-title">{t('Your bookings')}</h2>
            <button type="button" className="link-btn" onClick={() => go('bookings')}>{t('See all')}</button>
          </div>
          <section className="card list-card">
            {active.slice(0, 3).map((b) => (
              <button type="button" key={b.ref} className="list-row" onClick={() => go('booking', { ref: b.ref })}>
                <span className="mono">{b.ref}</span>
                <span className="list-main">
                  <strong>{produceName(b.produce, lang, b.other)}</strong>
                  <span className="muted">{t('{n} crates', { n: b.crates })} · {fmtDate(b.start, lang, false)}</span>
                </span>
                <StatusPill status={b.status} size="sm" />
                <Icon.chevronRight />
              </button>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
