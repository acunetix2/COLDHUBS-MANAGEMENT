import { useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { produceName, fmtDate, crateEstimate, delay, nowTime } from '../data';
import { PageHeader, StatusPill, Notice } from '../components/ui';
import { DeliveryRows } from '../components/Delivery';
import { ScanSummary } from '../components/ProduceScan';

const CHECKS = ['Temperature on arrival is acceptable', 'No visible rot or damage', 'Correct ripeness for storage', 'Clean crates or sacks'];

// T1 Staff intake and inspection
export default function StaffIntake() {
  const { t, lang, intakes, route } = useApp();
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState(route.ref ?? intakes[0]?.ref);
  const norm = (s) => (s ?? '').toLowerCase().replace(/\s/g, '');
  const list = intakes.filter((i) => !q || [i.ref, i.phone, i.customer].some((v) => norm(v).includes(norm(q))));
  const current = intakes.find((i) => i.ref === selected);
  const pending = intakes.filter((i) => i.inspection === 'pending').length;

  return (
    <div className="page">
      <PageHeader title={t('Intake & inspection')} subtitle={t('{n} intakes waiting for inspection', { n: pending })} />
      <div className="staff-grid">
        <section className="card queue" aria-label={t('Intake queue')}>
          <label className="search">
            <Icon.search size={20} />
            <span className="sr-only">{t('Search by reference or phone')}</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Search by reference or phone')} />
          </label>
          {list.length === 0 && <p className="muted small pad">{t('No intake matches “{q}”.', { q })}</p>}
          <ul>
            {list.map((i) => (
              <li key={i.ref}>
                <button type="button" className={`queue-item ${i.ref === selected ? 'on' : ''}`} aria-pressed={i.ref === selected} onClick={() => setSelected(i.ref)}>
                  <span className="queue-top">
                    <span className="mono">{i.ref}</span>
                    <StatusPill status={i.inspection} size="sm" />
                  </span>
                  {i.delivery === 'pickup' && <span><StatusPill status="pickup" size="sm" /></span>}
                  <strong>{i.customer}</strong>
                  <span className="muted small">
                    {produceName(i.produce, lang, i.other)} · {i.kg} kg · {fmtDate(i.date, lang, false)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        {current ? <InspectionForm key={current.ref + current.inspection} intake={current} /> : <section className="card empty">{t('Select an intake')}</section>}
      </div>
    </div>
  );
}

function InspectionForm({ intake }) {
  const { t, lang, online, applyDecision, setQueue, notify, bookings } = useApp();
  const booking = bookings.find((b) => b.intakeRef === intake.ref);
  const decided = intake.inspection !== 'pending';
  const [editing, setEditing] = useState(!decided);
  const [checks, setChecks] = useState(intake.checklist ?? [false, false, false, false]);
  const [decision, setDecision] = useState(decided ? intake.inspection : null);
  const [reason, setReason] = useState(intake.reason ?? '');
  const [errors, setErrors] = useState({});
  const [save, setSave] = useState(null); // null | saving | saved | pending
  const needsReason = decision === 'rejected' || decision === 'refer';

  const submit = async () => {
    const e = {};
    if (!decision) e.decision = t('Choose Accept, Reject or Refer.');
    if (needsReason && !reason.trim()) e.reason = t('A reason is required. The customer will see it.');
    if (decision === 'accepted' && checks.some((c) => !c)) e.checks = t('Complete every check before accepting.');
    setErrors(e);
    if (Object.keys(e).length) return;
    const d = { ref: intake.ref, decision, reason: reason.trim() || t('Passed all checks.'), checklist: checks, inspector: 'Otieno' };
    setSave('saving');
    await delay(700);
    if (!online) {
      setQueue((q) => [...q.filter((x) => x.ref !== d.ref), d]);
      setSave('pending');
      return;
    }
    setSave('saved');
    applyDecision(d);
    notify(
      d.decision === 'rejected' && booking?.status === 'booked'
        ? t('Rejected. Booking {ref} was cancelled and the booking fee refunded. The customer has been notified.', { ref: booking.ref })
        : t('Inspection saved for {ref}. The customer has been notified.', { ref: intake.ref }),
    );
  };

  return (
    <section className="card form-card" aria-labelledby="insp-title">
      <div className="title-row">
        <h2 className="card-title" id="insp-title">
          {intake.customer} · <span className="mono">{intake.ref}</span>
        </h2>
        <StatusPill status={intake.inspection} />
      </div>
      <dl className="review review-grid">
        <div><dt>{t('Phone')}</dt><dd>{intake.phone}</dd></div>
        <div><dt>{t('Produce')}</dt><dd>{produceName(intake.produce, lang, intake.other)}</dd></div>
        <div><dt>{t('Quantity')}</dt><dd>{intake.kg} kg · {t('about {n} crates', { n: crateEstimate(intake.kg) })}</dd></div>
        <div><dt>{t('Arrival')}</dt><dd>{fmtDate(intake.date, lang)}</dd></div>
        {intake.notes && <div><dt>{t('Notes')}</dt><dd>{intake.notes}</dd></div>}
        {booking && (
          <div>
            <dt>{t('Booking')}</dt>
            <dd><span className="mono">{booking.ref}</span> · {t('{n} crates', { n: booking.crates })} <StatusPill status={booking.status} size="sm" /></dd>
          </div>
        )}
      </dl>
      {intake.delivery === 'pickup' && <PickupNotice intake={intake} />}
      {intake.scan && (
        <Notice tone={intake.scan.verdict === 'good' ? 'success' : intake.scan.verdict === 'risk' ? 'error' : 'warn'} icon="scan" title={t('Customer AI pre-check at {time}', { time: intake.scan.at ?? '' })}>
          <div className="scan-staff">
            {intake.scan.image && <img src={intake.scan.image} alt={t('Customer photo of the produce')} />}
            <div>
              <ScanSummary scan={intake.scan} compact />
              <ul className="scan-findings">{intake.scan.findings.map((f) => <li key={f}>{t(f)}</li>)}</ul>
              <p className="muted small">{t('An estimate only. Use the checklist below for the decision.')}</p>
            </div>
          </div>
        </Notice>
      )}

      {!editing ? (
        <>
          <Notice tone={intake.inspection === 'accepted' ? 'success' : intake.inspection === 'rejected' ? 'error' : 'warn'} title={t('Result recorded by {name} at {time}', { name: intake.inspector, time: intake.decidedAt ?? nowTime() })}>
            <p>“{intake.reason}”</p>
          </Notice>
          <div className="actions">
            <span className="spacer" />
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(true)}>{t('Change result')}</button>
          </div>
        </>
      ) : (
        <>
          <fieldset className={`field ${errors.checks ? 'has-error' : ''}`}>
            <legend>{t('Inspection checklist')}</legend>
            <div className="checklist">
              {CHECKS.map((c, i) => (
                <label key={c} className="check">
                  <input type="checkbox" checked={checks[i]} onChange={(e) => setChecks((arr) => arr.map((v, j) => (j === i ? e.target.checked : v)))} />
                  <span>{t(c)}</span>
                </label>
              ))}
            </div>
            {errors.checks && <p className="field-error" role="alert"><Icon.alert size={16} /> {errors.checks}</p>}
          </fieldset>

          <fieldset className={`field ${errors.decision ? 'has-error' : ''}`}>
            <legend>{t('Decision')}</legend>
            <div className="decision" role="radiogroup" aria-label={t('Decision')}>
              {[
                ['accepted', 'Accept', 'check'],
                ['rejected', 'Reject', 'x'],
                ['refer', 'Refer to supervisor', 'alert'],
              ].map(([v, label, icon]) => {
                const I = Icon[icon];
                return (
                  <button key={v} type="button" role="radio" aria-checked={decision === v} className={`dec dec-${v} ${decision === v ? 'on' : ''}`} onClick={() => setDecision(v)}>
                    <I size={20} strokeWidth={2.2} /> {t(label)}
                  </button>
                );
              })}
            </div>
            {errors.decision && <p className="field-error" role="alert"><Icon.alert size={16} /> {errors.decision}</p>}
          </fieldset>

          <div className={`field ${errors.reason ? 'has-error' : ''}`}>
            <label htmlFor="reason">
              {needsReason ? t('Reason (required – the customer will see this)') : t('Note for the customer')} {!needsReason && <span className="muted">({t('optional')})</span>}
            </label>
            <textarea id="reason" className="input" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder={needsReason ? t('e.g. Too many fruits with bruises') : t('e.g. Firm, clean fruit')} />
            {errors.reason && <p className="field-error" role="alert"><Icon.alert size={16} /> {errors.reason}</p>}
          </div>

          <div className="actions">
            <SaveState state={save} />
            <span className="spacer" />
            <button type="button" className="btn btn-primary" onClick={submit} disabled={save === 'saving'}>
              {save === 'saving' && <span className="spinner" aria-hidden="true" />}
              {t('Save inspection result')}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

function PickupNotice({ intake }) {
  const { t, lang, pickups, go } = useApp();
  const pk = pickups[intake.ref] ?? { status: 'scheduled' };
  return (
    <Notice tone={pk.status === 'arrived' ? 'success' : 'info'} icon="truck" title={t('Farm pickup · {slot}, {date}', { slot: t(intake.pickupSlot ?? ''), date: fmtDate(intake.date, lang, false) })}>
      <dl className="review review-plain">
        <DeliveryRows d={intake} />
        <div><dt>{t('Pickup status')}</dt><dd><StatusPill status={`pk-${pk.status}`} size="sm" />{pk.driver && ` ${pk.driver}`}</dd></div>
      </dl>
      {pk.status !== 'arrived' && <p className="small">{t('The driver inspects at the farm before loading. Rejected produce is not collected.')} <button type="button" className="link-btn" onClick={() => go('staff-pickups')}>{t('Open Farm pickups')}</button></p>}
    </Notice>
  );
}

function SaveState({ state }) {
  const { t } = useApp();
  if (!state) return null;
  if (state === 'saving') return <span className="save-state muted" role="status">{t('Saving…')}</span>;
  if (state === 'pending')
    return (
      <span className="save-state pending" role="status">
        <Icon.cloudOff size={18} /> {t('Pending – will send when online')}
      </span>
    );
  return (
    <span className="save-state saved" role="status">
      <Icon.cloudCheck size={18} /> {t('Saved')}
    </span>
  );
}
