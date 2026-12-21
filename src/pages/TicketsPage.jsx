import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { apiRequest } from '../api.js'
import { useAuth } from '../auth/useAuth.js'
import AlertMessage from '../components/AlertMessage.jsx'
import TicketCard from '../components/TicketCard.jsx'

export default function TicketsPage() {
  const { bookingId } = useParams()
  const { user } = useAuth()
  const location = useLocation()
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [booking, setBooking] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    apiRequest(`/api/bookings/${bookingId}`, { signal: controller.signal })
      .then(setBooking)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message || 'Booking not found.')
      })
    return () => controller.abort()
  }, [bookingId])

  const isVoid = booking && booking.status !== 'Confirmed'

  return (
    <section className="content-page tickets-page">
      <Link className="back-link no-print" to="/bookings">← My bookings</Link>
      <div className="no-print"><AlertMessage type="success" onDismiss={() => setNotice('')}>{notice}</AlertMessage></div>
      <AlertMessage>{error}</AlertMessage>
      {!booking && !error && <div className="loading-panel">Loading your tickets…</div>}
      {booking && (
        <>
          <div className="section-heading no-print">
            <div>
              <p className="eyebrow mb-1">Booking #{booking.id}</p>
              <h1 className="h2 mb-0">Your tickets</h1>
            </div>
            {!isVoid && <button className="btn btn-primary" type="button" onClick={() => window.print()}>Print / save as PDF</button>}
          </div>
          {isVoid
            ? <AlertMessage type="warning">This booking was cancelled, so these tickets are void and won't be accepted at the gate.</AlertMessage>
            : <p className="text-secondary no-print">One ticket per seat. Show the QR code at the entrance, on your phone or printed.</p>}
          <div className="ticket-list">
            {booking.seats.map((seat) => (
              <TicketCard key={seat.id} booking={booking} seat={seat} holderName={user?.displayName} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
