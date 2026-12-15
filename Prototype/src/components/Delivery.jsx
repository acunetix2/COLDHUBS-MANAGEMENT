import { useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { PICKUP_FEE, PICKUP_SLOTS, PICKUP_AREAS, LANDMARKS, money, areaOf, placeLabel, emptyLocation } from '../data';

// Checks the delivery choice. Returns field errors keyed by field name.
export function deliveryErrors(d, t) {
  const e = {};
  if (d.delivery !== 'pickup') return e;
  const loc = d.location ?? {};
  if (!loc.areaId) e.area = t('Choose your area.');
  else if (!loc.village.trim()) e.village = t('Choose your village.');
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
// The pickup place is chosen, not typed: a saved place, or area -> village -> nearby landmark.
export default function DeliveryFields({ value, onChange, errors = {}, setErrors }) {
  const { t, savedPlaces = [] } = useApp();
  const [locating, setLocating] = useState(false);
  const [locErr, setLocErr] = useState(null);
  const loc = { ...emptyLocation(), ...value.location };
  const area = areaOf(loc);
  const listed = !loc.village || area?.villages.includes(loc.village);
  const [unlisted, setUnlisted] = useState(!!loc.village && !listed);
  const [newPlace, setNewPlace] = useState(!savedPlaces.length || (!!loc.areaId && !savedPlaces.some((p) => p.areaId === loc.areaId && p.village === loc.village)));
  const clear = (...ks) => setErrors?.((e) => ({ ...e, ...Object.fromEntries(ks.map((k) => [k, undefined])) }));
  const setLoc = (patch) => {
    const next = { ...loc, ...patch };
    next.area = placeLabel(next.areaId, next.village);
    onChange({ location: next });
  };
  const choosePlace = (p) => {
    onChange({ location: { ...emptyLocation(), ...p } });
    setNewPlace(false);
    setUnlisted(false);
    clear('area', 'village');
  };
  const chosenPlace = savedPlaces.find((p) => p.areaId === loc.areaId && p.village === loc.village);
  const fromLabel = Math.min(...PICKUP_AREAS.map((a) => a.fee));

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
          <button type="button" role="radio" aria-checked={value.delivery === 'pickup'} className={`option option-pick ${value.delivery === 'pickup' ? 'on' : ''}`} onClick={() => onChange(!loc.areaId && savedPlaces[0] ? { delivery: 'pickup', location: { ...emptyLocation(), ...savedPlaces[0] } } : { delivery: 'pickup' })}>
            <strong><Icon.truck size={20} /> {t('Pick up from my farm or home')}</strong>
            <span>{t('Our truck collects it · from {fee} per trip', { fee: money(fromLabel) })}</span>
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
                    <button key={p.area} type="button" aria-pressed={on} className={`option option-pick ${on ? 'on' : ''}`} onClick={() => choosePlace(p)}>
                      <strong><Icon.pin size={18} /> {t(p.label)}</strong>
                      <span>{p.area} · {money(areaOf(p)?.fee ?? PICKUP_FEE)}</span>
                    </button>
                  );
                })}
                <button type="button" aria-pressed={newPlace} className={`option option-pick ${newPlace ? 'on' : ''}`} onClick={() => { setNewPlace(true); onChange({ location: emptyLocation() }); }}>
                  <strong><Icon.plus size={18} /> {t('A different place')}</strong>
                  <span>{t('Choose area and village')}</span>
                </button>
              </div>
              {!newPlace && <ErrorLine msg={errors.area} />}
            </fieldset>
          )}

          {area && (
            <p className="hint" role="status">
              {t('Estimated transport cost')}: <strong>{money(area.fee)} {t('per trip')}</strong>
            </p>
          )}

          {(newPlace || !savedPlaces.length) && (
            <>
              <fieldset className={`field ${errors.area ? 'has-error' : ''}`}>
                <legend>{t('Area')}</legend>
                <div className="chips">
                  {PICKUP_AREAS.map((a) => (
                    <button key={a.id} type="button" aria-pressed={loc.areaId === a.id} className={`chip chip-sm chip-stack ${loc.areaId === a.id ? 'on' : ''}`} onClick={() => { setLoc({ areaId: a.id, village: '' }); setUnlisted(false); clear('area', 'village'); }}>
                      <span>{a.name}</span>
                      <small>{money(a.fee)}</small>
                    </button>
                  ))}
                </div>
                <ErrorLine msg={errors.area} />
                <p className="hint">{t('Not in these areas? Call the facility to arrange a pickup.')}</p>
              </fieldset>

              {area && (
                <fieldset className={`field ${errors.village ? 'has-error' : ''}`}>
                  <legend>{t('Village')}</legend>
                  <div className="chips">
                    {area.villages.map((v) => (
                      <button key={v} type="button" aria-pressed={!unlisted && loc.village === v} className={`chip chip-sm ${!unlisted && loc.village === v ? 'on' : ''}`} onClick={() => { setUnlisted(false); setLoc({ village: v }); clear('village'); }}>
                        {v}
                      </button>
                    ))}
                    <button type="button" aria-pressed={unlisted} className={`chip chip-sm ${unlisted ? 'on' : ''}`} onClick={() => { setUnlisted(true); setLoc({ village: '' }); }}>
                      {t('Not listed')}
                    </button>
                  </div>
                  {unlisted && (
                    <input className="input input-mt" aria-label={t('Village name')} value={loc.village} onChange={(e) => { setLoc({ village: e.target.value }); clear('village'); }} placeholder={t('Village name')} autoFocus />
                  )}
                  <ErrorLine msg={errors.village} />
                </fieldset>
              )}

              {loc.village && (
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

          {loc.areaId && (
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
