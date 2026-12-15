import { useEffect, useRef, useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import {
  PRODUCE, RATE, MAX_KG, CRATE_KG, addDays, fmtDate, money, crateEstimate, produceName,
  freeOn, freeFor, findLaterStart, delay, bookingCharge, pickupFee,
} from '../data';
import DeliveryFields, { DeliveryRows, deliveryErrors } from '../components/Delivery';
import ProduceScan, { ScanSummary } from '../components/ProduceScan';
import {
  LangSwitch, StatusPill, Notice, HelpCard, CallButton, NumberStepper, DatePicker, AvailabilityStrip,
  ProduceRules, Field,
} from '../components/ui';

const STEPS = ['Requirements', 'Produce details', 'Inspection', 'Storage & charges', 'Confirm'];
const SHORT = ['Requirements', 'Produce', 'Inspection', 'Storage', 'Confirm'];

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
  const Step = [StepRequirements, StepProduce, StepInspection, StepStorage, StepConfirm][r.step - 1];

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
  const { t, lang, saveDraft, notify, online, submitIntake } = useApp();
  const [errors, setErrors] = useState({});
  const [reviewing, setReviewing] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [scanOpen, setScanOpen] = useState(!!r.scan);
  const first = useRef(true);
  const locked = !!r.intakeRef;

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

  const send = async () => {
    setSending(true);
    setSendError(false);
    await delay(900);
    if (!online) {
      setSending(false);
      setSendError(true);
      return;
    }
    const ref = submitIntake(r);
    update({ intakeRef: ref });
    setSending(false);
    notify(t('Request sent. Your intake reference is {ref}.', { ref }));
    setStep(3);
  };

  if (locked) {
    return (
      <>
        <h2 className="card-title" id="step-title">{t('Tell us about your produce')}</h2>
        <Notice tone="info" title={t('Sent for inspection ({ref})', { ref: r.intakeRef })}>
          <p>{t('These details are with the facility. To change them, call the facility.')}</p>
        </Notice>
        <ReviewList r={r} />
        <Actions onBack={() => setStep(1)} onContinue={() => setStep(3)} />
      </>
    );
  }

  if (reviewing) {
    return (
      <>
        <h2 className="card-title" id="step-title">{t('Check your details')}</h2>
        <p className="muted lead">{t('The facility will use these to prepare your inspection.')}</p>
        <ReviewList r={r} onEdit={() => setReviewing(false)} />
        {sendError && (
          <Notice tone="error" role="alert" title={t('Not sent – check your connection and try again.')}>
            <p>{t('Your details are kept on this device.')}</p>
            <button type="button" className="btn btn-secondary btn-sm" onClick={send}>
              <Icon.refresh size={18} /> {t('Retry')}
            </button>
          </Notice>
        )}
        <Actions onBack={() => setReviewing(false)} onContinue={send} busy={sending} continueLabel={sending ? t('Sending…') : t('Send for inspection')} />
      </>
    );
  }

  return (
    <>
      <h2 className="card-title" id="step-title">{t('Tell us about your produce')}</h2>
      <p className="muted lead desk-only">{t('We use this to prepare inspection and reserve space.')}</p>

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

      <section className="scan-card" aria-labelledby="scan-title">
        <button type="button" className="scan-toggle" aria-expanded={scanOpen} onClick={() => setScanOpen((o) => !o)}>
          <span className="tile-icon"><Icon.scan size={24} /></span>
          <span className="scan-toggle-text">
            <strong id="scan-title">{t('Check your produce with AI')} <span className="muted">({t('optional')})</span></strong>
            <span className="muted">{r.scan ? <ScanSummary scan={r.scan} compact /> : t('Take a photo now to see if it is likely to pass inspection.')}</span>
          </span>
          <Icon.chevronRight className={scanOpen ? 'rot-90' : ''} />
        </button>
        {scanOpen && (
          <ProduceScan key={r.produce} produce={r.produce ?? 'other'} value={r.scan?.produce === (r.produce ?? 'other') ? r.scan : null} onChange={(scan) => update({ scan })} />
        )}
      </section>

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
        onContinue={() => validate() && setReviewing(true)}
      />
    </>
  );
}

function ReviewList({ r, onEdit }) {
  const { t, lang } = useApp();
  const kg = Number(r.kg);
  return (
    <>
      {onEdit && (
        <div className="review-edit-row">
          <button type="button" className="link-btn" onClick={onEdit}>{t('Edit details')}</button>
        </div>
      )}
    <dl className="review">
      <div><dt>{t('Produce')}</dt><dd>{produceName(r.produce, lang, r.other)}</dd></div>
      <div><dt>{t('Quantity')}</dt><dd>{kg} kg · {t('about {n} crates', { n: crateEstimate(kg) })}</dd></div>
      <div><dt>{r.delivery === 'pickup' ? t('Pickup date') : t('Arrival')}</dt><dd>{fmtDate(r.date, lang)}{r.delivery === 'pickup' && r.pickupSlot ? ` · ${t(r.pickupSlot)}` : ''}</dd></div>
      <DeliveryRows d={r} />
      {r.notes && <div><dt>{t('Notes')}</dt><dd>{r.notes}</dd></div>}
      {r.scan && <div><dt>{t('AI pre-check')}</dt><dd><ScanSummary scan={r.scan} compact /></dd></div>}
    </dl>
    </>
  );
}

/* ---------- Step 3: Inspection ---------- */
function StepInspection({ r, setStep }) {
  const { t, lang, intakes, applyDecision, online, startRequest, setRequest } = useApp();
  const [checking, setChecking] = useState(false);
  const [offlineMsg, setOfflineMsg] = useState(false);
  const intake = intakes.find((i) => i.ref === r.intakeRef);

  if (!intake) {
    return (
      <>
        <h2 className="card-title" id="step-title">{t('Inspection')}</h2>
        <Notice tone="warn" title={t('Send your produce details first.')} />
        <Actions onBack={() => setStep(2)} onContinue={() => setStep(2)} continueLabel={t('Go to produce details')} />
      </>
    );
  }

  const check = async () => {
    setChecking(true);
    setOfflineMsg(false);
    await delay(1100);
    setChecking(false);
    if (!online) return setOfflineMsg(true);
    if (intake.inspection === 'pending') {
      applyDecision({ ref: intake.ref, decision: 'accepted', reason: t('Firm, clean fruit at the right ripeness.'), inspector: 'Otieno', checklist: [true, true, true, true] });
    }
  };

  const s = intake.inspection;
  return (
    <>
      <div className="title-row">
        <h2 className="card-title" id="step-title">{t('Inspection')}</h2>
        <StatusPill status={s} size="lg" />
      </div>

      {s === 'pending' && (
        <>
          <p className="muted lead">
            {r.delivery === 'pickup'
              ? t('Our truck collects your produce from {area} on {date}, {slot}. Inspection happens when it reaches the facility.', { area: r.location.area, date: fmtDate(intake.date, lang), slot: t(r.pickupSlot ?? '') })
              : t('Bring your produce to the facility on {date}. Show this reference at the gate.', { date: fmtDate(intake.date, lang) })}
          </p>
          <div className="ref-box">
            <span>{t('Intake reference')}</span>
            <strong>{intake.ref}</strong>
          </div>
          <h3 className="sub-title">{t('What happens next')}</h3>
          <ol className="next-list">
            <li>{t('Staff check freshness, ripeness and damage. It takes about 15 minutes.')}</li>
            <li>{t('The result appears here. We also send an SMS.')}</li>
            <li>{t('If accepted, you choose crates and dates and confirm your booking.')}</li>
          </ol>
          {offlineMsg && (
            <Notice tone="error" role="alert" title={t('Could not check – no connection.')}>
              <p>{t('Try again when you are back online.')}</p>
            </Notice>
          )}
          <p className="proto-note">
            <Icon.info size={16} /> {t('Prototype: "Check for result" simulates staff recording Accepted. You can also record a result in the Staff view.')}
          </p>
          <Actions onBack={() => setStep(2)} onContinue={check} busy={checking} continueLabel={checking ? t('Checking…') : t('Check for result')} icon={false} />
        </>
      )}

      {s === 'accepted' && (
        <>
          <Notice tone="success" icon="check" title={t('Your produce was accepted')}>
            <p>“{intake.reason}”</p>
            <p className="muted small">{t('Inspected by {name} at {time}', { name: intake.inspector, time: intake.decidedAt })}</p>
          </Notice>
          <p className="lead">{t('Next, choose how many crates and for how long. You will see the full charge before you confirm.')}</p>
          <Actions onBack={() => setStep(2)} onContinue={() => setStep(4)} continueLabel={t('Choose storage')} />
        </>
      )}

      {s === 'refer' && (
        <>
          <Notice tone="warn" title={t('A supervisor will take a second look')}>
            <p>“{intake.reason}”</p>
            <p>{t('This usually happens the same day. We will send you an SMS.')}</p>
          </Notice>
          <div className="btn-row">
            <button type="button" className="btn btn-secondary" onClick={check} disabled={checking}>
              <Icon.refresh size={18} /> {t('Check again')}
            </button>
            <CallButton className="btn btn-secondary" />
          </div>
        </>
      )}

      {s === 'rejected' && (
        <>
          <Notice tone="error" icon="x" title={t('Your produce could not be accepted')}>
            <p>“{intake.reason}”</p>
          </Notice>
          <p className="lead">{t('You have not been charged. You can talk to staff, or start a new request with different produce.')}</p>
          <div className="btn-row">
            <CallButton className="btn btn-secondary" />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setRequest(null);
                setTimeout(startRequest, 0);
              }}
            >
              {t('Start a new request')}
            </button>
          </div>
        </>
      )}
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
  const { t, lang, capacity, intakes } = useApp();
  const intake = intakes.find((i) => i.ref === r.intakeRef);
  const estimate = crateEstimate(r.kg);

  useEffect(() => {
    if (r.crates == null || r.start == null) update({ crates: r.crates ?? estimate, start: r.start ?? r.date });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (!intake || intake.inspection !== 'accepted') {
    return (
      <>
        <h2 className="card-title" id="step-title">{t('Storage & charges')}</h2>
        <Notice tone="warn" title={t('Wait for the inspection result first.')} />
        <Actions onBack={() => setStep(3)} onContinue={() => setStep(3)} continueLabel={t('Go to inspection')} />
      </>
    );
  }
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
          <span>{t('Farm pickup')} · {r.location?.area}</span>
          <span>{money(pickupFee(r))}</span>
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
      <p className="muted small">{t('Pay at drop-off by M-Pesa or cash. The final charge is based on the days you actually store.')}</p>
    </div>
  );
}

/* ---------- Step 5: Confirm ---------- */
function StepConfirm({ r, update, setStep }) {
  const { t, lang, online, conflict, capacity, squeezeCapacity, createBooking, notify, user, setRequest, go } = useApp();
  const [status, setStatus] = useState('idle'); // idle | sending | conflict | network
  const [cancelAsk, setCancelAsk] = useState(false);
  const free = freeFor(capacity, r.start, r.days);
  const end = addDays(r.start, r.days - 1);
  const total = bookingCharge(r);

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
    const ref = createBooking(r);
    update({ bookingRef: ref, changed: [] });
    notify(t('Booking confirmed. An SMS copy of {ref} was sent to {phone}.', { ref, phone: user?.phone ?? '' }));
    window.scrollTo(0, 0);
  };

  return (
    <>
      <h2 className="card-title" id="step-title">{t('Review and confirm')}</h2>
      <p className="muted lead">{t('Nothing is booked until you press Confirm booking.')}</p>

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
        <div><dt>{t('Intake ref.')}</dt><dd className="mono">{r.intakeRef} <StatusPill status="accepted" size="sm" /></dd></div>
        <div className={r.changed.includes('crates') ? 'changed' : ''}><dt>{t('Crates')}</dt><dd>{r.crates}</dd></div>
        <div className={r.changed.includes('start') ? 'changed' : ''}>
          <dt>{t('Dates')}</dt>
          <dd>
            {fmtDate(r.start, lang, false)} – {fmtDate(end, lang)} · {t('{n} days', { n: r.days })}
          </dd>
        </div>
        <DeliveryRows d={r} />
        {r.delivery === 'pickup' && <div><dt>{t('Pickup time')}</dt><dd>{fmtDate(r.start, lang, false)} · {t(r.pickupSlot ?? '')}</dd></div>}
        <div><dt>{t('Payment')}</dt><dd>{r.delivery === 'pickup' ? t('Pay the driver or at the facility · M-Pesa or cash') : t('Pay at drop-off · M-Pesa or cash')}</dd></div>
      </dl>

      <Estimate r={r} total={total} />

      <Actions
        onBack={() => setStep(4)}
        onContinue={confirm}
        busy={status === 'sending'}
        icon={false}
        continueLabel={status === 'sending' ? t('Confirming…') : t('Confirm booking')}
      />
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
            <div><dt>{t('Payment status')}</dt><dd><StatusPill status="unpaid" size="sm" /> {t('pay at drop-off')}</dd></div>
          </dl>
          <h3 className="sub-title">{t('What happens next')}</h3>
          <ol className="next-list">
            <li>
              {b.delivery === 'pickup'
                ? t('Our truck collects your produce on {date}, {slot}. Keep reference {ref} ready.', { date: fmtDate(b.start, lang), slot: t(b.pickupSlot ?? ''), ref: b.ref })
                : t('Bring your produce on {date} with reference {ref}.', { date: fmtDate(b.start, lang), ref: b.ref })}
            </li>
            <li>{t('Need a different date? Reschedule, edit or cancel it free of charge from My bookings until drop-off day.')}</li>
            <li>{t('Staff place your crates in the cold room and tell you the bay.')}</li>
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

