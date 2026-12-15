import { useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import {
  produceName, fmtDate, addDays, money, daysStored, runningCharge, bookingCharge, delay, freeFor, shiftCapacity,
  findLaterStart, crateEstimate, TODAY, dkey, daysBetween, emptyLocation, balanceDue, feeRefundable,
} from '../data';
import { StatusPill, Notice, HelpCard, LangSwitch, NumberStepper, DatePicker, Field } from '../components/ui';
import DeliveryFields, { DeliveryRows, deliveryErrors } from '../components/Delivery';
import ProduceScan, { ScanSummary } from '../components/ProduceScan';
import MpesaPay, { PaymentRows } from '../components/Payment';

const FLOW = ['booked', 'stored', 'ready', 'collected'];
const FLOW_LABEL = { booked: 'Booked', stored: 'Stored', ready: 'Ready for collection', collected: 'Collected' };
const CANCEL_REASONS = ['My harvest is delayed', 'I sold the produce', 'I found other storage', 'The charge is too high', 'Other reason'];

// S8 My stored produce / collection, and managing a booking before drop-off.
export default function BookingDetail() {
  const { t, lang, route, bookings, go, updateBooking, notify, online, bookAgain, pickups, addPayment, intakes } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [mode, setMode] = useState(null); // null | edit | reschedule | cancel | scan | pay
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

  const cancelled = b.status === 'cancelled';
  const flowStatus = b.status === 'requested' ? 'stored' : b.status;
  const idx = FLOW.indexOf(flowStatus);
  const end = addDays(b.start, b.days - 1);
  const charge = b.status === 'booked' || cancelled ? bookingCharge(b) : runningCharge(b);
  const manageable = b.status === 'booked';
  const daysToGo = daysBetween(TODAY, b.start);
  const pk = pickups[b.intakeRef ?? b.ref];
  const intake = intakes.find((i) => i.ref === b.intakeRef);

  const requestCollection = async () => {
    setBusy(true);
    setErr(false);
    await delay(800);
    setBusy(false);
    if (!online) return setErr(true);
    updateBooking(b.ref, { status: 'requested' });
    notify(t('Collection requested. We will send an SMS when your crates are ready.'));
  };

  const close = () => {
    setMode(null);
    window.scrollTo(0, 0);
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
            {!cancelled && (
              <ol className="timeline" aria-label={t('Booking progress')}>
                {FLOW.map((s, i) => (
                  <li key={s} className={i < idx ? 'done' : i === idx ? 'current' : ''} aria-current={i === idx ? 'step' : undefined}>
                    <span className="tl-dot">{i < idx || (i === idx && s === 'collected') ? <Icon.check size={16} strokeWidth={2.8} /> : i + 1}</span>
                    <span className="tl-label">{t(FLOW_LABEL[s])}</span>
                  </li>
                ))}
              </ol>
            )}

            {b.status === 'booked' && (
              b.delivery === 'pickup' ? (
                <Notice
                  tone={pk?.status === 'enroute' ? 'warn' : 'info'}
                  icon="truck"
                  title={pk?.status === 'enroute' ? t('The driver is on the way') : pk?.status === 'arrived' ? t('Your produce has reached the facility') : t('We collect your produce on {date}', { date: fmtDate(b.start, lang) })}
                >
                  <p>{t('Our truck comes to {area} between {slot}. The driver calls you 30 minutes before arriving.', { area: b.location?.area, slot: t(b.pickupSlot ?? '') })}</p>
                  {pk?.driver && <p className="muted small">{t('Driver: {driver}', { driver: pk.driver })} · {t('updated {time}', { time: pk.at })}</p>}
                </Notice>
              ) : (
                <Notice tone="info" icon="calendar" title={t('Bring your produce on {date}', { date: fmtDate(b.start, lang) })}>
                  <p>{t('Show reference {ref} at the gate. Staff will inspect and place your crates.', { ref: b.ref })}</p>
                </Notice>
              )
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
            {cancelled && (
              <Notice tone="error" icon="x" title={t('Booking cancelled')}>
                <p>{t('Cancelled at {time}. The space was released.', { time: b.cancelledAt ?? '' })}</p>
                {(b.payments ?? []).some((p) => p.kind === 'refund') && <p>{t('Your booking fee was refunded to M-Pesa.')}</p>}
                {b.feeKept && <p>{t('The booking fee was kept because the booking was cancelled on drop-off day.')}</p>}
                {b.cancelReason && <p className="muted small">{t('Reason')}: {t(b.cancelReason)}</p>}
              </Notice>
            )}

            {mode === 'edit' && <EditPanel b={b} onDone={close} />}
            {mode === 'reschedule' && <ReschedulePanel b={b} onDone={close} />}
            {mode === 'cancel' && <CancelPanel b={b} onDone={close} />}
            {mode === 'scan' && <ScanPanel b={b} onDone={close} />}
            {mode === 'pay' && (
              <div className="panel">
                <h2 className="card-title">{t('Pay the balance')}</h2>
                <p className="muted lead">{t('Pay now so collection is quicker. Staff will see it is paid.')}</p>
                <MpesaPay
                  amount={balanceDue(b, charge)}
                  kind="balance"
                  onBack={close}
                  onPaid={(p) => {
                    addPayment(b.ref, p, { paid: true });
                    notify(t('{amount} received ({code}). {ref} is fully paid.', { amount: money(p.amount), code: p.code, ref: b.ref }));
                    close();
                  }}
                />
              </div>
            )}

            {!mode && (
              <>
                <dl className="review">
                  <div><dt>{t('Bay')}</dt><dd>{b.bay ? t('Bay {bay}', { bay: b.bay }) : cancelled ? '—' : t('Assigned at drop-off')}</dd></div>
                  <DeliveryRows d={b} />
                  {intake && (
                    <div>
                      <dt>{t('Inspection')}</dt>
                      <dd>
                        {intake.inspection === 'pending'
                          ? (b.delivery === 'pickup' ? t('By staff at your farm, at pickup') : t('By staff at drop-off'))
                          : <StatusPill status={intake.inspection} size="sm" />}
                      </dd>
                    </div>
                  )}
                  {intake?.reason && intake.inspection !== 'pending' && <div><dt>{t('Inspector note')}</dt><dd>“{intake.reason}”</dd></div>}
                  {b.delivery === 'pickup' && <div><dt>{t('Pickup time')}</dt><dd>{t(b.pickupSlot ?? '')}</dd></div>}
                  {b.notes && <div><dt>{t('Notes')}</dt><dd>{b.notes}</dd></div>}
                  {!cancelled && <div><dt>{t('Days stored')}</dt><dd>{t('{n} of {total} days', { n: daysStored(b), total: b.days })}</dd></div>}
                  <div><dt>{b.status === 'booked' || cancelled ? t('Estimated charge') : t('Charge so far')}</dt><dd>{cancelled ? <s>{money(charge)}</s> : money(charge)}</dd></div>
                  {!cancelled && (
                    <div>
                      <dt>{t('Payment')}</dt>
                      <dd><StatusPill status={b.paid ? 'paid' : (b.payments ?? []).some((p) => p.kind === 'fee') ? 'fee-paid' : 'unpaid'} size="sm" /></dd>
                    </div>
                  )}
                  <PaymentRows b={b} charge={charge} />
                  {b.scan && <div><dt>{t('AI pre-check')}</dt><dd><ScanSummary scan={b.scan} compact /></dd></div>}
                </dl>

                {manageable && (
                  <>
                    {!b.scan && daysToGo >= 0 && (
                      <button type="button" className="alert-row alert-amber" onClick={() => setMode('scan')}>
                        <Icon.scan size={22} />
                        <span><strong>{t('Check your produce before drop-off day')}</strong> · {t('A quick photo shows if it is likely to be rejected.')}</span>
                        <Icon.chevronRight />
                      </button>
                    )}
                    <h3 className="sub-title">{t('Manage booking')}</h3>
                    <p className="muted small">{t('Free to change or cancel until drop-off day.')}</p>
                    <div className="manage-grid">
                      <button type="button" className="option" onClick={() => setMode('reschedule')}>
                        <strong><Icon.calendar size={20} /> {t('Reschedule')}</strong>
                        <span>{t('Change the start date or number of days')}</span>
                      </button>
                      <button type="button" className="option" onClick={() => setMode('edit')}>
                        <strong><Icon.edit size={20} /> {t('Edit booking')}</strong>
                        <span>{t('Crates, delivery, pickup location or notes')}</span>
                      </button>
                      <button type="button" className="option" onClick={() => setMode('scan')}>
                        <strong><Icon.scan size={20} /> {b.scan ? t('Scan produce again') : t('AI produce check')}</strong>
                        <span>{t('Reduce the chance of rejection')}</span>
                      </button>
                      <button type="button" className="option option-danger" onClick={() => setMode('cancel')}>
                        <strong><Icon.trash size={20} /> {t('Cancel booking')}</strong>
                        <span>{feeRefundable(b) ? t('Booking fee refunded until the day before') : t('The booking fee is not refunded today')}</span>
                      </button>
                    </div>
                  </>
                )}

                {err && (
                  <Notice tone="error" role="alert" title={t('Not sent – check your connection and try again.')}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={requestCollection}><Icon.refresh size={18} /> {t('Retry')}</button>
                  </Notice>
                )}

                {['stored', 'requested', 'ready'].includes(b.status) && !b.paid && balanceDue(b, charge) > 0 && (
                  <div className="actions">
                    <span className="muted">{t('Balance due')}: <strong>{money(balanceDue(b, charge))}</strong></span>
                    <span className="spacer" />
                    <button type="button" className="btn btn-secondary" onClick={() => setMode('pay')}>
                      {t('Pay balance by M-Pesa')}
                    </button>
                  </div>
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

                {(cancelled || b.status === 'collected') && (
                  <div className="actions">
                    <span className="spacer" />
                    <button type="button" className="btn btn-primary btn-main" onClick={() => bookAgain(b)}>
                      <Icon.refresh size={20} /> {t('Book again')}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
        <aside className="aside">
          {manageable ? (
            <section className="card side-card">
              <h3 className="side-title">{t('Before drop-off day')}</h3>
              <ol className="next-list small">
                <li>{t('Reschedule or edit here if your harvest changes.')}</li>
                <li>{t('Scan your produce with the AI check and sort out damaged pieces.')}</li>
                <li>{t('Cancel if you no longer need the space, so another farmer can use it.')}</li>
              </ol>
            </section>
          ) : (
            <section className="card side-card">
              <h3 className="side-title">{t('How collection works')}</h3>
              <ol className="next-list small">
                <li>{t('Request collection here, or call us.')}</li>
                <li>{t('We send an SMS when your crates are ready.')}</li>
                <li>{t('Pay any balance and show your reference at the gate.')}</li>
              </ol>
            </section>
          )}
          <HelpCard />
        </aside>
      </div>
    </div>
  );
}

function PanelHead({ title, sub }) {
  return (
    <>
      <h2 className="card-title">{title}</h2>
      {sub && <p className="muted lead">{sub}</p>}
    </>
  );
}

function PanelActions({ onCancel, onSave, saveLabel, busy, disabled, danger }) {
  const { t } = useApp();
  return (
    <div className="actions">
      <button type="button" className="btn btn-secondary" onClick={onCancel}>{t('Back')}</button>
      <span className="spacer" />
      <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'} btn-main`} onClick={onSave} disabled={busy || disabled} aria-busy={busy}>
        {busy && <span className="spinner" aria-hidden="true" />}
        {saveLabel}
      </button>
    </div>
  );
}

// Shared submit: checks the connection, then applies the change or reports the space problem.
function useSubmit(onDone) {
  const { t, online, notify } = useApp();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const submit = async (apply, okMsg) => {
    setBusy(true);
    setProblem(null);
    await delay(700);
    setBusy(false);
    if (!online) return setProblem({ kind: 'network' });
    const res = apply();
    if (res && !res.ok) return setProblem({ kind: 'space', free: res.free });
    notify(okMsg);
    onDone();
  };
  const notice = problem?.kind === 'network' ? (
    <Notice tone="error" role="alert" title={t('Not sent – check your connection and try again.')}><p>{t('Your booking has not changed.')}</p></Notice>
  ) : problem?.kind === 'space' ? (
    <Notice tone="error" role="alert" title={t('Only {n} crates are free for these dates.', { n: problem.free })}><p>{t('Your booking has not changed. Try other dates or fewer crates.')}</p></Notice>
  ) : null;
  return { busy, submit, notice };
}

function ReschedulePanel({ b, onDone }) {
  const { t, lang, capacity, changeBooking, user } = useApp();
  const [start, setStart] = useState(b.start);
  const [days, setDays] = useState(b.days);
  const { busy, submit, notice } = useSubmit(onDone);
  const released = shiftCapacity(capacity, b.start, b.days, b.crates);
  const free = freeFor(released, start, days);
  const enough = free >= b.crates;
  const later = !enough && findLaterStart(released, start, days, b.crates);
  const same = start === b.start && days === b.days;
  const next = { ...b, start, days };
  const diff = bookingCharge(next) - bookingCharge(b);

  return (
    <div className="panel">
      <PanelHead title={t('Reschedule booking')} sub={t('Pick a new start date or change how long you store. Your crates stay reserved until you save.')} />
      <div className="row-2">
        <Field label={b.delivery === 'pickup' ? t('New pickup date') : t('New start date')} htmlFor="rs-start" hint={<p className="hint">{t('Collect by {date}', { date: fmtDate(addDays(start, days - 1), lang) })}</p>}>
          <DatePicker id="rs-start" value={start} onChange={setStart} need={b.crates} days={21} />
        </Field>
        <Field label={t('Number of days')} htmlFor="rs-days">
          <NumberStepper id="rs-days" value={days} min={1} max={30} onChange={setDays} />
        </Field>
      </div>
      {enough ? (
        <p className="avail-ok" role="status"><Icon.check size={20} strokeWidth={2.4} /> {t('{n} crates free for these dates', { n: free })}</p>
      ) : (
        <Notice tone="error" role="alert" title={t('Only {n} crates are free for these dates.', { n: free })}>
          {later && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setStart(later)}>
              {t('Start on {date} instead', { date: fmtDate(later, lang) })}
            </button>
          )}
        </Notice>
      )}
      <dl className="review">
        <div><dt>{t('Was')}</dt><dd>{fmtDate(b.start, lang, false)} – {fmtDate(addDays(b.start, b.days - 1), lang)} · {money(bookingCharge(b))}</dd></div>
        <div className={same ? '' : 'changed'}><dt>{t('New')}</dt><dd>{fmtDate(start, lang, false)} – {fmtDate(addDays(start, days - 1), lang)} · {money(bookingCharge(next))}</dd></div>
        {diff !== 0 && <div><dt>{t('Difference')}</dt><dd>{diff > 0 ? '+' : '−'}{money(Math.abs(diff))}</dd></div>}
      </dl>
      {notice}
      <PanelActions
        onCancel={onDone}
        busy={busy}
        disabled={!enough || same || start < dkey(TODAY)}
        saveLabel={busy ? t('Saving…') : t('Save new dates')}
        onSave={() => submit(() => changeBooking(b.ref, { start, days }), t('Booking {ref} moved to {date}. An SMS was sent to {phone}.', { ref: b.ref, date: fmtDate(start, lang), phone: user?.phone ?? '' }))}
      />
    </div>
  );
}

function EditPanel({ b, onDone }) {
  const { t, capacity, changeBooking } = useApp();
  const [form, setForm] = useState({
    crates: b.crates, notes: b.notes ?? '', delivery: b.delivery ?? 'dropoff',
    location: b.location ?? emptyLocation(), pickupSlot: b.pickupSlot ?? null,
  });
  const [errors, setErrors] = useState({});
  const { busy, submit, notice } = useSubmit(onDone);
  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  const released = shiftCapacity(capacity, b.start, b.days, b.crates);
  const free = freeFor(released, b.start, b.days);
  const next = { ...b, ...form };

  const save = () => {
    const e = deliveryErrors(form, t);
    setErrors(e);
    if (Object.keys(e).length) return;
    submit(() => changeBooking(b.ref, form), t('Booking {ref} updated.', { ref: b.ref }));
  };

  return (
    <div className="panel">
      <PanelHead title={t('Edit booking')} sub={t('Change what you are bringing and how it gets to us.')} />
      <Field label={t('Number of crates')} htmlFor="ed-crates" hint={<p className="hint">{t('{n} crates free for your dates', { n: free })}{b.kg ? ` · ${t('Your {kg} kg needs about {n} crates.', { kg: b.kg, n: crateEstimate(b.kg) })}` : ''}</p>}>
        <NumberStepper id="ed-crates" value={form.crates} min={1} max={Math.max(1, Math.min(60, free))} onChange={(crates) => update({ crates })} />
      </Field>
      <DeliveryFields value={form} onChange={update} errors={errors} setErrors={setErrors} />
      <Field label={t('Notes')} optional htmlFor="ed-notes">
        <input id="ed-notes" className="input" value={form.notes} onChange={(e) => update({ notes: e.target.value })} placeholder={t('e.g. harvested this morning')} />
      </Field>
      <div className="estimate">
        <div className="est-total">
          <span>{t('New estimated total')}<small>{t('Was {amount}', { amount: money(bookingCharge(b)) })}</small></span>
          <strong>{money(bookingCharge(next))}</strong>
        </div>
      </div>
      {notice}
      <PanelActions onCancel={onDone} busy={busy} saveLabel={busy ? t('Saving…') : t('Save changes')} onSave={save} />
    </div>
  );
}

function CancelPanel({ b, onDone }) {
  const { t, lang, cancelBooking, user } = useApp();
  const [reason, setReason] = useState(null);
  const fee = (b.payments ?? []).find((p) => p.kind === 'fee');
  const refundable = feeRefundable(b);
  const { busy, submit, notice } = useSubmit(onDone);
  return (
    <div className="panel">
      <PanelHead title={t('Cancel booking {ref}?', { ref: b.ref })} sub={t('Your {n} crates from {date} will be released for other farmers.', { n: b.crates, date: fmtDate(b.start, lang) })} />
      {fee && (refundable ? (
        <Notice tone="success" icon="shield" title={t('Your booking fee of {amount} will be refunded', { amount: money(fee.amount) })}>
          <p>{t('It goes back to M-Pesa {phone} within 24 hours.', { phone: fee.phone ?? user?.phone ?? '' })}</p>
        </Notice>
      ) : (
        <Notice tone="warn" title={t('The booking fee of {amount} is not refunded', { amount: money(fee.amount) })}>
          <p>{t('Bookings cancelled on drop-off day keep the fee, because the space was held for you. Reschedule instead to keep it.')}</p>
        </Notice>
      ))}
      <fieldset className="field">
        <legend>{t('Why are you cancelling?')} <span className="muted">({t('optional')})</span></legend>
        <div className="chips">
          {CANCEL_REASONS.map((r) => (
            <button key={r} type="button" className={`chip chip-sm ${reason === r ? 'on' : ''}`} aria-pressed={reason === r} onClick={() => setReason(reason === r ? null : r)}>
              {t(r)}
            </button>
          ))}
        </div>
      </fieldset>
      <Notice tone="info" title={t('Only need different dates?')}>
        <p>{t('You can reschedule instead and keep your inspection result.')}</p>
      </Notice>
      {notice}
      <PanelActions
        onCancel={onDone}
        danger
        busy={busy}
        saveLabel={busy ? t('Cancelling…') : t('Yes, cancel booking')}
        onSave={() => submit(() => cancelBooking(b.ref, reason), fee && refundable ? t('Booking {ref} cancelled. {amount} will be refunded to M-Pesa.', { ref: b.ref, amount: money(fee.amount) }) : t('Booking {ref} cancelled. The space was released.', { ref: b.ref }))}
      />
    </div>
  );
}

function ScanPanel({ b, onDone }) {
  const { t, updateBooking, notify } = useApp();
  const [scan, setScan] = useState(b.scan ?? null);
  return (
    <div className="panel">
      <PanelHead title={t('AI produce check')} sub={t('Photograph one open crate before drop-off day. The check looks for bruises, rot and over-ripe produce that staff would reject.')} />
      <ProduceScan produce={b.produce} value={scan} onChange={setScan} />
      <PanelActions
        onCancel={onDone}
        disabled={!scan || scan.verdict === 'retake'}
        saveLabel={t('Save result to booking')}
        onSave={() => {
          updateBooking(b.ref, { scan });
          notify(t('Pre-check saved. Staff will see it at inspection.'));
          onDone();
        }}
      />
    </div>
  );
}
