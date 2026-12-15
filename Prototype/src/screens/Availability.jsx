import { useApp } from '../App';
import { Icon } from '../icons';
import { RATE, money } from '../data';
import { PageHeader, AvailabilityStrip, ProduceRules, HelpCard } from '../components/ui';

// S2 Requirements and availability — open to everyone, no sign-in needed.
export default function Availability() {
  const { t, startRequest } = useApp();
  return (
    <div className="page">
      <PageHeader title={t('Check availability')} subtitle={t('See what we accept, how to prepare it and how many crates are free.')} />
      <div className="with-aside">
        <div className="stack">
          <section className="card form-card">
            <h2 className="card-title">{t('Crates free in the next two weeks')}</h2>
            <p className="muted lead">{t('Each crate holds 20 kg. Numbers update as people book.')}</p>
            <AvailabilityStrip days={14} />
            <div className="legend">
              <span><i className="dot good" /> {t('Plenty of space')}</span>
              <span><i className="dot ok" /> {t('Some space')}</span>
              <span><i className="dot low" /> {t('Filling up')}</span>
            </div>
          </section>
          <section className="card form-card">
            <h2 className="card-title">{t('Produce we accept')}</h2>
            <ProduceRules />
          </section>
        </div>
        <aside className="aside">
          <section className="card side-card price-card">
            <h3 className="side-title">{t('Price')}</h3>
            <p className="price">
              {money(RATE)} <span className="muted">{t('per crate per day')}</span>
            </p>
            <p className="muted small">{t('Example: 15 crates for 7 days = {total}', { total: money(15 * 7 * RATE) })}</p>
            <button type="button" className="btn btn-primary btn-block" onClick={startRequest}>
              {t('Start storage request')} <Icon.arrowRight />
            </button>
          </section>
          <HelpCard />
        </aside>
      </div>
    </div>
  );
}
