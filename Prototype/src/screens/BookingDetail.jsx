import { useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { produceName, fmtDate, addDays, money, daysStored, runningCharge, bookingCharge, delay } from '../data';
import { StatusPill, Notice, HelpCard, LangSwitch } from '../components/ui';

const FLOW = ['booked', 'stored', 'ready', 'collected'];
const FLOW_LABEL = { booked: 'Booked', stored: 'Stored', ready: 'Ready for collection', collected: 'Collected' };

// S8 My stored produce / collection
export default function BookingDetail() {
  const { t, lang, route, bookings, go, updateBooking, notify, online } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const b = bookings.find((x) => x.ref === route.ref && x.owner === 'me');

  if (!b) {
    return (
      <div className="page">
        <div className="card empty">
          <h2>{t('Booking not found')}</h2>
          <button type="button" className="btn btn-secondary" onClick={() => go('bookings')}>{t('Back to My bookings')}</button>
        </div>
      </div>
    );
  }

  const flowStatus = b.status === 'requested' ? 'stored' : b.status;
  const idx = FLOW.indexOf(flowStatus);
  const end = addDays(b.start, b.days - 1);
  const charge = b.status === 'booked' ? bookingCharge(b) : runningCharge(b);

  const requestCollection = async () => {
    setBusy(true);
    setErr(false);
    await delay(800);
    setBusy(false);
    if (!online) return setErr(true);
    updateBooking(b.ref, { status: 'requested' });
    notify(t('Collection requested. We will send an SMS when your crates are ready.'));
  };

  return (
    <div className="page">
      <button type="button" className="link-btn muted back-link" onClick={() => go('bookings')}>
        <Icon.arrowLeft /> {t('My bookings')}
      </button>
      <header className="page-head">
        <div>
          <h1>{produceName(b.produce, lang, b.other)} · <span className="mono">{b.ref}</span></h1>
          <p className="page-sub">{t('{n} crates', { n: b.crates })} · {fmtDate(b.start, lang, false)} – {fmtDate(end, lang)}</p>
        </div>
        <div className="page-head-right">
          <StatusPill status={b.status} size="lg" />
          <div className="desk-only"><LangSwitch /></div>
        </div>
      </header>

      <div className="with-aside">
        <div className="stack">
          <section className="card form-card">
            <ol className="timeline" aria-label={t('Booking progress')}>
              {FLOW.map((s, i) => (
                <li key={s} className={i < idx ? 'done' : i === idx ? 'current' : ''} aria-current={i === idx ? 'step' : undefined}>
                  <span className="tl-dot">{i < idx || (i === idx && s === 'collected') ? <Icon.check size={16} strokeWidth={2.8} /> : i + 1}</span>
                  <span className="tl-label">{t(FLOW_LABEL[s])}</span>
                </li>
              ))}
            </ol>

            {b.status === 'booked' && (
              <Notice tone="info" icon="calendar" title={t('Bring your produce on {date}', { date: fmtDate(b.start, lang) })}>
                <p>{t('Show reference {ref} at the gate. Staff will inspect and place your crates.', { ref: b.ref })}</p>
              </Notice>
            )}
            {b.status === 'stored' && (
              <Notice tone="info" icon="snowflake" title={t('Your produce is in the cold room')}>
                <p>{t('When you want it back, request collection. Staff will prepare your crates.')}</p>
              </Notice>
            )}
            {b.status === 'requested' && (
              <Notice tone="warn" icon="truck" title={t('Collection requested')}>
                <p>{t('Staff are preparing your crates. We will send an SMS when they are ready.')}</p>
              </Notice>
            )}
            {b.status === 'ready' && (
              <Notice tone="success" icon="box" title={t('Ready for collection')}>
                <p>{t('Come between 7am and 6pm with reference {ref}. Staff check the reference before releasing your crates.', { ref: b.ref })}</p>
              </Notice>
            )}
            {b.status === 'collected' && (
              <Notice tone="success" icon="check" title={t('Collected')}>
                <p>{t('This booking is finished. Thank you!')}</p>
              </Notice>
            )}

            <dl className="review">
              <div><dt>{t('Bay')}</dt><dd>{b.bay ? t('Bay {bay}', { bay: b.bay }) : t('Assigned at drop-off')}</dd></div>
              <div><dt>{t('Days stored')}</dt><dd>{t('{n} of {total} days', { n: daysStored(b), total: b.days })}</dd></div>
              <div><dt>{b.status === 'booked' ? t('Estimated charge') : t('Charge so far')}</dt><dd>{money(charge)}</dd></div>
              <div><dt>{t('Payment')}</dt><dd><StatusPill status={b.paid ? 'paid' : 'unpaid'} size="sm" /></dd></div>
            </dl>

            {err && (
              <Notice tone="error" role="alert" title={t('Not sent – check your connection and try again.')}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={requestCollection}><Icon.refresh size={18} /> {t('Retry')}</button>
              </Notice>
            )}

            {b.status === 'stored' && (
              <div className="actions">
                <span className="spacer" />
                <button type="button" className="btn btn-primary btn-main" onClick={requestCollection} disabled={busy}>
                  {busy && <span className="spinner" aria-hidden="true" />}
                  {t('Request collection')}
                </button>
              </div>
            )}
          </section>
        </div>
        <aside className="aside">
          <section className="card side-card">
            <h3 className="side-title">{t('How collection works')}</h3>
            <ol className="next-list small">
              <li>{t('Request collection here, or call us.')}</li>
              <li>{t('We send an SMS when your crates are ready.')}</li>
              <li>{t('Pay any balance and show your reference at the gate.')}</li>
            </ol>
          </section>
          <HelpCard />
        </aside>
      </div>
    </div>
  );
}
