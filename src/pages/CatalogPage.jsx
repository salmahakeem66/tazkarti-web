import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import AlertMessage from '../components/AlertMessage.jsx'
import EventCard from '../components/EventCard.jsx'

const PAGE_SIZE = 10
const EMPTY_FILTERS = { search: '', from: '', to: '' }

export default function CatalogPage() {
  const [formFilters, setFormFilters] = useState(EMPTY_FILTERS)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [page, setPage] = useState(1)
  const [events, setEvents] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const params = new URLSearchParams({
      offset: String((page - 1) * PAGE_SIZE),
      limit: String(PAGE_SIZE + 1),
    })
    if (filters.search) params.set('search', filters.search)
    if (filters.from) params.set('from', filters.from)
    if (filters.to) params.set('to', filters.to)

    apiRequest(`/api/events?${params}`, { signal: controller.signal, auth: false })
      .then((data) => {
        setEvents(data)
        setError('')
        setLoading(false)
      })
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message)
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [filters, page])

  function updateForm(event) {
    setFormFilters((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function submitFilters(event) {
    event.preventDefault()
    if (formFilters.from && formFilters.to && formFilters.from > formFilters.to) {
      setError('The start date must be on or before the end date.')
      return
    }
    setLoading(true)
    setError('')
    setEvents(null)
    setPage(1)
    setFilters({ ...formFilters, search: formFilters.search.trim() })
  }

  function changePage(nextPage) {
    setLoading(true)
    setEvents(null)
    setPage(nextPage)
  }

  return (
    <>
      <section className="catalog-hero">
        <p className="eyebrow">Your city. Your people. Your night.</p>
        <h1>Find your next<br /><span>great night out.</span></h1>
        <p className="hero-copy">Discover live music, shows, and experiences worth remembering.</p>
      </section>

      <section className="catalog-tools" aria-label="Search events">
        <form className="row g-3 align-items-end" onSubmit={submitFilters}>
          <div className="col-12 col-lg-5">
            <label className="form-label" htmlFor="event-search">Title or location</label>
            <input id="event-search" className="form-control" name="search" type="search" value={formFilters.search} onChange={updateForm} placeholder="Try Cairo, music, comedy…" />
          </div>
          <div className="col-6 col-lg-2">
            <label className="form-label" htmlFor="event-from">From</label>
            <input id="event-from" className="form-control" name="from" type="date" value={formFilters.from} onChange={updateForm} />
          </div>
          <div className="col-6 col-lg-2">
            <label className="form-label" htmlFor="event-to">To</label>
            <input id="event-to" className="form-control" name="to" type="date" value={formFilters.to} onChange={updateForm} />
          </div>
          <div className="col-12 col-lg-3 d-grid">
            <button className="btn btn-primary" type="submit">Search events</button>
          </div>
        </form>
      </section>

      <section className="catalog-results" aria-live="polite">
        <div className="section-heading">
          <div><p className="eyebrow mb-1">The lineup</p><h2 className="h3 mb-0">Upcoming events</h2></div>
          {events && <span className="text-secondary">Page {page}</span>}
        </div>
        <AlertMessage>{error}</AlertMessage>
        {!error && loading && <div className="loading-panel">Loading events…</div>}
        {!error && events?.length === 0 && <div className="loading-panel">No active events match those filters.</div>}
        {events?.length > 0 && (
          <div className="row g-4">
            {events.slice(0, PAGE_SIZE).map((event) => (
              <div className="col-12 col-md-6 col-xl-4" key={event.id}><EventCard event={event} /></div>
            ))}
          </div>
        )}
        <nav className="pagination-bar" aria-label="Event pages">
          <button className="btn btn-outline-dark" disabled={page === 1 || events === null} onClick={() => changePage(page - 1)}>Previous</button>
          <span>Page {page}</span>
          <button className="btn btn-outline-dark" disabled={!events || events.length <= PAGE_SIZE} onClick={() => changePage(page + 1)}>Next</button>
        </nav>
      </section>
    </>
  )
}
