import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import AlertMessage from '../components/AlertMessage.jsx'

const EMPTY_FORM = {
  title: '', description: '', location: '', eventDate: '', ticketPrice: '', rowCount: '5', seatsPerRow: '10',
}
const PAGE_SIZE = 25

function localDateTime(value) {
  const date = new Date(value)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

function nowLocalDateTime() {
  return localDateTime(new Date())
}

export default function AdminEventsPage() {
  const [events, setEvents] = useState(null)
  const [page, setPage] = useState(1)
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function loadEvents() {
    setEvents(await apiRequest(`/api/admin/events?offset=${(page - 1) * PAGE_SIZE}&limit=${PAGE_SIZE}`))
  }

  useEffect(() => {
    const controller = new AbortController()
    apiRequest(`/api/admin/events?offset=${(page - 1) * PAGE_SIZE}&limit=${PAGE_SIZE}`, { signal: controller.signal })
      .then(setEvents)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
    return () => controller.abort()
  }, [page])

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function startEdit(event) {
    setEditingId(event.id)
    setForm({
      title: event.title,
      description: event.description,
      location: event.location,
      eventDate: localDateTime(event.eventDate),
      ticketPrice: String(event.ticketPrice),
      rowCount: '5',
      seatsPerRow: '10',
    })
    setError('')
    setNotice('Editing event details. Existing seat inventory will be kept.')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function resetForm() {
    setEditingId(null)
    setForm(EMPTY_FORM)
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    if (new Date(form.eventDate) <= new Date()) {
      setBusy(false)
      setError('The event date and time must be in the future.')
      return
    }
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      eventDate: new Date(form.eventDate).toISOString(),
      ticketPrice: Number(form.ticketPrice),
    }
    if (!editingId) {
      payload.rowCount = Number(form.rowCount)
      payload.seatsPerRow = Number(form.seatsPerRow)
    }

    try {
      if (editingId) {
        await apiRequest(`/api/admin/events/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) })
        setNotice('Event details saved.')
      } else {
        const created = await apiRequest('/api/admin/events', { method: 'POST', body: JSON.stringify(payload) })
        setNotice(`Event created with ${created.seatCount} seats.`)
      }
      resetForm()
      await loadEvents()
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  async function deactivate(event) {
    if (!window.confirm(`Deactivate “${event.title}”? It will no longer appear in the public catalog.`)) return
    setError('')
    setNotice('')
    try {
      await apiRequest(`/api/admin/events/${event.id}/deactivate`, { method: 'PATCH' })
      setNotice(`${event.title} was deactivated.`)
      await loadEvents()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  return (
    <section className="content-page">
      <div className="section-heading"><div><p className="eyebrow mb-1">Management portal</p><h1 className="h2 mb-0">Event management</h1></div></div>
      <AlertMessage type="success" onDismiss={() => setNotice('')}>{notice}</AlertMessage>
      <AlertMessage>{error}</AlertMessage>
      <div className="row g-4 align-items-start">
        <div className="col-12 col-xl-5">
          <section className="admin-form-card card">
            <div className="card-body p-4">
              <h2 className="h4">{editingId ? 'Edit event' : 'Create an event'}</h2>
              <p className="text-secondary small">New events get a generated seat map. Deactivation preserves booking history.</p>
              <form className="vstack gap-3" onSubmit={submit}>
                <Field label="Event title" name="title" value={form.title} onChange={updateForm} required maxLength="200" />
                <div><label className="form-label" htmlFor="event-description">Description</label><textarea className="form-control" id="event-description" name="description" value={form.description} onChange={updateForm} rows="3" maxLength="4000" required /></div>
                <Field label="Location" name="location" value={form.location} onChange={updateForm} required maxLength="200" />
                <Field label="Date and time" name="eventDate" type="datetime-local" min={nowLocalDateTime()} value={form.eventDate} onChange={updateForm} required />
                <Field label="Ticket price (EGP)" name="ticketPrice" type="number" min="0.01" step="0.01" value={form.ticketPrice} onChange={updateForm} required />
                {!editingId && <div className="row g-3">
                  <div className="col-6"><Field label="Rows" name="rowCount" type="number" min="1" max="26" value={form.rowCount} onChange={updateForm} required /></div>
                  <div className="col-6"><Field label="Seats per row" name="seatsPerRow" type="number" min="1" max="100" value={form.seatsPerRow} onChange={updateForm} required /></div>
                </div>}
                <div className="d-flex gap-2">
                  <button className="btn btn-primary" disabled={busy} type="submit">{busy ? 'Saving…' : editingId ? 'Save changes' : 'Create event'}</button>
                  {editingId && <button className="btn btn-outline-secondary" type="button" onClick={resetForm}>Cancel edit</button>}
                </div>
              </form>
            </div>
          </section>
        </div>
        <div className="col-12 col-xl-7">
          <section className="admin-section card">
            <div className="card-body p-4">
              <h2 className="h4 mb-3">All events</h2>
              {events === null && <p className="text-secondary">Loading events…</p>}
              <div className="vstack gap-3">
                {events?.map((event) => (
                  <article className="managed-event" key={event.id}>
                    <div className="d-flex justify-content-between gap-3">
                      <div><span className={`status-badge ${event.isActive ? 'status-confirmed' : 'status-cancelled'}`}>{event.isActive ? 'Active' : 'Inactive'}</span><h3 className="h6 mt-2 mb-1">{event.title}</h3><p className="small text-secondary mb-0">{event.location} · {new Date(event.eventDate).toLocaleString()}</p><p className="small text-secondary mb-0">{event.bookedSeatCount}/{event.seatCount} seats booked · {Number(event.ticketPrice).toLocaleString()} EGP</p></div>
                      <div className="d-flex flex-column gap-2 flex-shrink-0">
                        <button className="btn btn-sm btn-outline-dark" onClick={() => startEdit(event)}>Edit</button>
                        {event.isActive && <button className="btn btn-sm btn-outline-danger" onClick={() => deactivate(event)}>Deactivate</button>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <nav className="pagination-bar mb-0" aria-label="Admin event pages">
                <button className="btn btn-outline-dark btn-sm" disabled={page === 1 || events === null} onClick={() => setPage((current) => current - 1)}>Previous</button>
                <span>Page {page}</span>
                <button className="btn btn-outline-dark btn-sm" disabled={!events || events.length < PAGE_SIZE} onClick={() => setPage((current) => current + 1)}>Next</button>
              </nav>
            </div>
          </section>
        </div>
      </div>
    </section>
  )
}

function Field({ label, name, type = 'text', ...props }) {
  return <div><label className="form-label" htmlFor={name}>{label}</label><input className="form-control" id={name} name={name} type={type} {...props} /></div>
}
