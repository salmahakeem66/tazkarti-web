import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../api.js'
import AlertMessage from '../components/AlertMessage.jsx'

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState(null)
  const [events, setEvents] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    Promise.all([
      apiRequest('/api/admin/summary', { signal: controller.signal }),
      apiRequest('/api/admin/events?offset=0&limit=5', { signal: controller.signal }),
    ])
      .then(([summaryData, eventData]) => {
        setSummary(summaryData)
        setEvents(eventData)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
    return () => controller.abort()
  }, [])

  return (
    <section className="content-page">
      <div className="admin-heading">
        <div><p className="eyebrow mb-1">Management portal</p><h1 className="h2 mb-0">Admin dashboard</h1></div>
        <div className="d-flex gap-2 flex-wrap">
          <Link className="btn btn-outline-dark" to="/admin/bookings">All bookings</Link>
          <Link className="btn btn-outline-dark" to="/admin/sales">Sales &amp; revenue</Link>
          <Link className="btn btn-primary" to="/admin/events">Manage events</Link>
        </div>
      </div>
      <AlertMessage>{error}</AlertMessage>
      {!summary && !error && <div className="loading-panel">Loading dashboard…</div>}
      {summary && (
        <>
          <div className="row g-3 metric-grid">
            <Metric label="Confirmed revenue" value={`${Number(summary.confirmedRevenue).toLocaleString()} EGP`} accent />
            <Metric label="Bookings" value={summary.totalBookings} detail={`${summary.confirmedBookings} confirmed`} />
            <Metric label="Active events" value={summary.activeEvents} detail={`${summary.totalEvents} total`} />
            <Metric label="Cancelled" value={summary.cancelledBookings} />
          </div>
          <section className="admin-section card mt-4">
            <div className="card-body p-4">
              <div className="section-heading"><h2 className="h4 mb-0">Events at a glance</h2><Link to="/admin/events">View all</Link></div>
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead><tr><th>Event</th><th>Date</th><th>Status</th><th>Seats</th></tr></thead>
                  <tbody>{events.map((event) => <tr key={event.id}>
                    <td><strong>{event.title}</strong><div className="small text-secondary">{event.location}</div></td>
                    <td>{new Date(event.eventDate).toLocaleDateString()}</td>
                    <td><span className={`status-badge ${event.isActive ? 'status-confirmed' : 'status-cancelled'}`}>{event.isActive ? 'Active' : 'Inactive'}</span></td>
                    <td>{event.bookedSeatCount} / {event.seatCount}</td>
                  </tr>)}</tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      )}
    </section>
  )
}

function Metric({ label, value, detail, accent = false }) {
  return (
    <div className="col-12 col-sm-6 col-xl-3">
      <article className={`metric-card card h-100 ${accent ? 'metric-accent' : ''}`}>
        <div className="card-body"><p className="text-secondary mb-2">{label}</p><p className="metric-value mb-1">{value}</p>{detail && <span className="small text-secondary">{detail}</span>}</div>
      </article>
    </div>
  )
}
