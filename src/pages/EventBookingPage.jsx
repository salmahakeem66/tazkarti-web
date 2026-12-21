import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../api.js'
import AlertMessage from '../components/AlertMessage.jsx'

export default function EventBookingPage() {
  const { eventId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const [event, setEvent] = useState(null)
  const [seats, setSeats] = useState([])
  const [selected, setSelected] = useState([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(location.state?.notice || '')
  const [hasEnded, setHasEnded] = useState(false)
  const total = useMemo(() => (event?.ticketPrice || 0) * selected.length, [event, selected])

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      apiRequest(`/api/events/${eventId}`, { signal: controller.signal, auth: false }),
      apiRequest(`/api/events/${eventId}/seats`, { signal: controller.signal, auth: false }),
    ])
      .then(([eventData, seatData]) => {
        setEvent(eventData)
        setHasEnded(new Date(eventData.eventDate).getTime() <= Date.now())
        setSeats(seatData)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
    return () => controller.abort()
  }, [eventId])

  function toggleSeat(seat) {
    setSelected((current) => current.includes(seat.id)
      ? current.filter((id) => id !== seat.id)
      : current.length < 20 ? [...current, seat.id] : current)
  }

  function continueToCheckout() {
    navigate(`/events/${eventId}/checkout`, { state: { seatIds: selected } })
  }

  const rows = [...new Set(seats.map((seat) => seat.rowLabel))]

  return (
    <section className="booking-page">
      <Link className="back-link" to="/">← Back to events</Link>
      <AlertMessage type="warning" onDismiss={() => setNotice('')}>{notice}</AlertMessage>
      {error && <AlertMessage>{error}</AlertMessage>}
      {!event && !error && <div className="loading-panel">Loading event and seats…</div>}
      {event && (
        <>
          <div className="booking-heading">
            <div>
              <p className="eyebrow">{event.location} · {new Date(event.eventDate).toLocaleString()}</p>
              <h1>{event.title}</h1>
              <p className="text-secondary">{event.description}</p>
            </div>
            <div className="price-pill">{Number(event.ticketPrice).toLocaleString()} EGP <span>/ seat</span></div>
          </div>

          {hasEnded && <AlertMessage type="warning">This event has already taken place, so it can no longer be booked.</AlertMessage>}
          <div className="booking-layout">
            <section className="seat-panel card" aria-label="Choose your seats">
              <div className="card-body p-3 p-md-4">
                <div className="stage-indicator">STAGE</div>
                <div className="seat-legend">
                  <span><i className="seat-dot available" /> Available</span>
                  <span><i className="seat-dot selected" /> Selected</span>
                  <span><i className="seat-dot booked" /> Booked</span>
                </div>
                <div className="seat-map" role="group" aria-label="Seat map">
                  {rows.map((row) => (
                    <div className="seat-row" key={row}>
                      <span className="row-label">{row}</span>
                      {seats.filter((seat) => seat.rowLabel === row).map((seat) => {
                        const isSelected = selected.includes(seat.id)
                        return (
                          <button
                            aria-label={`Row ${seat.rowLabel}, seat ${seat.seatNumber}${seat.isBooked ? ', booked' : isSelected ? ', selected' : ', available'}`}
                            aria-pressed={isSelected}
                            className={`seat ${seat.isBooked ? 'seat-booked' : isSelected ? 'seat-selected' : 'seat-available'}`}
                            disabled={seat.isBooked || hasEnded}
                            key={seat.id}
                            onClick={() => toggleSeat(seat)}
                            type="button"
                          >
                            {seat.seatNumber}
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
                {seats.length === 0 && <p className="text-secondary text-center mt-4">No seat map has been added for this event yet.</p>}
              </div>
            </section>

            <aside className="booking-summary card">
              <div className="card-body p-4">
                <p className="eyebrow">Your order</p>
                <h2 className="h4">Selected seats</h2>
                {selected.length ? <p className="selected-seat-list">{seats.filter((seat) => selected.includes(seat.id)).map((seat) => `${seat.rowLabel}${seat.seatNumber}`).join(', ')}</p> : <p className="text-secondary">Choose up to 20 available seats.</p>}
                <hr />
                <div className="d-flex justify-content-between mb-3"><span>{selected.length} × ticket</span><strong>{total.toLocaleString()} EGP</strong></div>
                <button className="btn btn-primary btn-lg w-100" disabled={hasEnded || !selected.length || !seats.length} onClick={continueToCheckout}>
                  Continue to payment
                </button>
                <p className="small text-secondary mt-3 mb-0">Your seats are reserved only after payment is confirmed.</p>
              </div>
            </aside>
          </div>
        </>
      )}
    </section>
  )
}
