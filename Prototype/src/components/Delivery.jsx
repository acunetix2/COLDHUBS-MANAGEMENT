import { useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import {
  FACILITY_ORIGIN, PICKUP_FEE, PICKUP_MIN_FEE, PICKUP_SLOTS, KENYAN_COUNTIES, LANDMARKS,
  money, countyOf, placeLabel, emptyLocation, pickupFee,
} from '../data';

// Checks the delivery choice. Returns field errors keyed by field name.
export function deliveryErrors(d, t) {
  const e = {};
  if (d.delivery !== 'pickup') return e;
  const loc = d.location ?? {};
  if (!loc.countyId) e.area = t('Choose your county.');
  else if (!loc.subcounty?.trim()) e.subcounty = t('Enter your sub-county.');
  else if (!loc.pickupPoint?.trim()) e.pickupPoint = t('Enter your pickup point.');
  if (!d.pickupSlot) e.slot = t('Choose a pickup time.');
  return e;
}

export const mapLink = (c) => `https://www.google.com/maps?q=${c.lat},${c.lng}`;

export function directionsText(loc, t) {
  if (!loc) return '';
  const near = loc.landmarkType ? t('Near the {place}', { place: t(loc.landmarkType).toLowerCase() }) : '';
  return [near, loc.landmark].filter(Boolean).join(' · ');
}

export function deliveryText(d, t) {
  if (d.delivery !== 'pickup') return t('I will bring it to the facility');
  return t('Pickup from {area}', { area: d.location?.area || '—' });
}

export function DeliveryRows({ d }) {
  const { t } = useApp();
  const dir = directionsText(d.location, t);
  return (
    <>
      <div><dt>{t('Delivery')}</dt><dd>{deliveryText(d, t)}</dd></div>
      {d.delivery === 'pickup' && (dir || d.location?.coords) && (
        <div>
          <dt>{t('Directions')}</dt>
          <dd>
            {dir}
            {d.location.coords && <a href={mapLink(d.location.coords)} target="_blank" rel="noreferrer">{t('Map pin')}</a>}
          </dd>
        </div>
      )}
    </>
  );
}

const ErrorLine = ({ msg }) => (msg ? <p className="field-error" role="alert"><Icon.alert size={16} /> {msg}</p> : null);

// How the produce gets to the cold room: the farmer brings it, or the facility collects it.
export default function DeliveryFields({ value, onChange, errors = {}, setErrors }) {
  const { t, savedPlaces = [] } = useApp();
  const [locating, setLocating] = useState(false);
  const [locErr, setLocErr] = useState(null);
  const loc = { ...emptyLocation(), ...value.location };
  const county = countyOf(loc);
  const [newPlace, setNewPlace] = useState(!savedPlaces.length || (!!loc.countyId && !savedPlaces.some((p) => (
    p.countyId === loc.countyId && p.subcounty === loc.subcounty && p.pickupPoint === loc.pickupPoint
  ))));
  const clear = (...ks) => setErrors?.((e) => ({ ...e, ...Object.fromEntries(ks.map((k) => [k, undefined])) }));
  const setLoc = (patch) => {
    const next = { ...loc, ...patch };
    if (Object.prototype.hasOwnProperty.call(patch, 'countyId')) next.county = countyOf(next)?.name ?? '';
    next.area = placeLabel(next);
    onChange({ location: next });
  };
  const choosePlace = (p) => {
    onChange({ location: { ...emptyLocation(), ...p } });
    setNewPlace(false);
    clear('area', 'subcounty', 'pickupPoint');
  };
  const chosenPlace = savedPlaces.find((p) => p.countyId === loc.countyId && p.subcounty === loc.subcounty && p.pickupPoint === loc.pickupPoint);

  const locate = () => {
    setLocErr(null);
    if (!navigator.geolocation) return setLocErr(t('This phone cannot share its location.'));
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setLoc({ coords: { lat: +pos.coords.latitude.toFixed(5), lng: +pos.coords.longitude.toFixed(5), acc: Math.round(pos.coords.accuracy) } });
      },
      () => {
        setLocating(false);
        setLocErr(t('Location was not shared. Allow location access, or choose a landmark instead.'));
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
          <button type="button" role="radio" aria-checked={value.delivery === 'pickup'} className={`option option-pick ${value.delivery === 'pickup' ? 'on' : ''}`} onClick={() => onChange(!loc.countyId && savedPlaces[0] ? { delivery: 'pickup', location: { ...emptyLocation(), ...savedPlaces[0] } } : { delivery: 'pickup' })}>
            <strong><Icon.truck size={20} /> {t('Pick up from my farm or home')}</strong>
            <span>{t('Our truck collects it · from {fee} per trip', { fee: money(PICKUP_FEE) })}</span>
          </button>
        </div>
      </fieldset>

      {value.delivery === 'pickup' && (
        <div className="pickup-box">
          {savedPlaces.length > 0 && (
            <fieldset className="field">
              <legend>{t('Pick up from')}</legend>
              <div className="options">
                {savedPlaces.map((p) => {
                  const on = !newPlace && chosenPlace === p;
                  return (
                    <button key={`${p.countyId}-${p.subcounty}-${p.pickupPoint}`} type="button" aria-pressed={on} className={`option option-pick ${on ? 'on' : ''}`} onClick={() => choosePlace(p)}>
                      <strong><Icon.pin size={18} /> {t(p.label)}</strong>
                      <span>{p.area || placeLabel(p)}</span>
                    </button>
                  );
                })}
                <button type="button" aria-pressed={newPlace} className={`option option-pick ${newPlace ? 'on' : ''}`} onClick={() => { setNewPlace(true); onChange({ location: emptyLocation() }); }}>
                  <strong><Icon.plus size={18} /> {t('A different place')}</strong>
                  <span>{t('Choose a county and enter any pickup point')}</span>
                </button>
              </div>
              {!newPlace && <ErrorLine msg={errors.area} />}
            </fieldset>
          )}

          {(newPlace || !savedPlaces.length) && (
            <>
              <fieldset className={`field ${errors.area ? 'has-error' : ''}`}>
                <legend>{t('County')}</legend>
                <select
                  className="input select"
                  aria-label={t('County')}
                  value={loc.countyId}
                  onChange={(e) => {
                    setLoc({ countyId: e.target.value, subcounty: '', pickupPoint: '', landmarkType: null, landmark: '', coords: null });
                    clear('area', 'subcounty', 'pickupPoint');
                  }}
                >
                  <option value="">{t('Choose your county')}</option>
                  {KENYAN_COUNTIES.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <ErrorLine msg={errors.area} />
              </fieldset>

              {county && (
                <>
                  <fieldset className={`field ${errors.subcounty ? 'has-error' : ''}`}>
                    <legend>{t('Sub-county')}</legend>
                    <input
                      className="input"
                      aria-label={t('Sub-county')}
                      value={loc.subcounty}
                      onChange={(e) => { setLoc({ subcounty: e.target.value }); clear('subcounty'); }}
                      placeholder={t('Enter sub-county')}
                    />
                    <ErrorLine msg={errors.subcounty} />
                  </fieldset>

                  <fieldset className={`field ${errors.pickupPoint ? 'has-error' : ''}`}>
                    <legend>{t('Pickup point')}</legend>
                    <input
                      className="input"
                      aria-label={t('Pickup point')}
                      value={loc.pickupPoint}
                      onChange={(e) => { setLoc({ pickupPoint: e.target.value }); clear('pickupPoint'); }}
                      placeholder={t('Village, estate, farm or landmark')}
                    />
                    <ErrorLine msg={errors.pickupPoint} />
                  </fieldset>
                </>
              )}

              {loc.pickupPoint && (
                <fieldset className="field">
                  <legend>{t('Nearby landmark')} <span className="muted">({t('optional')})</span></legend>
                  <div className="chips">
                    {LANDMARKS.map((l) => (
                      <button key={l} type="button" aria-pressed={loc.landmarkType === l} className={`chip chip-sm ${loc.landmarkType === l ? 'on' : ''}`} onClick={() => setLoc({ landmarkType: loc.landmarkType === l ? null : l })}>
                        {t(l)}
                      </button>
                    ))}
                  </div>
                  {loc.landmarkType && (
                    <input className="input input-mt" aria-label={t('Name or gate colour')} value={loc.landmark} onChange={(e) => setLoc({ landmark: e.target.value })} placeholder={t('Name or gate colour, if it helps (optional)')} />
                  )}
                </fieldset>
              )}
            </>
          )}

          {loc.countyId && (
            <div className="field">
              <span className="label-like">{t('Exact location')} <span className="muted">({t('optional')})</span></span>
              {loc.coords ? (
                <p className="loc-ok">
                  <Icon.pin size={20} />
                  <span>
                    {t('Location shared')}{loc.coords.acc ? ` · ±${loc.coords.acc} m` : ''}{' '}
                    <a href={mapLink(loc.coords)} target="_blank" rel="noreferrer">{t('View on map')}</a>
                  </span>
                  <button type="button" className="link-btn muted" onClick={() => setLoc({ coords: null })}>{t('Remove')}</button>
                </p>
              ) : (
                <button type="button" className="btn btn-secondary" onClick={locate} disabled={locating}>
                  {locating ? <span className="spinner" aria-hidden="true" /> : <Icon.pin size={20} />}
                  {locating ? t('Finding your location…') : t('Share my location with the driver')}
                </button>
              )}
              {locErr && <ErrorLine msg={locErr} />}
            </div>
          )}

          {loc.countyId && (
            <p className="hint" role="status">
              {loc.coords ? (
                <>
                  {t('Estimated transport cost')}: <strong>{money(pickupFee({ delivery: 'pickup', location: loc }))} {t('per trip')}</strong>
                  <span className="muted small"> {t('Approximate fare from {origin}; staff will confirm the final cost.', { origin: FACILITY_ORIGIN.label })}</span>
                </>
              ) : (
                <>
                  {t('Starting transport estimate')}: <strong>{money(PICKUP_MIN_FEE)} {t('per trip')}</strong>
                  <span className="muted small"> {t('Share GPS for a distance estimate. GPS is optional; staff will confirm the cost if it is not shared.')}</span>
                </>
              )}
            </p>
          )}

          <fieldset className={`field ${errors.slot ? 'has-error' : ''}`}>
            <legend>{t('Pickup time')}</legend>
            <div className="chips">
              {PICKUP_SLOTS.map((s) => (
                <button key={s} type="button" className={`chip chip-sm ${value.pickupSlot === s ? 'on' : ''}`} aria-pressed={value.pickupSlot === s} onClick={() => { onChange({ pickupSlot: s }); clear('slot'); }}>
                  {t(s)}
                </button>
              ))}
            </div>
            <ErrorLine msg={errors.slot} />
          </fieldset>
          <p className="hint"><Icon.phone size={18} /> {t('The driver calls you 30 minutes before arriving.')}</p>
        </div>
      )}
    </>
  );
}
