import { useEffect, useState } from 'react';
import { useApp } from '../App';
import { Icon } from '../icons';
import { money, mpesaCode, nowTime } from '../data';

const randomPaymentDelayMs = () => 5000 + Math.floor(Math.random() * 5001);

// Simulates a successful payment and generates a reference without contacting M-Pesa.
export default function MpesaPay({ amount, kind = 'fee', payLabel, onPaid, onBack }) {
  const { t } = useApp();
  const [receipt, setReceipt] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setReceipt({ kind, amount, method: 'M-Pesa', code: mpesaCode(), at: nowTime() });
    }, randomPaymentDelayMs());
    return () => clearTimeout(timer);
  }, [amount, kind]);

  return (
    <div className="pay" aria-live="polite">
      <div className="pay-head">
        <span className="pay-logo" aria-hidden="true">M</span>
        <div>
          <strong>{payLabel ?? t('Pay with M-Pesa')}</strong>
          <span className="muted">{t('Amount')}: <b>{money(amount)}</b></span>
        </div>
      </div>

      <p className="proto-note"><Icon.info size={16} /> {t('Prototype: the payment is simulated. No real M-Pesa request is sent and no money is taken.')}</p>

      {!receipt && (
        <div className="pay-wait" role="status">
          <span className="spinner spinner-lg" aria-hidden="true" />
          <strong>{t('Processing simulated payment')}</strong>
          <p>{t('Generating your M-Pesa reference number.')}</p>
          {onBack && (
            <button type="button" className="btn btn-secondary" onClick={onBack}>{t('Back')}</button>
          )}
        </div>
      )}

      {receipt && (
        <div className="pay-paid" role="status">
          <span className="pay-tick"><Icon.check size={34} strokeWidth={2.8} /></span>
          <strong>{t('Payment successful')}</strong>
          <p>{t('Payment of {amount} was successful.', { amount: money(receipt.amount) })}</p>
          <p className="muted small">{t('M-Pesa reference number')}: <span className="mono">{receipt.code}</span></p>
          <div className="actions">
            <span className="spacer" />
            <button type="button" className="btn btn-primary btn-main" onClick={() => onPaid(receipt)}>
              {t('Continue')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function PaymentRows({ b, charge }) {
  const { t } = useApp();
  const fee = (b.payments ?? []).find((p) => p.kind === 'fee');
  const refund = (b.payments ?? []).find((p) => p.kind === 'refund');
  const paid = (b.payments ?? []).filter((p) => p.kind !== 'refund').reduce((s, p) => s + p.amount, 0) - (refund?.amount ?? 0);
  return (
    <>
      {fee && (
        <div>
          <dt>{t('Booking fee')}</dt>
          <dd>{money(fee.amount)} · <span className="mono small">{fee.code}</span></dd>
        </div>
      )}
      {refund && <div><dt>{t('Refunded')}</dt><dd>{money(refund.amount)} · {t('to M-Pesa')}</dd></div>}
      {charge != null && !b.paid && b.status !== 'cancelled' && (
        <div><dt>{t('Balance due')}</dt><dd><strong>{money(Math.max(0, charge - paid))}</strong></dd></div>
      )}
    </>
  );
}
