import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

export default function EventCard({ event }) {
  const { roles } = useAuth()
  const isAdmin = roles.includes('Admin')

  return (
    <article className="event-card card h-100">
      <div className="event-card-art" aria-hidden="true"><span>LIVE</span></div>
      <div className="card-body d-flex flex-column">
        <p className="eyebrow mb-2">{event.location}</p>
        <h2 className="h4 card-title">{event.title}</h2>
        <p className="text-secondary flex-grow-1">{event.description}</p>
        <div className="event-card-meta">
          <span>{new Date(event.eventDate).toLocaleString()}</span>
          <strong>{Number(event.ticketPrice).toLocaleString()} EGP</strong>
        </div>
        {isAdmin
          ? <Link className="btn btn-outline-dark w-100 mt-3" to="/admin/events">Manage in admin</Link>
          : <Link className="btn btn-dark w-100 mt-3" to={`/events/${event.id}/seats`}>View seats</Link>}
      </div>
    </article>
  )
}
