import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { apiRequest } from '../api.js'
import AlertMessage from '../components/AlertMessage.jsx'
import PaymentSummary from '../components/PaymentSummary.jsx'

const PAGE_SIZE = 10

function pageUrl(page) {
  return `/api/bookings?offset=${(page - 1) * PAGE_SIZE}&limit=${PAGE_SIZE + 1}`
}

export default function MyBookingsPage() {
  const location = useLocation()
  const [page, setPage] = useState(1)
  const [bookings, setBookings] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [pendingId, setPendingId] = useState(null)

  async function loadBookings() {
    try {
      setBookings(await apiRequest(pageUrl(page)))
    } catch (requestError) {
      setError(requestError.message)
      setBookings([])
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    apiRequest(pageUrl(page), { signal: controller.signal })
      .then(setBookings)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message)
          setBookings([])
        }
      })
    return () => controller.abort()
  }, [page])

  function changePage(nextPage) {
    setBookings(null)
    setPage(nextPage)
  }

  const hasNextPage = (bookings?.length || 0) > PAGE_SIZE
  const visibleBookings = bookings?.slice(0, PAGE_SIZE)

  async function cancelBooking(booking) {
    if (!window.confirm(`Cancel your booking for ${booking.eventTitle}? Your payment will be refunded.`)) return
    setPendingId(booking.id)
    setNotice('')
    setError('')
    try {
      await apiRequest(`/api/bookings/${booking.id}`, { method: 'DELETE' })
      setNotice('Booking cancelled and your payment was refunded. The seats are available again.')
      await loadBookings()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setPendingId(null)
    }
  }

  return (
    <section className="content-page">
      <div className="section-heading">
        <div><p className="eyebrow mb-1">Your tickets</p><h1 className="h2 mb-0">My bookings</h1></div>
      </div>
      <AlertMessage type="success" onDismiss={() => setNotice('')}>{notice}</AlertMessage>
      <AlertMessage>{error}</AlertMessage>
      {bookings === null && <div className="loading-panel">Loading bookings…</div>}
      {bookings?.length === 0 && !error && page === 1 && <div className="empty-state"><h2 className="h4">No bookings yet</h2><p>Find an event and pick your seats to get started.</p></div>}
      <div className="vstack gap-3">
        {visibleBookings?.map((booking) => (
          <article className="booking-card card" key={booking.id}>
            <div className="card-body d-flex flex-column flex-md-row justify-content-between gap-3">
              <div>
                <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
                  <span className={`status-badge ${booking.status === 'Confirmed' ? 'status-confirmed' : 'status-cancelled'}`}>{booking.status}</span>
                  <span className="text-secondary small">Booking #{booking.id}</span>
                </div>
                <h2 className="h4 mb-1">{booking.eventTitle}</h2>
                <p className="text-secondary mb-2">{booking.seats.map((seat) => `${seat.rowLabel}${seat.seatNumber}`).join(', ')}</p>
                <p className="small text-secondary mb-0">Reserved {new Date(booking.createdAt).toLocaleString()}</p>
                <PaymentSummary payment={booking.payment} />
              </div>
              <div className="booking-total text-md-end">
                <strong>{Number(booking.totalPrice).toLocaleString()} EGP</strong>
                {booking.status === 'Confirmed' && (
                  <Link className="btn btn-primary d-block ms-md-auto mt-3" to={`/bookings/${booking.id}/tickets`}>View tickets</Link>
                )}
                {booking.status === 'Confirmed' && (
                  <button className="btn btn-outline-danger d-block w-100 mt-2" disabled={pendingId === booking.id} onClick={() => cancelBooking(booking)}>
                    {pendingId === booking.id ? 'Cancelling…' : 'Cancel booking'}
                  </button>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
      {bookings && (page > 1 || hasNextPage) && (
        <nav className="pagination-bar" aria-label="Booking pages">
          <button className="btn btn-outline-dark btn-sm" disabled={page === 1} onClick={() => changePage(page - 1)}>Previous</button>
          <span>Page {page}</span>
          <button className="btn btn-outline-dark btn-sm" disabled={!hasNextPage} onClick={() => changePage(page + 1)}>Next</button>
        </nav>
      )}
    </section>
  )
}
