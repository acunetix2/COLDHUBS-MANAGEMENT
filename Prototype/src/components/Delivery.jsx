import { useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { PICKUP_FEE, PICKUP_SLOTS, money } from '../data';
import { Field } from './ui';

// Checks the delivery choice. Returns field errors keyed by field name.
export function deliveryErrors(d, t) {
  const e = {};
  if (d.delivery !== 'pickup') return e;
  if (!d.location?.area.trim()) e.area = t('Enter your village, estate or area.');
  if (!d.location?.landmark.trim() && !d.location?.coords) e.landmark = t('Add directions or share your location so the driver can find you.');
  if (!d.pickupSlot) e.slot = t('Choose a pickup time.');
  return e;
}

export const mapLink = (c) => `https://www.google.com/maps?q=${c.lat},${c.lng}`;

export function deliveryText(d, t) {
  if (d.delivery !== 'pickup') return t('I will bring it to the facility');
  return t('Pickup from {area}', { area: d.location?.area || '—' });
}

export function DeliveryRows({ d }) {
  const { t } = useApp();
  return (
    <>
      <div><dt>{t('Delivery')}</dt><dd>{deliveryText(d, t)}</dd></div>
      {d.delivery === 'pickup' && (d.location?.landmark || d.location?.coords) && (
        <div>
          <dt>{t('Directions')}</dt>
          <dd>
            {d.location.landmark}
            {d.location.coords && <a href={mapLink(d.location.coords)} target="_blank" rel="noreferrer">{t('Map pin')}</a>}
          </dd>
        </div>
      )}
    </>
  );
}

// How the produce gets to the cold room: the farmer brings it, or the facility collects it.
export default function DeliveryFields({ value, onChange, errors = {}, setErrors }) {
  const { t } = useApp();
  const [locating, setLocating] = useState(false);
  const [locErr, setLocErr] = useState(null);
  const loc = value.location;
  const clear = (k) => setErrors?.((e) => ({ ...e, [k]: undefined }));
  const setLoc = (patch) => onChange({ location: { ...loc, ...patch } });

  const locate = () => {
    setLocErr(null);
    if (!navigator.geolocation) return setLocErr(t('This phone cannot share its location. Type directions instead.'));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setLoc({ coords: { lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5), acc: Math.round(pos.coords.accuracy) } });
        clear('landmark');
      },
      () => {
        setLocating(false);
        setLocErr(t('Location was not shared. Allow location access, or type directions instead.'));
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };

  return (
    <>
      <fieldset className="field">
        <legend>{t('How will the produce get to us?')}</legend>
        <div className="options options-2" role="radiogroup" aria-label={t('How will the produce get to us?')}>
          <button type="button" role="radio" aria-checked={value.delivery !== 'pickup'} className={`option option-pick ${value.delivery !== 'pickup' ? 'on' : ''}`} onClick={() => onChange({ delivery: 'dropoff' })}>
            <strong><Icon.home size={20} /> {t('I will bring it')}</strong>
            <span>{t('Drop off at the facility, 7am – 6pm · free')}</span>
          </button>
          <button type="button" role="radio" aria-checked={value.delivery === 'pickup'} className={`option option-pick ${value.delivery === 'pickup' ? 'on' : ''}`} onClick={() => onChange({ delivery: 'pickup' })}>
            <strong><Icon.truck size={20} /> {t('Pick up from my farm or home')}</strong>
            <span>{t('Our truck collects it · {fee} per trip', { fee: money(PICKUP_FEE) })}</span>
          </button>
        </div>
      </fieldset>

      {value.delivery === 'pickup' && (
        <div className="pickup-box">
          <Field label={t('Village, estate or area')} htmlFor="area" error={errors.area}>
            <input id="area" className="input" autoComplete="address-level3" value={loc.area} onChange={(e) => { setLoc({ area: e.target.value }); clear('area'); }} placeholder={t('e.g. Kangundo, Kivaani village')} />
          </Field>
          <Field label={t('Directions for the driver')} htmlFor="landmark" error={errors.landmark} hint={<p className="hint">{t('A landmark helps: a school, church, shop or road junction.')}</p>}>
            <textarea id="landmark" className="input" rows={2} value={loc.landmark} onChange={(e) => { setLoc({ landmark: e.target.value }); clear('landmark'); }} placeholder={t('e.g. Second gate after Kivaani primary school, blue gate')} />
          </Field>

          <div className="field">
            <span className="label-like">{t('Exact location')} <span className="muted">({t('optional')})</span></span>
            {loc.coords ? (
              <p className="loc-ok">
                <Icon.pin size={20} />
                <span>
                  {t('Location shared')} · {loc.coords.lat}, {loc.coords.lng}
                  {loc.coords.acc ? ` · ±${loc.coords.acc} m` : ''}{' '}
                  <a href={mapLink(loc.coords)} target="_blank" rel="noreferrer">{t('View on map')}</a>
                </span>
                <button type="button" className="link-btn muted" onClick={() => setLoc({ coords: null })}>{t('Remove')}</button>
              </p>
            ) : (
              <button type="button" className="btn btn-secondary" onClick={locate} disabled={locating}>
                {locating ? <span className="spinner" aria-hidden="true" /> : <Icon.pin size={20} />}
                {locating ? t('Finding your location…') : t('Use my current location')}
              </button>
            )}
            {locErr && <p className="field-error" role="alert"><Icon.alert size={16} /> {locErr}</p>}
          </div>

          <fieldset className={`field ${errors.slot ? 'has-error' : ''}`}>
            <legend>{t('Pickup time')}</legend>
            <div className="chips">
              {PICKUP_SLOTS.map((s) => (
                <button key={s} type="button" className={`chip chip-sm ${value.pickupSlot === s ? 'on' : ''}`} aria-pressed={value.pickupSlot === s} onClick={() => { onChange({ pickupSlot: s }); clear('slot'); }}>
                  {t(s)}
                </button>
              ))}
            </div>
            {errors.slot && <p className="field-error" role="alert"><Icon.alert size={16} /> {errors.slot}</p>}
          </fieldset>
          <p className="hint"><Icon.phone size={18} /> {t('The driver calls you 30 minutes before arriving.')}</p>
        </div>
      )}
    </>
  );
}
