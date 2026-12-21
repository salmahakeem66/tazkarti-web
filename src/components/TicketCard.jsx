import { QRCodeSVG } from 'qrcode.react'

function ticketCode(booking, seat) {
  return `TZK-${booking.id}-${seat.rowLabel}${seat.seatNumber}-${seat.id}`
}

export default function TicketCard({ booking, seat, holderName }) {
  const isVoid = booking.status !== 'Confirmed'
  const code = ticketCode(booking, seat)
  const eventDate = new Date(booking.eventDate)
  const qrValue = JSON.stringify({
    ticket: code,
    booking: booking.id,
    event: booking.eventId,
    seat: `${seat.rowLabel}${seat.seatNumber}`,
    payment: booking.payment?.transactionReference ?? null,
  })

  return (
    <article className={`ticket ${isVoid ? 'ticket-void' : ''}`} aria-label={`Ticket for seat ${seat.rowLabel}${seat.seatNumber}`}>
      <div className="ticket-main">
        <div className="ticket-brand"><span className="brand-icon" aria-hidden="true">T</span> Tazkarti e-ticket</div>
        <h2 className="ticket-title">{booking.eventTitle}</h2>
        <dl className="ticket-details">
          <div><dt>Date</dt><dd>{eventDate.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</dd></div>
          <div><dt>Time</dt><dd>{eventDate.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</dd></div>
          <div><dt>Venue</dt><dd>{booking.eventLocation || '—'}</dd></div>
          <div><dt>Row</dt><dd className="ticket-seat">{seat.rowLabel}</dd></div>
          <div><dt>Seat</dt><dd className="ticket-seat">{seat.seatNumber}</dd></div>
          <div><dt>Price</dt><dd>{Number(booking.ticketPrice).toLocaleString()} EGP</dd></div>
        </dl>
        <p className="ticket-holder mb-0">Ticket holder: <strong>{holderName || 'Tazkarti client'}</strong> · Booking #{booking.id}</p>
      </div>
      <div className="ticket-stub">
        <div className="ticket-qr">
          <QRCodeSVG value={qrValue} size={132} level="M" marginSize={1} title={`QR code for ticket ${code}`} />
        </div>
        <p className="ticket-code mb-0">{code}</p>
        <p className="ticket-scan-hint mb-0">{isVoid ? 'Not valid for entry' : 'Show at the gate'}</p>
      </div>
      {isVoid && <div className="ticket-void-stamp" aria-hidden="true">VOID</div>}
    </article>
  )
}
