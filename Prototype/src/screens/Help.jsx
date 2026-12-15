import { useApp } from '../App';
import { Icon } from '../icons';
import { FACILITY_PHONE, RATE, money } from '../data';
import { PageHeader, CallButton, DisplaySettings } from '../components/ui';

export default function Help() {
  const { t } = useApp();
  const faq = [
    [t('What happens after I send my request?'), t('Bring your produce on the arrival date. Staff inspect it in about 15 minutes, and the result appears in the app and by SMS.')],
    [t('How much does it cost?'), t('{rate} per crate per day. You see the full calculation before you confirm, and pay at drop-off by M-Pesa or cash.', { rate: money(RATE) })],
    [t('What if my connection drops?'), t('Your details are saved on your phone as you type. Nothing is sent or booked until you see a confirmation on screen.')],
    [t('What if there is not enough space?'), t('We never book silently. We show you how many crates are free and offer fewer crates, later dates, or a call with staff.')],
    [t('I cannot finish online.'), t('Visit or call the facility. Staff can complete the request with you using your phone number.')],
  ];
  return (
    <div className="page">
      <PageHeader title={t('Help')} subtitle={t('Answers to common questions, and people you can talk to.')} />
      <div className="with-aside">
        <section className="card form-card">
          <h2 className="card-title">{t('Common questions')}</h2>
          <div className="faq">
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}<Icon.chevronRight /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>
        <aside className="aside">
          <section className="card side-card">
            <h3 className="side-title">{t('Talk to staff')}</h3>
            <p className="price">{FACILITY_PHONE}</p>
            <p className="muted small">{t('Mon–Sat, 7am to 6pm')}</p>
            <CallButton />
          </section>
          <section className="card side-card">
            <h3 className="side-title">{t('Display')}</h3>
            <DisplaySettings />
          </section>
          <section className="card side-card">
            <h3 className="side-title">{t('Staff-assisted mode')}</h3>
            <p className="muted">{t('At the facility, staff can fill in the request with you on their screen. You still get the same reference and SMS.')}</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
