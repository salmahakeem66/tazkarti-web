import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import AlertMessage from '../components/AlertMessage.jsx'
import PaymentSummary from '../components/PaymentSummary.jsx'

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState(null)
  const [page, setPage] = useState(1)
  const [error, setError] = useState('')
  const pageSize = 25

  useEffect(() => {
    const controller = new AbortController()
    apiRequest(`/api/admin/bookings?offset=${(page - 1) * pageSize}&limit=${pageSize}`, { signal: controller.signal })
      .then(setBookings)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
    return () => controller.abort()
  }, [page])

  return (
    <section className="content-page">
      <div className="section-heading"><div><p className="eyebrow mb-1">Management portal</p><h1 className="h2 mb-0">All bookings</h1></div><span className="text-secondary">Page {page}</span></div>
      <AlertMessage>{error}</AlertMessage>
      {bookings === null && !error && <div className="loading-panel">Loading bookings…</div>}
      {bookings?.length === 0 && !error && <div className="empty-state">There are no bookings yet.</div>}
      {bookings?.length > 0 && (
        <div className="admin-section card"><div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead><tr><th>Booking</th><th>Client</th><th>Event / seats</th><th>Status</th><th>Payment</th><th className="text-end">Total</th></tr></thead>
              <tbody>{bookings.map(({ booking, clientName, clientEmail }) => (
                <tr key={booking.id}>
                  <td><strong>#{booking.id}</strong><div className="small text-secondary">{new Date(booking.createdAt).toLocaleString()}</div></td>
                  <td><strong>{clientName}</strong><div className="small text-secondary">{clientEmail}</div></td>
                  <td>{booking.eventTitle}<div className="small text-secondary">{booking.seats.map((seat) => `${seat.rowLabel}${seat.seatNumber}`).join(', ')}</div></td>
                  <td><span className={`status-badge ${booking.status === 'Confirmed' ? 'status-confirmed' : 'status-cancelled'}`}>{booking.status}</span></td>
                  <td><PaymentSummary payment={booking.payment} compact /></td>
                  <td className="text-end fw-semibold">{Number(booking.totalPrice).toLocaleString()} EGP</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div></div>
      )}
      {bookings && bookings.length > 0 && (
        <nav className="pagination-bar" aria-label="Admin booking pages">
          <button className="btn btn-outline-dark btn-sm" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>Previous</button>
          <span>Page {page}</span>
          <button className="btn btn-outline-dark btn-sm" disabled={bookings.length < pageSize} onClick={() => setPage((current) => current + 1)}>Next</button>
        </nav>
      )}
    </section>
  )
}
