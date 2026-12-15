import { useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { produceName, fmtDate, money, daysStored, runningCharge, TOTAL_CRATES, amountPaid, balanceDue } from '../data';
import { PageHeader, StatusPill, Notice } from '../components/ui';

// T2 Staff allocation and release
export default function StaffAllocation() {
  const { t, bays } = useApp();
  const [tab, setTab] = useState('allocate');
  const used = bays.reduce((s, b) => s + b.used, 0);
  const pct = Math.round((used / TOTAL_CRATES) * 100);

  return (
    <div className="page">
      <PageHeader title={t('Allocation & release')} subtitle={t('Place crates in the cold room and release produce to customers.')} />

      <section className="card capacity">
        <div className="cap-head">
          <strong>{t('Cold room capacity')}</strong>
          <span className="muted">{t('{used} of {total} crate spaces used · {free} free', { used, total: TOTAL_CRATES, free: TOTAL_CRATES - used })}</span>
        </div>
        <div className="cap-bar" role="meter" aria-valuemin={0} aria-valuemax={TOTAL_CRATES} aria-valuenow={used} aria-label={t('Cold room capacity')}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <ul className="bays">
          {bays.map((b) => (
            <li key={b.id} className={b.used >= b.size ? 'full' : ''}>
              <strong>{t('Bay {bay}', { bay: b.id })}</strong>
              <span className="muted small">{b.used >= b.size ? t('Full') : t('{n} free', { n: b.size - b.used })}</span>
              <span className="mini-bar"><span style={{ width: `${(b.used / b.size) * 100}%` }} /></span>
            </li>
          ))}
        </ul>
      </section>

      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'allocate'} className={tab === 'allocate' ? 'on' : ''} onClick={() => setTab('allocate')}>{t('Allocate crates')}</button>
        <button type="button" role="tab" aria-selected={tab === 'release'} className={tab === 'release' ? 'on' : ''} onClick={() => setTab('release')}>{t('Release produce')}</button>
      </div>
      {tab === 'allocate' ? <Allocate /> : <Release />}
    </div>
  );
}

function Allocate() {
  const { t, lang, bookings, bays, setBays, updateBooking, notify, pickups, intakes } = useApp();
  // Seed bookings have no inspection record; new bookings must pass inspection before they get a bay.
  const inspectionOf = (b) => intakes.find((i) => i.ref === b.intakeRef)?.inspection ?? 'accepted';
  const [choice, setChoice] = useState({});
  const toAllocate = bookings.filter((b) => b.status === 'booked');
  const inStore = bookings.filter((b) => ['stored', 'requested'].includes(b.status));

  const allocate = (b) => {
    const bayId = choice[b.ref];
    const bay = bays.find((x) => x.id === bayId);
    if (!bay || bay.size - bay.used < b.crates) return;
    setBays((list) => list.map((x) => (x.id === bayId ? { ...x, used: x.used + b.crates } : x)));
    updateBooking(b.ref, { status: 'stored', bay: bayId });
    notify(t('{ref}: {n} crates placed in Bay {bay}.', { ref: b.ref, n: b.crates, bay: bayId }));
  };

  return (
    <div className="stack">
      <section className="card form-card">
        <h2 className="card-title">{t('Waiting for a bay')}</h2>
        {toAllocate.length === 0 && <p className="muted">{t('Nothing to allocate.')}</p>}
        {toAllocate.map((b) => {
          const fits = bays.filter((x) => x.size - x.used >= b.crates);
          return (
            <div key={b.ref} className="alloc-row">
              <div className="alloc-info">
                <span className="mono">{b.ref}</span>
                <strong>{b.customer}</strong>
                <span className="muted small">{produceName(b.produce, lang, b.other)} · {t('{n} crates', { n: b.crates })} · {fmtDate(b.start, lang, false)}</span>
                {(b.payments ?? []).some((p) => p.kind === 'fee') && <span><StatusPill status="fee-paid" size="sm" /></span>}
                {b.delivery === 'pickup' && (
                  <span className="muted small"><StatusPill status={`pk-${pickups[b.intakeRef ?? b.ref]?.status ?? 'scheduled'}`} size="sm" /> {b.location?.area}</span>
                )}
              </div>
              <div className="alloc-act">
                <label className="sr-only" htmlFor={`bay-${b.ref}`}>{t('Bay for {ref}', { ref: b.ref })}</label>
                <select id={`bay-${b.ref}`} className="input select" value={choice[b.ref] ?? ''} onChange={(e) => setChoice((c) => ({ ...c, [b.ref]: e.target.value }))}>
                  <option value="">{t('Choose bay…')}</option>
                  {bays.map((x) => {
                    const free = x.size - x.used;
                    return (
                      <option key={x.id} value={x.id} disabled={free < b.crates}>
                        {t('Bay {bay}', { bay: x.id })} – {free < b.crates ? t('only {n} free', { n: free }) : t('{n} free', { n: free })}
                      </option>
                    );
                  })}
                </select>
                {inspectionOf(b) === 'accepted' ? (
                  <button type="button" className="btn btn-primary btn-sm" disabled={!choice[b.ref]} onClick={() => allocate(b)}>{t('Allocate')}</button>
                ) : (
                  <span className="alloc-wait"><StatusPill status={inspectionOf(b)} size="sm" /> <span className="muted small">{t('Inspect before allocating')}</span></span>
                )}
              </div>
              {fits.length === 0 && (
                <Notice tone="error" className="span-all" title={t('No bay has space for {n} crates.', { n: b.crates })}>
                  <p>{t('Allocation is blocked beyond capacity. Release produce first or contact the manager.')}</p>
                </Notice>
              )}
            </div>
          );
        })}
      </section>
      <section className="card form-card">
        <h2 className="card-title">{t('In storage')}</h2>
        {inStore.length === 0 && <p className="muted">{t('Nothing in storage.')}</p>}
        {inStore.map((b) => (
          <div key={b.ref} className="alloc-row">
            <div className="alloc-info">
              <span className="mono">{b.ref}</span>
              <strong>{b.customer}</strong>
              <span className="muted small">{produceName(b.produce, lang, b.other)} · {t('{n} crates', { n: b.crates })} · {t('Bay {bay}', { bay: b.bay })}</span>
            </div>
            <div className="alloc-act">
              <StatusPill status={b.status} size="sm" />
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => { updateBooking(b.ref, { status: 'ready' }); notify(t('{ref} marked ready. SMS sent to the customer.', { ref: b.ref })); }}>
                {t('Mark ready for collection')}
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function Release() {
  const { t, lang, bookings, setBays, updateBooking, notify } = useApp();
  const candidates = bookings.filter((b) => ['ready', 'requested', 'stored'].includes(b.status));
  const [sel, setSel] = useState(candidates[0]?.ref ?? '');
  const [typed, setTyped] = useState('');
  const b = bookings.find((x) => x.ref === sel);
  const match = b && typed.trim().toUpperCase() === b.ref;
  const mismatch = b && typed.trim().length >= b.ref.length && !match;

  const release = () => {
    if (!match) return;
    setBays((list) => list.map((x) => (x.id === b.bay ? { ...x, used: Math.max(0, x.used - b.crates) } : x)));
    updateBooking(b.ref, { status: 'collected', paid: true });
    notify(t('{ref} released to {name}.', { ref: b.ref, name: b.customer }));
    setTyped('');
    setSel('');
  };

  return (
    <div className="with-aside">
      <section className="card form-card">
        <h2 className="card-title">{t('Release summary')}</h2>
        <div className="field">
          <label htmlFor="rel-booking">{t('Booking')}</label>
          <select id="rel-booking" className="input select" value={sel} onChange={(e) => { setSel(e.target.value); setTyped(''); }}>
            <option value="">{t('Choose booking…')}</option>
            {candidates.map((c) => (
              <option key={c.ref} value={c.ref}>{c.ref} · {c.customer} · {produceName(c.produce, 'en', c.other)}</option>
            ))}
          </select>
        </div>
        {b ? (
          <>
            <dl className="review review-grid">
              <div><dt>{t('Customer')}</dt><dd>{b.customer} · {b.phone}</dd></div>
              <div><dt>{t('Produce')}</dt><dd>{produceName(b.produce, lang, b.other)} · {t('{n} crates', { n: b.crates })}</dd></div>
              <div><dt>{t('Bay')}</dt><dd>{t('Bay {bay}', { bay: b.bay })}</dd></div>
              <div><dt>{t('Stored since')}</dt><dd>{fmtDate(b.start, lang)} · {t('{n} days', { n: daysStored(b) })}</dd></div>
              <div><dt>{t('Storage charge')}</dt><dd>{money(runningCharge(b))}</dd></div>
              <div><dt>{t('Already paid')}</dt><dd>{money(amountPaid(b))}{(b.payments ?? []).map((p) => <span key={p.code ?? p.at} className="mono small"> {p.code}</span>)}</dd></div>
              <div><dt>{t('Charge due')}</dt><dd><strong>{money(b.paid ? 0 : balanceDue(b, runningCharge(b)))}</strong></dd></div>
              <div><dt>{t('Status')}</dt><dd><StatusPill status={b.status} size="sm" /></dd></div>
            </dl>
            <div className={`field ${mismatch ? 'has-error' : ''}`}>
              <label htmlFor="ref-check">{t("Type the reference on the customer's phone or SMS")}</label>
              <input id="ref-check" className="input mono" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="CS-0000" autoComplete="off" />
              {mismatch && <p className="field-error" role="alert"><Icon.alert size={16} /> {t('Reference does not match. Do not release.')}</p>}
              {match && <p className="hint hint-green"><Icon.check size={18} strokeWidth={2.4} /> {t('Reference matches.')}</p>}
            </div>
            <div className="actions">
              <span className="spacer" />
              <button type="button" className="btn btn-primary" disabled={!match} onClick={release}>{t('Confirm release')}</button>
            </div>
          </>
        ) : (
          <p className="muted">{t('Choose a booking to see its release summary.')}</p>
        )}
      </section>
      <aside className="aside">
        <section className="card side-card">
          <h3 className="side-title">{t('Before releasing')}</h3>
          <ol className="next-list small">
            <li>{t('Match the reference to the booking.')}</li>
            <li>{t('Collect payment of the charge due.')}</li>
            <li>{t('Count the crates with the customer.')}</li>
          </ol>
        </section>
      </aside>
    </div>
  );
}
