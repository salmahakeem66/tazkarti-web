import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

export default function AppShell() {
  const { user, isAuthenticated, roles, logout } = useAuth()
  const navigate = useNavigate()
  const isAdmin = roles.includes('Admin')

  function handleLogout() {
    logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <nav className="navbar navbar-expand-lg container py-3" aria-label="Main navigation">
          <NavLink className="navbar-brand brand-mark" to="/" end>
            <span className="brand-icon" aria-hidden="true">T</span>
            Tazkarti
          </NavLink>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#siteNav" aria-controls="siteNav" aria-expanded="false" aria-label="Toggle navigation">
            <span className="navbar-toggler-icon" />
          </button>
          <div className="collapse navbar-collapse" id="siteNav">
            <div className="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              <NavLink className="nav-link" to="/">Events</NavLink>
              {isAuthenticated && !isAdmin && <NavLink className="nav-link" to="/bookings">My bookings</NavLink>}
              {isAuthenticated && !isAdmin && <NavLink className="nav-link" to="/profile">Profile</NavLink>}
              {isAdmin && <NavLink className="nav-link" to="/admin" end>Dashboard</NavLink>}
              {isAdmin && <NavLink className="nav-link" to="/admin/events">Events admin</NavLink>}
              {isAdmin && <NavLink className="nav-link" to="/admin/sales">Sales</NavLink>}
              {isAuthenticated ? (
                <button className="btn btn-outline-dark btn-sm ms-lg-2" onClick={handleLogout}>Sign out</button>
              ) : (
                <>
                  <NavLink className="nav-link" to="/login">Sign in</NavLink>
                  <NavLink className="btn btn-primary btn-sm ms-lg-2" to="/register">Create account</NavLink>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>
      <main className="container page-container">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container d-flex flex-column flex-sm-row justify-content-between gap-2">
          <span>Made for memorable nights.</span>
          <span>{user?.email || 'Discover your next event'}</span>
        </div>
      </footer>
    </div>
  )
}
