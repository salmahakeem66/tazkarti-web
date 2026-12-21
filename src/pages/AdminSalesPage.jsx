import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import AlertMessage from '../components/AlertMessage.jsx'

const METHOD_LABELS = { Card: 'Card', MobileWallet: 'Mobile wallet' }

function money(value) {
  return `${Number(value || 0).toLocaleString()} EGP`
}

export default function AdminSalesPage() {
  const [sales, setSales] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    apiRequest('/api/admin/sales', { signal: controller.signal })
      .then(setSales)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
    return () => controller.abort()
  }, [])

  const paidTotal = sales?.byPaymentMethod.reduce((sum, item) => sum + item.amount, 0) || 0

  return (
    <section className="content-page">
      <div className="admin-heading">
        <div><p className="eyebrow mb-1">Management portal</p><h1 className="h2 mb-0">Sales &amp; revenue</h1></div>
        <Link className="btn btn-outline-dark" to="/admin">Back to dashboard</Link>
      </div>
      <AlertMessage>{error}</AlertMessage>
      {!sales && !error && <div className="loading-panel">Loading sales…</div>}
      {sales && (
        <>
          <div className="row g-3 metric-grid">
            <SalesMetric label="Net revenue" value={money(sales.netRevenue)} detail="Confirmed bookings" accent />
            <SalesMetric label="Tickets sold" value={sales.ticketsSold} detail={`${sales.confirmedBookings} confirmed bookings`} />
            <SalesMetric label="Average booking" value={money(sales.averageBookingValue)} />
            <SalesMetric label="Refunded" value={money(sales.refundedAmount)} detail={`${sales.cancelledBookings} cancelled bookings`} />
          </div>

          <div className="row g-4 mt-1">
            <div className="col-12 col-xl-4">
              <section className="admin-section card h-100">
                <div className="card-body p-4">
                  <h2 className="h5 mb-3">Payments by method</h2>
                  {sales.byPaymentMethod.length === 0 && <p className="text-secondary mb-0">No paid payments yet.</p>}
                  <div className="vstack gap-3">
                    {sales.byPaymentMethod.map((item) => (
                      <div key={item.method}>
                        <div className="d-flex justify-content-between small mb-1">
                          <strong>{METHOD_LABELS[item.method] || item.method}</strong>
                          <span className="text-secondary">{item.payments} payments · {money(item.amount)}</span>
                        </div>
                        <progress className="sales-bar" value={item.amount} max={paidTotal || 1} aria-label={`${METHOD_LABELS[item.method] || item.method} share of payments`} />
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>
            <div className="col-12 col-xl-8">
              <section className="admin-section card">
                <div className="card-body p-0">
                  <div className="p-4 pb-2"><h2 className="h5 mb-0">Sales by event</h2></div>
                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead><tr><th>Event</th><th>Occupancy</th><th className="text-end">Tickets</th><th className="text-end">Revenue</th><th className="text-end">Refunded</th></tr></thead>
                      <tbody>
                        {sales.byEvent.map((item) => (
                          <tr key={item.eventId}>
                            <td>
                              <strong>{item.title}</strong>
                              <div className="small text-secondary">
                                {new Date(item.eventDate).toLocaleDateString()} · {item.isActive ? 'Active' : 'Inactive'}
                              </div>
                            </td>
                            <td className="sales-occupancy">
                              <progress className="sales-bar" value={item.ticketsSold} max={item.seatCount || 1} aria-label={`${item.occupancyPercent}% of seats sold`} />
                              <span className="small text-secondary">{item.occupancyPercent}% of {item.seatCount}</span>
                            </td>
                            <td className="text-end">{item.ticketsSold}</td>
                            <td className="text-end fw-semibold">{money(item.revenue)}</td>
                            <td className="text-end text-secondary">{money(item.refunded)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

function SalesMetric({ label, value, detail, accent = false }) {
  return (
    <div className="col-12 col-sm-6 col-xl-3">
      <article className={`metric-card card h-100 ${accent ? 'metric-accent' : ''}`}>
        <div className="card-body"><p className="text-secondary mb-2">{label}</p><p className="metric-value mb-1">{value}</p>{detail && <span className="small text-secondary">{detail}</span>}</div>
      </article>
    </div>
  )
}
