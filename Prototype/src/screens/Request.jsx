import { useEffect, useRef, useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import {
  PRODUCE, RATE, MAX_KG, CRATE_KG, addDays, fmtDate, money, crateEstimate, produceName,
  freeOn, freeFor, findLaterStart, delay, bookingCharge, pickupFee, bookingFee,
} from '../data';
import DeliveryFields, { DeliveryRows, deliveryErrors } from '../components/Delivery';
import ProduceScan, { ScanSummary } from '../components/ProduceScan';
import MpesaPay, { PaymentRows } from '../components/Payment';
import {
  LangSwitch, Notice, HelpCard, NumberStepper, DatePicker, AvailabilityStrip,
  ProduceRules, Field,
} from '../components/ui';

const STEPS = ['Requirements', 'Produce details', 'Quality check', 'Storage & charges', 'Confirm & pay'];
const SHORT = ['Requirements', 'Produce', 'Check', 'Storage', 'Pay'];

export default function Request() {
  const { t, request: r, setRequest, go, startRequest } = useApp();

  if (!r) {
    return (
      <div className="page">
        <div className="card empty">
          <Icon.filePlus size={36} />
          <h2>{t('No request in progress')}</h2>
          <button className="btn btn-primary" onClick={startRequest}>
            {t('Start storage request')} <Icon.arrowRight />
          </button>
        </div>
      </div>
    );
  }
  if (r.bookingRef) return <Confirmation />;

  const update = (patch) => setRequest((prev) => ({ ...prev, ...patch }));
  const setStep = (step) => {
    update({ step });
    window.scrollTo(0, 0);
  };
  const Step = [StepRequirements, StepProduce, StepQualityCheck, StepStorage, StepConfirm][r.step - 1];

  return (
    <div className="page page-flow">
      <header className="page-head desk-only">
        <div>
          <h1>{t('New storage request')}</h1>
          <p className="page-sub">
            {t('Step {n} of 5', { n: r.step })} · {t(STEPS[r.step - 1])}
          </p>
        </div>
        <LangSwitch />
      </header>

      <div className="mob-only mob-steptop">
        <button type="button" className="link-btn muted" onClick={() => (r.step > 1 ? setStep(r.step - 1) : go('home'))}>
          <Icon.arrowLeft /> {t('Back')}
        </button>
        <span className="muted">{t('Step {n} of 5', { n: r.step })}</span>
      </div>
      <h1 className="mob-only mob-h1">{t(STEPS[r.step - 1])}</h1>

      <Stepper step={r.step} onJump={setStep} />

      <div className="with-aside">
        <section className="card form-card" aria-labelledby="step-title">
          <Step r={r} update={update} setStep={setStep} />
        </section>
        <RequestAside r={r} />
      </div>
    </div>
  );
}

function Stepper({ step, onJump }) {
  const { t } = useApp();
  return (
    <>
      <nav className="card stepper desk-only" aria-label={t('Progress')}>
        <ol>
          {STEPS.map((s, i) => {
            const n = i + 1;
            const state = n < step ? 'done' : n === step ? 'current' : 'todo';
            return (
              <li key={s} className={`st st-${state}`}>
                <button type="button" disabled={state !== 'done'} onClick={() => onJump(n)} aria-current={state === 'current' ? 'step' : undefined}>
                  <span className="st-dot">{state === 'done' ? <Icon.check size={20} strokeWidth={2.6} /> : n}</span>
                  <span className="st-label">
                    {t(s)}
                    {state === 'done' && <span className="sr-only"> ({t('completed')})</span>}
                  </span>
                </button>
                {n < 5 && <span className={`st-line ${n < step ? 'done' : ''}`} aria-hidden="true" />}
              </li>
            );
          })}
        </ol>
      </nav>
      <div className="mob-only mob-stepper" aria-label={t('Step {n} of 5', { n: step })}>
        <div className="bars" aria-hidden="true">
          {STEPS.map((s, i) => (
            <span key={s} className={i < step ? 'on' : ''} />
          ))}
        </div>
        <p className="bar-labels">
          {SHORT.map((s, i) => (
            <span key={s} className={i + 1 === step ? 'cur' : ''}>
              {i > 0 && ' · '}
              {t(s)}
              {i + 1 < step && ' ✓'}
            </span>
          ))}
        </p>
      </div>
    </>
  );
}

function SaveStatus({ r, compact }) {
  const { t, capacity } = useApp();
  if (compact) {
    const free = freeOn(capacity, r.date);
    return (
      <div className={`save-pill ${r.savedOffline ? 'pending' : ''}`} role="status">
        {r.savedOffline ? <Icon.cloudOff size={20} /> : <Icon.cloudCheck size={20} />}
        <span>
          {r.savedAt ? (r.savedOffline ? t('Saved on this phone') : t('Draft saved')) : t('Not saved yet')}
          {r.step <= 2 && ` · ${t('{n} crates free that day', { n: free })}`}
        </span>
      </div>
    );
  }
  return (
    <section className={`card side-card save-card ${r.savedOffline ? 'pending' : ''}`} role="status">
      {r.savedOffline ? <Icon.cloudOff size={24} /> : <Icon.cloudCheck size={24} />}
      <div>
        <strong>{r.savedAt ? (r.savedOffline ? t('Saved on this device') : t('Draft saved')) : t('Not saved yet')}</strong>
        <span className="muted">
          {r.savedAt
            ? r.savedOffline
              ? `${r.savedAt} · ${t('will sync when you are back online')}`
              : `${r.savedAt} · ${t('safe if your connection drops')}`
            : t('We save as you type')}
        </span>
      </div>
    </section>
  );
}

function RequestAside({ r }) {
  const { t, lang, capacity } = useApp();
  const kg = Number(r.kg);
  const free = freeOn(capacity, r.date);
  const crates = r.crates ?? (kg > 0 ? crateEstimate(kg) : null);
  return (
    <aside className="aside desk-only" aria-label={t('Your request')}>
      <section className="card side-card">
        <h3 className="side-title">{t('Your request')}</h3>
        <dl className="kv">
          <div>
            <dt>{t('Produce')}</dt>
            <dd>{r.produce ? produceName(r.produce, lang, r.other) : '—'}</dd>
          </div>
          <div>
            <dt>{t('Quantity')}</dt>
            <dd>{kg > 0 ? `${kg} kg · ${t('{n} crates', { n: crates })}` : '—'}</dd>
          </div>
          <div>
            <dt>{r.delivery === 'pickup' ? t('Pickup') : t('Arrival')}</dt>
            <dd>{fmtDate(r.date, lang)}</dd>
          </div>
          <div>
            <dt>{t('Delivery')}</dt>
            <dd>{r.delivery === 'pickup' ? t('Farm pickup') : t('Drop-off')}</dd>
          </div>
          {r.scan?.score != null && (
            <div>
              <dt>{t('AI pre-check')}</dt>
              <dd>{r.scan.score}/100</dd>
            </div>
          )}
          {r.step <= 3 ? (
            <div>
              <dt>{t('Crates free that day')}</dt>
              <dd>
                <span className={`chip-free ${crates && free < crates ? 'low' : ''}`}>{t('{n} free', { n: free })}</span>
              </dd>
            </div>
          ) : (
            <div>
              <dt>{t('Estimate')}</dt>
              <dd>{money(bookingCharge({ ...r, crates: r.crates ?? 0 }))}</dd>
            </div>
          )}
          {r.intakeRef && (
            <div>
              <dt>{t('Intake ref.')}</dt>
              <dd className="mono">{r.intakeRef}</dd>
            </div>
          )}
        </dl>
      </section>
      <SaveStatus r={r} />
      <HelpCard />
    </aside>
  );
}

function Actions({ onBack, onSave, onContinue, continueLabel, busy, disabled, icon = true }) {
  const { t } = useApp();
  return (
    <div className="actions">
      {onBack && (
        <button type="button" className="btn btn-secondary hide-mobile" onClick={onBack}>
          <Icon.arrowLeft /> {t('Back')}
        </button>
      )}
      <span className="spacer" />
      {onSave && (
        <button type="button" className="btn btn-secondary hide-mobile" onClick={onSave}>
          {t('Save draft')}
        </button>
      )}
      <button type="button" className="btn btn-primary btn-main" onClick={onContinue} disabled={busy || disabled} aria-busy={busy}>
        {busy ? <span className="spinner" aria-hidden="true" /> : null}
        {continueLabel ?? t('Continue')}
        {!busy && icon && <Icon.arrowRight />}
      </button>
    </div>
  );
}

/* ---------- Step 1: Requirements ---------- */
function StepRequirements({ setStep }) {
  const { t, go } = useApp();
  return (
    <>
      <h2 className="card-title" id="step-title">{t('Before you start')}</h2>
      <p className="muted lead">{t('Check that we accept your produce and how to prepare it.')}</p>
      <h3 className="sub-title">{t('Produce we accept')}</h3>
      <ProduceRules />
      <div className="facts">
        <div><Icon.box size={22} /><span><strong>20 kg</strong> {t('per crate')}</span></div>
        <div><Icon.snowflake size={22} /><span><strong>{money(RATE)}</strong> {t('per crate per day')}</span></div>
        <div><Icon.clock size={22} /><span><strong>15 min</strong> {t('inspection at drop-off')}</span></div>
      </div>
      <h3 className="sub-title">{t('Crates free this week')}</h3>
      <AvailabilityStrip days={7} />
      <Actions onBack={() => go('home')} onContinue={() => setStep(2)} continueLabel={t('I understand, continue')} />
    </>
  );
}

/* ---------- Step 2: Produce details (matches the chosen mock-up) ---------- */
function StepProduce({ r, update, setStep }) {
  const { t, lang, saveDraft, notify, online } = useApp();
  const [errors, setErrors] = useState({});
  const first = useRef(true);

  // Autosave while typing (requirement R24: show saved / pending state).
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const id = setTimeout(saveDraft, 700);
    return () => clearTimeout(id);
  }, [r.produce, r.other, r.kg, r.date, r.notes, r.delivery, r.location, r.pickupSlot, saveDraft]);

  const kg = Number(r.kg);
  const validKg = r.kg !== '' && kg > 0 && kg <= MAX_KG;

  const validate = () => {
    const e = {};
    if (!r.produce) e.produce = t('Choose the type of produce.');
    if (r.produce === 'other' && !r.other.trim()) e.other = t('Tell us which produce you want to store.');
    if (r.kg === '' || !(kg > 0)) e.kg = t('Enter the quantity in kg, for example 300.');
    else if (kg > MAX_KG) e.kg = t('More than {max} kg must be arranged with the facility. Please call us.', { max: MAX_KG.toLocaleString() });
    if (!r.date) e.date = t('Choose when you will bring the produce.');
    Object.assign(e, deliveryErrors(r, t));
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  return (
    <>
      <h2 className="card-title" id="step-title">{t('Tell us about your produce')}</h2>
      <p className="muted lead desk-only">{t('We use this to reserve space and plan your drop-off or pickup.')}</p>

      <fieldset className={`field ${errors.produce ? 'has-error' : ''}`}>
        <legend>{t('Produce type')}</legend>
        <div className="chips" role="radiogroup" aria-label={t('Produce type')}>
          {PRODUCE.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={r.produce === p.id}
              className={`chip ${r.produce === p.id ? 'on' : ''} ${p.id === 'beans' ? 'hide-xs' : ''}`}
              onClick={() => {
                update({ produce: p.id });
                setErrors((e) => ({ ...e, produce: undefined }));
              }}
            >
              {p[lang]}
            </button>
          ))}
        </div>
        {errors.produce && <p className="field-error" role="alert"><Icon.alert size={16} /> {errors.produce}</p>}
      </fieldset>

      {r.produce === 'other' && (
        <Field label={t('Which produce?')} htmlFor="other" error={errors.other} hint={<p className="hint">{t('We will check that we can store it at the right temperature.')}</p>}>
          <input id="other" className="input" value={r.other} onChange={(e) => update({ other: e.target.value })} placeholder={t('e.g. passion fruit')} />
        </Field>
      )}

      <div className="row-2">
        <Field
          label={t('Quantity (kg)')}
          htmlFor="kg"
          error={errors.kg}
          hint={
            validKg ? (
              <p className="hint hint-amber" id="kg-hint">
                <Icon.box size={20} /> {t('About {n} crates of {kg} kg', { n: crateEstimate(kg), kg: CRATE_KG })}
              </p>
            ) : (
              <p className="hint" id="kg-hint">{t('We work out the number of crates for you.')}</p>
            )
          }
        >
          <input
            id="kg"
            className="input"
            inputMode="decimal"
            placeholder="300"
            value={r.kg}
            aria-invalid={!!errors.kg}
            aria-describedby={errors.kg ? 'kg-err' : 'kg-hint'}
            onChange={(e) => {
              update({ kg: e.target.value.replace(/[^\d.]/g, ''), crates: null });
              setErrors((x) => ({ ...x, kg: undefined }));
            }}
          />
        </Field>
        <Field label={r.delivery === 'pickup' ? t('Pickup date') : t('Expected arrival date')} htmlFor="date" error={errors.date}>
          <DatePicker id="date" value={r.date} onChange={(date) => update({ date, start: null })} need={validKg ? crateEstimate(kg) : undefined} />
        </Field>
      </div>

      <Field label={t('Notes')} optional htmlFor="notes">
        <input id="notes" className="input" value={r.notes} onChange={(e) => update({ notes: e.target.value })} placeholder={t('e.g. harvested this morning')} />
      </Field>

      <DeliveryFields value={r} onChange={update} errors={errors} setErrors={setErrors} />

      <div className="mob-only">
        <SaveStatus r={r} compact />
        <a className="help-link" href="tel:+254700123456">
          <Icon.phone size={20} /> {t('Need help? Call the facility')}
        </a>
      </div>

      <Actions
        onBack={() => setStep(1)}
        onSave={() => {
          saveDraft();
          notify(online ? t('Draft saved.') : t('Saved on this device. It will sync when you are back online.'), online ? 'success' : 'warn');
        }}
        onContinue={() => validate() && setStep(3)}
      />
    </>
  );
}

/* ---------- Step 3: Quality check (optional AI scan; staff inspect at drop-off or pickup) ---------- */
function StepQualityCheck({ r, update, setStep }) {
  const { t } = useApp();
  const type = r.produce ?? 'other';
  const scan = r.scan?.produce === type ? r.scan : null;
  return (
    <>
      <h2 className="card-title" id="step-title">{t('Check your produce')} <span className="muted">({t('optional')})</span></h2>
      <p className="muted lead">
        {r.delivery === 'pickup'
          ? t('Staff inspect your produce at your farm when the truck collects it. Rejected produce is not taken.')
          : t('Staff inspect your produce when you drop it off. It takes about 15 minutes.')}
      </p>
      <div className="facts facts-2">
        <div><Icon.scan size={22} /><span>{t('Take a photo of one open crate. The AI check shows if staff are likely to reject it, so you can sort it at home first.')}</span></div>
        <div><Icon.shield size={22} /><span>{t('If staff cannot accept your produce, the booking is cancelled and your booking fee is refunded.')}</span></div>
      </div>
      <ProduceScan key={type} produce={type} value={scan} onChange={(v) => update({ scan: v })} />
      {scan?.verdict === 'risk' && (
        <Notice tone="warn" title={t('You can still book, but this produce may be rejected.')}>
          <p>{t('Sort out damaged pieces and scan again, or call the facility for advice.')}</p>
        </Notice>
      )}
      <Actions
        onBack={() => setStep(2)}
        onContinue={() => setStep(4)}
        continueLabel={scan && scan.verdict !== 'retake' ? t('Continue') : t('Skip and continue')}
      />
    </>
  );
}

/* ---------- Capacity problem + recovery (shared by steps 4 and 5) ---------- */
function CapacityProblem({ r, free, title, onPick }) {
  const { t, lang, capacity } = useApp();
  const crates = r.crates;
  const start = r.start;
  const later = findLaterStart(capacity, start, r.days, crates);
  return (
    <Notice tone="error" role="alert" title={title}>
      <p>{t('Your details are kept. Choose one of these options:')}</p>
      <div className="options">
        {free > 0 && (
          <button type="button" className="option" onClick={() => onPick({ crates: free }, 'crates')}>
            <strong>{t('Book {n} crates now', { n: free })}</strong>
            <span>{t('Same dates')} · {money(free * r.days * RATE)}</span>
          </button>
        )}
        {later && (
          <button type="button" className="option" onClick={() => onPick({ start: later }, 'start')}>
            <strong>{t('Start on {date} instead', { date: fmtDate(later, lang) })}</strong>
            <span>{t('{n} crates free from then', { n: freeFor(capacity, later, r.days) })}</span>
          </button>
        )}
        <a className="option" href="tel:+254700123456">
          <strong><Icon.phone size={18} /> {t('Call the facility')}</strong>
          <span>{t('Staff can find space with you')}</span>
        </a>
      </div>
    </Notice>
  );
}

/* ---------- Step 4: Storage & charges ---------- */
function StepStorage({ r, update, setStep }) {
  const { t, lang, capacity } = useApp();
  const estimate = crateEstimate(r.kg);

  useEffect(() => {
    if (r.crates == null || r.start == null) update({ crates: r.crates ?? estimate, start: r.start ?? r.date });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (r.crates == null || r.start == null) return null;

  const free = freeFor(capacity, r.start, r.days);
  const enough = free >= r.crates;
  const end = addDays(r.start, r.days - 1);
  const total = bookingCharge(r);
  const pick = (patch, field) => update({ ...patch, changed: [field] });

  return (
    <>
      <h2 className="card-title" id="step-title">{t('Choose storage')}</h2>
      <p className="muted lead">{t('Pick how many crates and for how long. You only pay for what you book.')}</p>

      <div className="row-2">
        <Field label={t('Number of crates')} htmlFor="crates" hint={<p className="hint" id="crates-hint">{t('Your {kg} kg needs about {n} crates.', { kg: r.kg, n: estimate })}</p>}>
          <div className={r.changed.includes('crates') ? 'changed' : ''}>
            <NumberStepper id="crates" value={r.crates} min={1} max={60} onChange={(crates) => update({ crates, changed: [] })} describedBy="crates-hint" />
          </div>
        </Field>
        <Field label={t('Number of days')} htmlFor="days">
          <NumberStepper id="days" value={r.days} min={1} max={30} onChange={(days) => update({ days, changed: [] })} />
          <div className="quick">
            {[3, 7, 14].map((d) => (
              <button key={d} type="button" className={`chip chip-sm ${r.days === d ? 'on' : ''}`} aria-pressed={r.days === d} onClick={() => update({ days: d, changed: [] })}>
                {t('{n} days', { n: d })}
              </button>
            ))}
          </div>
        </Field>
      </div>

      <Field label={t('Start date')} htmlFor="start" hint={<p className="hint">{t('Collect by {date}', { date: fmtDate(end, lang) })}</p>}>
        <div className={r.changed.includes('start') ? 'changed' : ''}>
          <DatePicker id="start" value={r.start} onChange={(start) => update({ start, changed: [] })} need={r.crates} />
        </div>
      </Field>

      {enough ? (
        <p className="avail-ok" role="status">
          <Icon.check size={20} strokeWidth={2.4} /> {t('{n} crates free for these dates', { n: free })}
        </p>
      ) : (
        <CapacityProblem r={r} free={free} title={t('Only {n} crates are free for these dates.', { n: free })} onPick={pick} />
      )}

      <Estimate r={r} total={total} />

      <Actions onBack={() => setStep(3)} onContinue={() => setStep(5)} disabled={!enough} continueLabel={t('Review booking')} />
    </>
  );
}

function Estimate({ r, total }) {
  const { t } = useApp();
  return (
    <div className="estimate" aria-label={t('Itemised estimate')}>
      <div className="est-row">
        <span>{t('Crates')}</span>
        <span className={r.changed.includes('crates') ? 'changed' : ''}>{r.crates}</span>
      </div>
      <div className="est-row">
        <span>{t('Days')}</span>
        <span>{r.days}</span>
      </div>
      <div className="est-row">
        <span>{t('Rate')}</span>
        <span>{t('{rate} per crate per day', { rate: money(RATE) })}</span>
      </div>
      {r.delivery === 'pickup' && (
        <div className="est-row">
          <span>{t('Estimated transport cost')} · {r.location?.area}</span>
          <span>{money(pickupFee(r))} · {t('per trip')}</span>
        </div>
      )}
      <div className="est-total">
        <span>
          {t('Estimated total')}
          <small>
            {r.crates} × {r.days} × {money(RATE)}
            {r.delivery === 'pickup' ? ` + ${money(pickupFee(r))}` : ''}
          </small>
        </span>
        <strong className={r.changed.length ? 'changed' : ''}>{money(total)}</strong>
      </div>
      <div className="est-row est-split">
        <span>{t('Booking fee, paid now')}</span>
        <span>{money(bookingFee(r))}</span>
      </div>
      <div className="est-row est-split">
        <span>{t('Balance, paid at drop-off')}</span>
        <span>{money(Math.max(0, total - bookingFee(r)))}</span>
      </div>
      <p className="muted small">{t('The final charge is based on the days you actually store.')}</p>
    </div>
  );
}

/* ---------- Step 5: Confirm ---------- */
function StepConfirm({ r, update, setStep }) {
  const { t, lang, online, conflict, capacity, squeezeCapacity, createBooking, submitIntake, notify, user, setRequest, go } = useApp();
  const [status, setStatus] = useState('idle'); // idle | sending | paying | conflict | network
  const [cancelAsk, setCancelAsk] = useState(false);
  const free = freeFor(capacity, r.start, r.days);
  const end = addDays(r.start, r.days - 1);
  const total = bookingCharge(r);
  const fee = bookingFee(r);

  // Check the space is still free before asking for money; create the booking only once the fee is paid.
  const confirm = async () => {
    setStatus('sending');
    await delay(1000);
    if (!online) return setStatus('network');
    if (conflict && !r.conflictShown) {
      squeezeCapacity(r.start, r.days, Math.max(1, Math.min(10, r.crates - 5)));
      update({ conflictShown: true });
      return setStatus('conflict');
    }
    if (freeFor(capacity, r.start, r.days) < r.crates) return setStatus('conflict');
    setStatus('paying');
  };

  const paid = (payment) => {
    // The booking also opens the inspection record staff complete at drop-off or at pickup.
    const intakeRef = submitIntake({ ...r, date: r.start });
    const ref = createBooking({ ...r, intakeRef }, payment);
    update({ bookingRef: ref, changed: [] });
    notify(t('Booking confirmed. {amount} received ({code}). An SMS copy of {ref} was sent to {phone}.', { amount: money(payment.amount), code: payment.code, ref, phone: user?.phone ?? '' }));
    window.scrollTo(0, 0);
  };

  return (
    <>
      <h2 className="card-title" id="step-title">{t('Review and confirm')}</h2>
      <p className="muted lead">{t('Your space is booked once the booking fee is paid.')}</p>

      {status === 'conflict' && (
        <CapacityProblem
          r={r}
          free={free}
          title={t('Only {n} crates are free for these dates. Your booking has not been made.', { n: free })}
          onPick={(patch, field) => {
            update({ ...patch, changed: [field] });
            setStatus('idle');
          }}
        />
      )}
      {status === 'network' && (
        <Notice tone="error" role="alert" title={t('Not sent – check your connection and try again.')}>
          <p>{t('Your booking has not been made. Your details are kept.')}</p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={confirm}>
            <Icon.refresh size={18} /> {t('Retry')}
          </button>
        </Notice>
      )}
      {r.changed.length > 0 && status === 'idle' && (
        <Notice tone="info" title={t('Updated – check the highlighted details, then confirm again.')} />
      )}

      <div className="review-edit-row">
        <button type="button" className="link-btn" onClick={() => setStep(4)}>{t('Edit storage')}</button>
      </div>
      <dl className="review">
        <div><dt>{t('Produce')}</dt><dd>{produceName(r.produce, lang, r.other)} · {r.kg} kg</dd></div>
        <div><dt>{t('Inspection')}</dt><dd>{r.delivery === 'pickup' ? t('By staff at your farm, at pickup') : t('By staff at drop-off')}</dd></div>
        {r.scan && <div><dt>{t('AI pre-check')}</dt><dd><ScanSummary scan={r.scan} compact /></dd></div>}
        <div className={r.changed.includes('crates') ? 'changed' : ''}><dt>{t('Crates')}</dt><dd>{r.crates}</dd></div>
        <div className={r.changed.includes('start') ? 'changed' : ''}>
          <dt>{t('Dates')}</dt>
          <dd>
            {fmtDate(r.start, lang, false)} – {fmtDate(end, lang)} · {t('{n} days', { n: r.days })}
          </dd>
        </div>
        <DeliveryRows d={r} />
        {r.delivery === 'pickup' && <div><dt>{t('Pickup time')}</dt><dd>{fmtDate(r.start, lang, false)} · {t(r.pickupSlot ?? '')}</dd></div>}
      </dl>

      <Estimate r={r} total={total} />

      <section className="fee-box" aria-labelledby="fee-title">
        <h3 id="fee-title"><Icon.shield size={20} /> {t('Booking fee: {amount}', { amount: money(fee) })}</h3>
        <ul>
          <li>{t('Pay it now by M-Pesa to hold your crates. It is part of the total, not an extra charge.')}</li>
          <li>{t('Pay the balance of {amount} at drop-off, by M-Pesa or cash.', { amount: money(Math.max(0, total - fee)) })}</li>
          <li>{t('Cancel at least one day before drop-off and we refund the fee. If you cancel on the day or do not come, the fee is kept.')}</li>
        </ul>
      </section>

      {status === 'paying' ? (
        <MpesaPay amount={fee} payLabel={t('Pay booking fee')} onPaid={paid} onBack={() => setStatus('idle')} />
      ) : (
        <Actions
          onBack={() => setStep(4)}
          onContinue={confirm}
          busy={status === 'sending'}
          icon={false}
          continueLabel={status === 'sending' ? t('Checking space…') : t('Pay {amount} and confirm', { amount: money(fee) })}
        />
      )}
      <div className="cancel-row">
        {!cancelAsk ? (
          <button type="button" className="link-btn muted" onClick={() => setCancelAsk(true)}>
            {t('Cancel request')}
          </button>
        ) : (
          <div className="cancel-ask" role="alert">
            <span>{t('Cancel this request? Nothing has been booked.')}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCancelAsk(false)}>{t('Keep request')}</button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                setRequest(null);
                go('home');
                notify(t('Request cancelled.'));
              }}
            >
              {t('Yes, cancel')}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- S7: Booking confirmation ---------- */
function Confirmation() {
  const { t, lang, request: r, bookings, go, user, setRequest } = useApp();
  const b = bookings.find((x) => x.ref === r.bookingRef);
  if (!b) return null;
  const end = addDays(b.start, b.days - 1);
  const done = (to) => {
    setRequest(null);
    go(to, to === 'booking' ? { ref: b.ref } : {});
  };
  return (
    <div className="page">
      <div className="confirm-wrap">
        <section className="card confirm-card" aria-labelledby="conf-title">
          <span className="success-badge"><Icon.check size={40} strokeWidth={2.6} /></span>
          <h1 id="conf-title">{t('Booking confirmed')}</h1>
          <p className="muted lead">{t('Your space is reserved. Show this reference when you arrive.')}</p>
          <div className="ref-box ref-box-lg">
            <span>{t('Booking reference')}</span>
            <strong>{b.ref}</strong>
          </div>
          <dl className="review">
            <div><dt>{t('Produce')}</dt><dd>{produceName(b.produce, lang, b.other)} · {b.kg} kg</dd></div>
            <div><dt>{t('Crates')}</dt><dd>{b.crates}</dd></div>
            <div><dt>{t('Dates')}</dt><dd>{fmtDate(b.start, lang, false)} – {fmtDate(end, lang)}</dd></div>
            <DeliveryRows d={b} />
            <div><dt>{t('Estimated charge')}</dt><dd>{money(b.amount)}</dd></div>
            <PaymentRows b={b} charge={b.amount} />
          </dl>
          <h3 className="sub-title">{t('What happens next')}</h3>
          <ol className="next-list">
            <li>
              {b.delivery === 'pickup'
                ? t('Our truck collects your produce on {date}, {slot}. Keep reference {ref} ready.', { date: fmtDate(b.start, lang), slot: t(b.pickupSlot ?? ''), ref: b.ref })
                : t('Bring your produce on {date} with reference {ref}.', { date: fmtDate(b.start, lang), ref: b.ref })}
            </li>
            <li>
              {b.delivery === 'pickup'
                ? t('Staff inspect your produce at your farm before loading it (about 15 minutes).')
                : t('Staff inspect your produce at drop-off (about 15 minutes).')}{' '}
              {t('If it cannot be accepted, the booking is cancelled and the booking fee refunded.')}
            </li>
            <li>{t('Staff place your crates in the cold room and tell you the bay.')}</li>
            <li>{t('Need a different date? Reschedule or edit it from My bookings. Cancel at least a day before drop-off to get the booking fee back.')}</li>
            <li>{t('Track everything under My bookings. We send an SMS when it is ready to collect.')}</li>
          </ol>
          <p className="sms-note">
            <Icon.message size={18} /> {t('A copy of your reference was sent by SMS to {phone} as a backup.', { phone: user?.phone ?? '' })}
          </p>
          <div className="btn-row center">
            <button type="button" className="btn btn-primary" onClick={() => done('bookings')}>
              {t('Go to My bookings')} <Icon.arrowRight />
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => done('home')}>
              {t('Back to home')}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

