import { useEffect, useRef, useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { TODAY, addDays, dkey, fmtDate, weekday, freeOn, FACILITY_TEL, PRODUCE } from '../data';

export function LangSwitch({ compact = false }) {
  const { lang, setLang, t } = useApp();
  return (
    <div className={`lang ${compact ? 'lang-compact' : ''}`} role="group" aria-label={t('Language')}>
      <Icon.globe size={compact ? 22 : 20} />
      <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
        {compact ? 'EN' : 'English'}
      </button>
      <span aria-hidden="true">|</span>
      <button type="button" aria-pressed={lang === 'sw'} onClick={() => setLang('sw')}>
        {compact ? 'SW' : 'Kiswahili'}
      </button>
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <header className="page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      <div className="page-head-right">
        {children}
        <div className="desk-only">
          <LangSwitch />
        </div>
      </div>
    </header>
  );
}

const STATUS = {
  pending: { icon: 'clock', tone: 'amber', label: 'Awaiting inspection' },
  accepted: { icon: 'check', tone: 'green', label: 'Accepted' },
  rejected: { icon: 'x', tone: 'red', label: 'Rejected' },
  refer: { icon: 'alert', tone: 'amber', label: 'Second check needed' },
  booked: { icon: 'calendar', tone: 'blue', label: 'Booked' },
  stored: { icon: 'snowflake', tone: 'blue', label: 'Stored' },
  requested: { icon: 'truck', tone: 'amber', label: 'Collection requested' },
  ready: { icon: 'box', tone: 'green', label: 'Ready for collection' },
  collected: { icon: 'check', tone: 'grey', label: 'Collected' },
  cancelled: { icon: 'x', tone: 'grey', label: 'Cancelled' },
  pickup: { icon: 'truck', tone: 'blue', label: 'Farm pickup' },
  'pk-scheduled': { icon: 'calendar', tone: 'grey', label: 'Pickup scheduled' },
  'pk-assigned': { icon: 'user', tone: 'blue', label: 'Driver assigned' },
  'pk-enroute': { icon: 'truck', tone: 'amber', label: 'Driver on the way' },
  'pk-arrived': { icon: 'check', tone: 'green', label: 'At the facility' },
  unpaid: { icon: 'info', tone: 'amber', label: 'Not paid' },
  paid: { icon: 'check', tone: 'green', label: 'Paid' },
  'fee-paid': { icon: 'shield', tone: 'blue', label: 'Booking fee paid' },
};

export function StatusPill({ status, size = 'md' }) {
  const { t } = useApp();
  const s = STATUS[status];
  if (!s) return null;
  const I = Icon[s.icon];
  return (
    <span className={`pill pill-${s.tone} pill-${size}`}>
      <I size={size === 'lg' ? 18 : 15} strokeWidth={2.2} />
      {t(s.label)}
    </span>
  );
}

export function Notice({ tone = 'info', title, children, icon, role, className = '' }) {
  const I = Icon[icon ?? { info: 'info', success: 'cloudCheck', warn: 'alert', error: 'alert' }[tone]];
  return (
    <div className={`notice notice-${tone} ${className}`} role={role}>
      <I size={22} />
      <div className="notice-body">
        {title && <strong className="notice-title">{title}</strong>}
        {children}
      </div>
    </div>
  );
}

export function CallButton({ className = 'btn btn-secondary btn-block', label }) {
  const { t } = useApp();
  return (
    <a className={className} href={FACILITY_TEL}>
      <Icon.phone size={20} />
      {label ?? t('Call the facility')}
    </a>
  );
}

export function HelpCard() {
  const { t } = useApp();
  return (
    <section className="card side-card">
      <h3 className="side-title">{t('Need help?')}</h3>
      <p className="muted">{t('Staff can finish this with you.')}</p>
      <CallButton />
    </section>
  );
}

export function NumberStepper({ value, onChange, min = 1, max = 99, id, suffix, describedBy }) {
  const { t } = useApp();
  return (
    <div className="num-stepper">
      <button type="button" aria-label={t('Decrease')} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min}>
        <Icon.minus />
      </button>
      <input
        id={id}
        inputMode="numeric"
        value={value}
        aria-describedby={describedBy}
        onChange={(e) => {
          const n = parseInt(e.target.value.replace(/\D/g, ''), 10);
          onChange(Number.isNaN(n) ? min : Math.min(max, Math.max(min, n)));
        }}
      />
      <button type="button" aria-label={t('Increase')} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max}>
        <Icon.plus />
      </button>
      {suffix && <span className="num-suffix">{suffix}</span>}
    </div>
  );
}

export function DatePicker({ value, onChange, id, disabled, days = 14, need, offset = 0, describedBy }) {
  const { capacity, lang, t } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);
  const list = Array.from({ length: days }, (_, i) => addDays(TODAY, i + offset));
  return (
    <div className="datepicker" ref={ref}>
      <button
        type="button"
        id={id}
        className="input input-btn"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={describedBy}
        disabled={disabled}
      >
        <span>{value ? fmtDate(value, lang) : t('Choose a date')}</span>
        <Icon.calendar size={22} />
      </button>
      {open && (
        <div className="dp-pop" role="dialog" aria-label={t('Choose a date')}>
          <p className="dp-head">{t('Crates free each day')}</p>
          <div className="dp-grid">
            {list.map((d) => {
              const k = dkey(d);
              const f = freeOn(capacity, k);
              const low = need && f < need;
              return (
                <button
                  type="button"
                  key={k}
                  className={`dp-day ${k === value ? 'sel' : ''} ${low ? 'low' : ''}`}
                  aria-pressed={k === value}
                  onClick={() => {
                    onChange(k);
                    setOpen(false);
                  }}
                >
                  <span className="dp-wd">{weekday(d, lang)}</span>
                  <span className="dp-d">{fmtDate(d, lang, false)}</span>
                  <span className="dp-free">{t('{n} free', { n: f })}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function AvailabilityStrip({ days = 7, need }) {
  const { capacity, lang, t } = useApp();
  return (
    <ul className="avail-strip">
      {Array.from({ length: days }, (_, i) => {
        const d = addDays(TODAY, i);
        const f = freeOn(capacity, dkey(d));
        const tone = f >= 25 ? 'good' : f >= 15 ? 'ok' : 'low';
        return (
          <li key={i} className={`avail-day avail-${need && f < need ? 'low' : tone}`}>
            <span className="avail-wd">{i === 0 ? t('Today') : weekday(d, lang)}</span>
            <span className="avail-date">{fmtDate(d, lang, false)}</span>
            <strong>{f}</strong>
            <span className="avail-label">{t('crates free')}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function ProduceRules() {
  const { lang, t } = useApp();
  return (
    <>
      <ul className="rules">
        {PRODUCE.map((p) => (
          <li key={p.id}>
            <span className={`rule-badge ${p.id === 'other' ? 'rule-ask' : ''}`}>
              {p.id === 'other' ? <Icon.phone size={16} /> : <Icon.check size={16} strokeWidth={2.4} />}
            </span>
            <div>
              <strong>{p.id === 'other' ? t('Other produce') : p[lang]}</strong>
              <span className="muted">{lang === 'sw' ? p.ruleSw : p.ruleEn}</span>
            </div>
          </li>
        ))}
      </ul>
      <div className="prep">
        <h4>{t('Before you bring produce')}</h4>
        <ol>
          <li>{t('Sort and grade it. Remove damaged or rotting pieces.')}</li>
          <li>{t('Bring it within 12 hours of harvest, in clean crates or sacks.')}</li>
          <li>{t('Arrive between 7am and 6pm. Inspection takes about 15 minutes.')}</li>
        </ol>
      </div>
    </>
  );
}

export function Field({ label, optional, htmlFor, hint, error, children }) {
  const { t } = useApp();
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={htmlFor}>
        {label} {optional && <span className="muted">({t('optional')})</span>}
      </label>
      {children}
      {error && (
        <p className="field-error" id={`${htmlFor}-err`} role="alert">
          <Icon.alert size={16} /> {error}
        </p>
      )}
      {!error && hint}
    </div>
  );
}

// Text size and contrast, for low-vision users and bright outdoor light.
export function DisplaySettings({ compact = false }) {
  const { t, textSize, setTextSize, contrast, setContrast } = useApp();
  const sizes = [
    ['normal', t('Normal')],
    ['large', t('Large')],
    ['xl', t('Extra large')],
  ];
  if (compact) {
    const next = { normal: 'large', large: 'xl', xl: 'normal' }[textSize];
    return (
      <div className="display-compact" role="group" aria-label={t('Display')}>
        <button type="button" className="tool-btn" onClick={() => setTextSize(next)} aria-label={t('Text size: {size}. Change', { size: sizes.find((x) => x[0] === textSize)[1] })}>
          <span aria-hidden="true">A<b>A</b></span>
        </button>
        <button type="button" className="tool-btn" aria-pressed={contrast === 'high'} onClick={() => setContrast(contrast === 'high' ? 'normal' : 'high')}>
          <Icon.contrast size={18} /> <span className="sr-only">{t('High contrast')}</span>
        </button>
      </div>
    );
  }
  return (
    <div className="display-settings">
      <fieldset className="field">
        <legend>{t('Text size')}</legend>
        <div className="chips">
          {sizes.map(([v, l]) => (
            <button key={v} type="button" className={`chip chip-sm ${textSize === v ? 'on' : ''}`} aria-pressed={textSize === v} onClick={() => setTextSize(v)}>
              {l}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="check">
        <input type="checkbox" checked={contrast === 'high'} onChange={(e) => setContrast(e.target.checked ? 'high' : 'normal')} />
        <span>{t('High contrast (easier to read in bright sunlight)')}</span>
      </label>
    </div>
  );
}
