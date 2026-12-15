import { useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { produceName, fmtDate } from '../data';
import { PageHeader, HelpCard } from '../components/ui';
import ProduceScan from '../components/ProduceScan';

// AI produce check: open to everyone, so a farmer can check a harvest before deciding to book.
export default function ProduceCheck() {
  const { t, lang, user, bookings, go, updateBooking, notify, startRequest } = useApp();
  const [scan, setScan] = useState(null);
  const upcoming = user ? bookings.filter((b) => b.owner === 'me' && b.status === 'booked') : [];
  const match = scan && upcoming.filter((b) => b.produce === scan.produce);

  return (
    <div className="page">
      <PageHeader title={t('AI produce check')} subtitle={t('Check your produce before submission day and sort out pieces that would be rejected.')} />
      <div className="with-aside">
        <section className="card form-card">
          <ProduceScan choose value={scan} onChange={setScan} />
          {scan && scan.verdict !== 'retake' && (
            <div className="scan-next">
              {match?.length > 0 ? (
                <>
                  <h3 className="sub-title">{t('Add this result to a booking')}</h3>
                  <p className="muted small">{t('Staff will see it when they inspect your produce.')}</p>
                  <div className="options">
                    {match.map((b) => (
                      <button
                        key={b.ref}
                        type="button"
                        className="option"
                        onClick={() => {
                          updateBooking(b.ref, { scan });
                          notify(t('Pre-check saved. Staff will see it at inspection.'));
                          go('booking', { ref: b.ref });
                        }}
                      >
                        <strong className="mono">{b.ref}</strong>
                        <span>{produceName(b.produce, lang, b.other)} · {fmtDate(b.start, lang)}</span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                scan.verdict !== 'risk' && (
                  <div className="actions">
                    <span className="spacer" />
                    <button type="button" className="btn btn-primary btn-main" onClick={startRequest}>
                      {t('Book storage')} <Icon.arrowRight />
                    </button>
                  </div>
                )
              )}
            </div>
          )}
        </section>
        <aside className="aside">
          <section className="card side-card">
            <h3 className="side-title">{t('For a good result')}</h3>
            <ol className="next-list small">
              <li>{t('Open one crate and photograph it from above.')}</li>
              <li>{t('Use daylight. Avoid shadows and flash.')}</li>
              <li>{t('Fill the photo with produce.')}</li>
              <li>{t('Scan a few crates if the harvest is mixed.')}</li>
            </ol>
          </section>
          <HelpCard />
        </aside>
      </div>
    </div>
  );
}
