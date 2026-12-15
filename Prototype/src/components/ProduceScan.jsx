import { useRef, useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { PRODUCE, nowTime } from '../data';
import { analyseImage, sampleImage } from '../scan';
import { Notice } from './ui';

const VERDICT = {
  good: { tone: 'success', icon: 'check', title: 'Likely to pass inspection' },
  check: { tone: 'warn', icon: 'alert', title: 'Sort before you bring it' },
  risk: { tone: 'error', icon: 'x', title: 'High chance of rejection' },
  retake: { tone: 'info', icon: 'info', title: 'Take the photo again' },
};

const TIPS = {
  good: ['Keep the produce in the shade until drop-off.', 'Bring it within 12 hours of harvest.'],
  check: ['Take out pieces with bruises, cuts or soft spots.', 'Scan the sorted crate again before drop-off.'],
  risk: ['Sort out damaged and very ripe pieces, then scan again.', 'If most of the crate is affected, sell it fresh instead of storing it.', 'Call the facility if you are unsure.'],
  retake: [],
};

export function ScanSummary({ scan, compact }) {
  const { t } = useApp();
  if (!scan) return null;
  const v = VERDICT[scan.verdict];
  const tone = { success: 'green', warn: 'amber', error: 'red', info: 'grey' }[v.tone];
  const I = Icon[v.icon];
  return (
    <span className={`pill pill-${tone} pill-${compact ? 'sm' : 'md'}`}>
      <I size={15} strokeWidth={2.2} />
      {scan.score != null ? `${scan.score}/100 · ` : ''}
      {t(v.title)}
    </span>
  );
}

// Farmers photograph a crate before drop-off day and get a quick quality estimate,
// so they can sort out bad pieces at home instead of being rejected at the gate.
export default function ProduceScan({ produce, value, onChange, choose = false }) {
  const { t, lang } = useApp();
  const [kind, setKind] = useState(produce ?? 'mangoes');
  const [img, setImg] = useState(value?.image ?? null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const fileRef = useRef(null);
  const type = produce ?? kind;
  const scan = value;

  const run = async (src) => {
    setImg(src);
    setBusy(true);
    setFailed(false);
    try {
      const [result] = await Promise.all([analyseImage(src, type), new Promise((r) => setTimeout(r, 900))]);
      onChange({ ...result, image: src, produce: type, at: nowTime() });
    } catch {
      setFailed(true);
      onChange(null);
    } finally {
      setBusy(false);
    }
  };

  const onFile = (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => run(reader.result);
    reader.readAsDataURL(f);
  };

  const v = scan && VERDICT[scan.verdict];

  return (
    <div className="scan">
      {choose && (
        <fieldset className="field">
          <legend>{t('Produce type')}</legend>
          <div className="chips">
            {PRODUCE.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`chip chip-sm ${kind === p.id ? 'on' : ''}`}
                aria-pressed={kind === p.id}
                onClick={() => {
                  setKind(p.id);
                  onChange(null);
                  setImg(null);
                }}
              >
                {p[lang]}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="scan-body">
        <div className={`scan-frame ${img ? 'has-img' : ''}`}>
          {img ? <img src={img} alt={t('Photo of your produce')} /> : (
            <span className="scan-empty">
              <Icon.camera size={40} />
              <span>{t('Photo of one open crate, in daylight')}</span>
            </span>
          )}
          {busy && (
            <span className="scan-busy" role="status">
              <span className="spinner" aria-hidden="true" /> {t('Checking your produce…')}
            </span>
          )}
        </div>

        <div className="scan-side">
          <input ref={fileRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={onFile} tabIndex={-1} />
          <button type="button" className="btn btn-primary" onClick={() => fileRef.current?.click()} disabled={busy}>
            <Icon.camera size={20} /> {scan ? t('Scan again') : t('Take or upload a photo')}
          </button>
          <p className="muted small">{t('Try a sample photo:')}</p>
          <div className="btn-row">
            <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => run(sampleImage(type, false))}>{t('Good crate')}</button>
            <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => run(sampleImage(type, true))}>{t('Bruised crate')}</button>
          </div>
          <p className="muted small scan-privacy">
            <Icon.info size={16} /> {t('The check runs on this phone. Your photo is not uploaded.')}
          </p>
        </div>
      </div>

      {failed && <Notice tone="error" role="alert" title={t('We could not read that photo. Try another one.')} />}

      {scan && !busy && (
        <Notice tone={v.tone} icon={v.icon} title={t(v.title)} role="status" className="scan-result">
          {scan.score != null && (
            <div className="scan-meter" aria-label={t('Quality score {n} out of 100', { n: scan.score })}>
              <span className={`scan-meter-bar v-${scan.verdict}`} style={{ width: `${scan.score}%` }} />
              <strong>{scan.score}/100</strong>
            </div>
          )}
          <ul className="scan-findings">
            {scan.findings.map((f) => <li key={f}>{t(f)}</li>)}
          </ul>
          {TIPS[scan.verdict].length > 0 && (
            <>
              <strong className="small">{t('What to do')}</strong>
              <ul className="scan-findings">
                {TIPS[scan.verdict].map((f) => <li key={f}>{t(f)}</li>)}
              </ul>
            </>
          )}
          <p className="muted small">{t('This is an estimate to help you prepare. Staff still inspect your produce at the facility.')}</p>
        </Notice>
      )}
    </div>
  );
}
