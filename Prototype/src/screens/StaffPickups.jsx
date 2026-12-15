import { useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { produceName, fmtDate, dkey, addDays, TODAY, DRIVERS, pickupJobs, countyOf } from '../data';
import { PageHeader, StatusPill } from '../components/ui';
import { directionsText, mapLink } from '../components/Delivery';
import { ScanSummary } from '../components/ProduceScan';

const NEXT = {
  scheduled: null, // needs a driver first
  assigned: { to: 'enroute', label: 'Mark on the way', msg: 'SMS sent to {name}: the driver is on the way.' },
  enroute: { to: 'arrived', label: 'Arrived at the facility', msg: '{ref} is at the facility. Inspect it in Intake & inspection.' },
};

// T3 Farm pickups: the day's collection runs, grouped by time slot, for dispatch staff and drivers.
export default function StaffPickups() {
  const { t, lang, intakes, bookings, pickups, setPickup, notify, go } = useApp();
  const inspection = (j) => intakes.find((i) => i.ref === j.key)?.inspection;
  const [day, setDay] = useState('today');
  const [county, setCounty] = useState(null);
  const today = dkey(TODAY);
  const tomorrow = dkey(addDays(TODAY, 1));
  const all = pickupJobs(intakes, bookings).map((j) => ({ ...j, pk: { status: 'scheduled', ...pickups[j.key] } }));
  const byDay = all.filter((j) => (day === 'today' ? j.date === today : day === 'tomorrow' ? j.date === tomorrow : j.date >= today));
  const jobs = byDay.filter((j) => !county || j.location?.countyId === county);
  const counties = [...new Set(byDay.map((j) => j.location?.countyId).filter(Boolean))];
  const count = (d) => all.filter((j) => j.date === d && j.pk.status !== 'arrived').length;
  const crates = jobs.filter((j) => j.pk.status !== 'arrived').reduce((s, j) => s + j.crates, 0);

  return (
    <div className="page">
      <PageHeader title={t('Farm pickups')} subtitle={t('{a} to collect today · {b} tomorrow', { a: count(today), b: count(tomorrow) })} />

      <div className="pk-filters">
        <div className="chips" role="group" aria-label={t('Day')}>
          {[['today', t('Today')], ['tomorrow', t('Tomorrow')], ['all', t('All upcoming')]].map(([v, l]) => (
            <button key={v} type="button" className={`chip chip-sm ${day === v ? 'on' : ''}`} aria-pressed={day === v} onClick={() => { setDay(v); setCounty(null); }}>{l}</button>
          ))}
        </div>
        {counties.length > 1 && (
          <div className="chips" role="group" aria-label={t('County')}>
            {counties.map((id) => (
              <button key={id} type="button" className={`chip chip-sm ${county === id ? 'on' : ''}`} aria-pressed={county === id} onClick={() => setCounty(county === id ? null : id)}>
                <Icon.pin size={16} /> {countyOf({ countyId: id })?.name} · {byDay.filter((j) => j.location?.countyId === id).length}
              </button>
            ))}
          </div>
        )}
      </div>

      <section className="stats">
        <div className="card stat"><span className="muted">{t('Stops')}</span><strong>{jobs.length}</strong></div>
        <div className="card stat"><span className="muted">{t('Crates to carry')}</span><strong>{crates}</strong></div>
        <div className="card stat"><span className="muted">{t('Driver on the way')}</span><strong>{jobs.filter((j) => j.pk.status === 'enroute').length}</strong></div>
      </section>

      {jobs.length === 0 && (
        <div className="card empty">
          <Icon.truck size={36} />
          <h3>{t('No pickups for this day')}</h3>
          <p className="muted">{t('Farmers who choose farm pickup when booking appear here.')}</p>
        </div>
      )}

      {[...new Set(jobs.map((j) => `${j.date}|${j.slot}`))].map((g) => {
        const [date, slot] = g.split('|');
        const list = jobs.filter((j) => j.date === date && j.slot === slot);
        const label = date === today ? t('Today') : date === tomorrow ? t('Tomorrow') : fmtDate(date, lang, false);
        return (
          <section key={g} aria-labelledby={`slot-${g}`}>
            <h2 className="section-title" id={`slot-${g}`}><Icon.clock size={20} /> {label} · {t(slot)}</h2>
            <div className="pk-list">
              {list.map((j) => (
                <PickupCard key={j.key} j={j} inspection={inspection(j)} lang={lang} t={t} setPickup={setPickup} notify={notify} go={go} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function PickupCard({ j, inspection, lang, t, setPickup, notify, go }) {
  const [driver, setDriver] = useState(j.pk.driver ?? '');
  const next = NEXT[j.pk.status];
  const dir = directionsText(j.location, t);
  const done = j.pk.status === 'arrived';
  return (
    <article className={`card pk-card ${done ? 'pk-done' : ''}`}>
      <header className="pk-head">
        <div>
          <span className="mono">{j.ref}</span>
          <strong>{j.customer}</strong>
        </div>
        <StatusPill status={`pk-${j.pk.status}`} size="sm" />
      </header>

      <div className="pk-where">
        <Icon.pin size={22} />
        <div>
          <strong>{j.location?.area}</strong>
          {dir && <span>{dir}</span>}
          {j.location?.coords ? (
            <a href={mapLink(j.location.coords)} target="_blank" rel="noreferrer">{t('Open map pin')}</a>
          ) : (
            <span className="muted small">{t('No map pin. Call the farmer for directions.')}</span>
          )}
        </div>
      </div>

      <dl className="pk-facts">
        <div><dt>{t('Date')}</dt><dd>{fmtDate(j.date, lang, false)}</dd></div>
        <div><dt>{t('Load')}</dt><dd>{produceName(j.produce, lang, j.other)} · {j.kg ? `${j.kg} kg · ` : ''}{t('{n} crates', { n: j.crates })}</dd></div>
        {j.scan && <div><dt>{t('AI pre-check')}</dt><dd><ScanSummary scan={j.scan} compact /></dd></div>}
        {j.pk.driver && <div><dt>{t('Driver')}</dt><dd>{j.pk.driver}</dd></div>}
        {inspection && <div><dt>{t('Inspection')}</dt><dd><StatusPill status={inspection} size="sm" /></dd></div>}
      </dl>

      {!done && (
        <div className="pk-actions">
          <a className="btn btn-secondary btn-sm" href={`tel:${(j.phone ?? '').replace(/\s/g, '')}`}><Icon.phone size={18} /> {j.phone}</a>
          <span className="spacer" />
          {j.pk.status === 'scheduled' || j.pk.status === 'assigned' ? (
            <>
              <label className="sr-only" htmlFor={`drv-${j.key}`}>{t('Driver for {ref}', { ref: j.ref })}</label>
              <select id={`drv-${j.key}`} className="input select input-sm" value={driver} onChange={(e) => setDriver(e.target.value)}>
                <option value="">{t('Choose driver…')}</option>
                {DRIVERS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              {j.pk.status === 'scheduled' || driver !== j.pk.driver ? (
                <button type="button" className="btn btn-primary btn-sm" disabled={!driver} onClick={() => { setPickup(j.key, { status: 'assigned', driver }); notify(t('{driver} assigned to {ref}.', { driver, ref: j.ref })); }}>
                  {t('Assign')}
                </button>
              ) : null}
            </>
          ) : null}
          {inspection === 'pending' && j.pk.status === 'enroute' && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => go('staff-intake', { ref: j.key })}>
              <Icon.clipboard size={18} /> {t('Inspect at the farm')}
            </button>
          )}
          {next && j.pk.status !== 'scheduled' && (j.pk.status !== 'assigned' || driver === j.pk.driver) && (
            <button type="button" className="btn btn-primary btn-sm" onClick={() => { setPickup(j.key, { status: next.to }); notify(t(next.msg, { name: j.customer, ref: j.ref })); }}>
              {next.to === 'enroute' ? <Icon.truck size={18} /> : <Icon.check size={18} />} {t(next.label)}
            </button>
          )}
        </div>
      )}
      {done && (
        <div className="pk-actions">
          <span className="muted small">{t('Arrived at {time}', { time: j.pk.at })}</span>
          <span className="spacer" />
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => go('staff-intake')}>{t('Go to inspection')} <Icon.arrowRight size={18} /></button>
        </div>
      )}
    </article>
  );
}
