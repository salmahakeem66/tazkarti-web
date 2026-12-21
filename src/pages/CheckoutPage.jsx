import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../api.js'
import AlertMessage from '../components/AlertMessage.jsx'
import PaymentForm from '../components/PaymentForm.jsx'

export default function CheckoutPage() {
  const { eventId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const seatIds = useMemo(() => location.state?.seatIds ?? [], [location.state])
  const [event, setEvent] = useState(null)
  const [seats, setSeats] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!seatIds.length) return undefined
    const controller = new AbortController()
    Promise.all([
      apiRequest(`/api/events/${eventId}`, { signal: controller.signal, auth: false }),
      apiRequest(`/api/events/${eventId}/seats`, { signal: controller.signal, auth: false }),
    ])
      .then(([eventData, seatData]) => {
        const chosen = seatData.filter((seat) => seatIds.includes(seat.id))
        if (chosen.some((seat) => seat.isBooked) || chosen.length !== seatIds.length) {
          navigate(`/events/${eventId}/seats`, {
            replace: true,
            state: { notice: 'Some of your seats were just taken. Please choose again.' },
          })
          return
        }
        setEvent(eventData)
        setSeats(chosen)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
    return () => controller.abort()
  }, [eventId, seatIds, navigate])

  if (!seatIds.length) {
    return <Navigate to={`/events/${eventId}/seats`} replace />
  }

  const total = (event?.ticketPrice || 0) * seats.length

  async function pay(payment) {
    setBusy(true)
    setError('')
    try {
      const booking = await apiRequest('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({ eventId: Number(eventId), seatIds, payment }),
      })
      navigate(`/bookings/${booking.id}/tickets`, {
        replace: true,
        state: { notice: `Payment successful (ref ${booking.payment?.transactionReference}). Here are your tickets!` },
      })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="booking-page">
      <Link className="back-link" to={`/events/${eventId}/seats`}>← Change seats</Link>
      <AlertMessage onDismiss={() => setError('')}>{error}</AlertMessage>
      {!event && !error && <div className="loading-panel">Preparing your checkout…</div>}
      {event && (
        <>
          <div className="booking-heading">
            <div>
              <p className="eyebrow">Checkout</p>
              <h1>Pay for your tickets</h1>
            </div>
          </div>
          <div className="booking-layout checkout-layout">
            <section className="seat-panel card" aria-label="Payment details">
              <div className="card-body p-4">
                <PaymentForm amount={total} busy={busy} onSubmit={pay} />
              </div>
            </section>
            <aside className="booking-summary card">
              <div className="card-body p-4">
                <p className="eyebrow">Order summary</p>
                <h2 className="h5 mb-1">{event.title}</h2>
                <p className="small text-secondary">{event.location} · {new Date(event.eventDate).toLocaleString()}</p>
                <hr />
                <p className="mb-1 text-secondary small">Seats</p>
                <p className="selected-seat-list">{seats.map((seat) => `${seat.rowLabel}${seat.seatNumber}`).join(', ')}</p>
                <div className="d-flex justify-content-between small text-secondary"><span>{seats.length} × {Number(event.ticketPrice).toLocaleString()} EGP</span></div>
                <hr />
                <div className="d-flex justify-content-between"><span>Total</span><strong className="checkout-total">{total.toLocaleString()} EGP</strong></div>
              </div>
            </aside>
          </div>
        </>
      )}
    </section>
  )
}
