const METHOD_LABELS = { Card: 'Card', MobileWallet: 'Mobile wallet' }

export default function PaymentSummary({ payment, compact = false }) {
  if (!payment) {
    return compact ? <span className="small text-secondary">No payment record</span> : null
  }

  const method = payment.method === 'Card' && payment.cardLast4
    ? `Card •••• ${payment.cardLast4}`
    : METHOD_LABELS[payment.method] || payment.method
  const isRefunded = payment.status === 'Refunded'

  return (
    <div className={compact ? 'payment-summary-compact' : 'payment-summary'}>
      <span className={`status-badge ${isRefunded ? 'status-refunded' : 'status-paid'}`}>{payment.status}</span>
      <span className="small text-secondary">{method}</span>
      <span className="small text-secondary payment-ref">Ref {payment.transactionReference}</span>
    </div>
  )
}
