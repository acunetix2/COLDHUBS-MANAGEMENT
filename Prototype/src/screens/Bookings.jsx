import { useApp } from '../App';
import { Icon } from '../icons';
import { produceName, fmtDate, addDays, money, runningCharge, bookingCharge } from '../data';
import { PageHeader, StatusPill } from '../components/ui';

// S9 My bookings — the customer dashboard.
export default function Bookings() {
  const { t, lang, user, bookings, request, intakes, go, startRequest } = useApp();

  if (!user) {
    return (
      <div className="page">
        <PageHeader title={t('My bookings')} />
        <div className="card empty">
          <Icon.list size={36} />
          <h2>{t('Sign in to see your bookings')}</h2>
          <p className="muted">{t('Use the phone number you registered with.')}</p>
          <button type="button" className="btn btn-primary" onClick={() => go('login', { next: 'bookings' })}>
            {t('Sign in')} <Icon.arrowRight />
          </button>
        </div>
      </div>
    );
  }

  const mine = bookings.filter((b) => b.owner === 'me');
  const active = mine.filter((b) => !['collected', 'cancelled'].includes(b.status));
  const owed = active.filter((b) => !b.paid).reduce((s, b) => s + (b.status === 'booked' ? bookingCharge(b) : runningCharge(b)), 0);
  const crates = active.filter((b) => b.status !== 'booked').reduce((s, b) => s + b.crates, 0);
  const inProgress = request && !request.bookingRef ? request : null;
  const intake = inProgress?.intakeRef && intakes.find((i) => i.ref === inProgress.intakeRef);

  return (
    <div className="page">
      <PageHeader title={t('My bookings')} subtitle={t('Everything you have stored or booked, in one place.')}>
        <button type="button" className="btn btn-secondary hide-mobile" onClick={() => go('availability')}>
          <Icon.calendar size={20} /> {t('Check availability')}
        </button>
        <button type="button" className="btn btn-primary" onClick={startRequest}>
          <Icon.filePlus size={20} /> {t('New storage request')}
        </button>
      </PageHeader>

      {intake?.inspection === 'accepted' && inProgress.step <= 3 && (
        <button type="button" className="alert-row alert-green" onClick={() => go('request')}>
          <Icon.clipboard size={22} />
          <span><strong>{t('Inspection result ready')}</strong> · {intake.ref} {t('was accepted. Choose your storage.')}</span>
          <Icon.chevronRight />
        </button>
      )}
      {active.filter((b) => b.status === 'ready').map((b) => (
        <button type="button" key={b.ref} className="alert-row alert-green" onClick={() => go('booking', { ref: b.ref })}>
          <Icon.box size={22} />
          <span><strong>{t('Ready for collection')}</strong> · {b.ref} · {produceName(b.produce, lang, b.other)}</span>
          <Icon.chevronRight />
        </button>
      ))}

      {active.filter((b) => b.status === 'booked' && !b.scan).slice(0, 1).map((b) => (
        <button type="button" key={b.ref} className="alert-row alert-amber" onClick={() => go('booking', { ref: b.ref })}>
          <Icon.scan size={22} />
          <span><strong>{t('Check your produce before drop-off')}</strong> · {b.ref} · {t('A quick AI photo check reduces rejections.')}</span>
          <Icon.chevronRight />
        </button>
      ))}

      <section className="stats">
        <div className="card stat"><span className="muted">{t('Active bookings')}</span><strong>{active.length}</strong></div>
        <div className="card stat"><span className="muted">{t('Crates in storage')}</span><strong>{crates}</strong></div>
        <div className="card stat"><span className="muted">{t('Amount owed')}</span><strong>{money(owed)}</strong></div>
      </section>

      {inProgress && (
        <>
          <h2 className="section-title">{t('In progress')}</h2>
          <section className="card list-card">
            <button type="button" className="list-row" onClick={() => go('request')}>
              <span className="mono">{inProgress.intakeRef ?? t('Draft')}</span>
              <span className="list-main">
                <strong>{inProgress.produce ? produceName(inProgress.produce, lang, inProgress.other) : t('New request')}</strong>
                <span className="muted">{t('Step {n} of 5', { n: inProgress.step })}{inProgress.kg ? ` · ${inProgress.kg} kg` : ''}</span>
              </span>
              {intake ? <StatusPill status={intake.inspection} size="sm" /> : <span className="pill pill-grey pill-sm">{t('Draft')}</span>}
              <Icon.chevronRight />
            </button>
          </section>
        </>
      )}

      <h2 className="section-title">{t('Bookings')}</h2>
      {mine.length === 0 ? (
        <div className="card empty">
          <Icon.snowflake size={36} />
          <h3>{t('No bookings yet')}</h3>
          <p className="muted">{t('When you confirm a booking it appears here with its status.')}</p>
        </div>
      ) : (
        <section className="card list-card">
          <div className="list-head hide-mobile" aria-hidden="true">
            <span>{t('Reference')}</span><span>{t('Produce')}</span><span>{t('Dates')}</span><span>{t('Status')}</span><span />
          </div>
          {mine.map((b) => (
            <button type="button" key={b.ref} className="list-row list-row-5" onClick={() => go('booking', { ref: b.ref })}>
              <span className="mono">{b.ref}</span>
              <span className="list-main">
                <strong>{produceName(b.produce, lang, b.other)}</strong>
                <span className="muted">
                  {t('{n} crates', { n: b.crates })}
                  {b.delivery === 'pickup' && <> · <Icon.truck size={14} /> {t('Pickup')}</>}
                  {b.status === 'booked' && <> · <span className="manage-hint">{t('Change or cancel')}</span></>}
                </span>
              </span>
              <span className="muted hide-mobile">{fmtDate(b.start, lang, false)} – {fmtDate(addDays(b.start, b.days - 1), lang, false)}</span>
              <StatusPill status={b.status} size="sm" />
              <Icon.chevronRight />
            </button>
          ))}
        </section>
      )}
    </div>
  );
}
