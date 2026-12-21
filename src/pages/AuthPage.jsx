import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import AlertMessage from '../components/AlertMessage.jsx'

export default function AuthPage({ mode: pageMode }) {
  const { mode: routeMode } = useParams()
  const mode = pageMode || routeMode
  const isRegister = mode === 'register'
  const { isAuthenticated, roles, login, register, sessionMessage, clearSessionMessage } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (isAuthenticated) return <Navigate to={roles.includes('Admin') ? '/admin' : '/'} replace />

  async function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const credentials = {
      email: String(form.get('email')).trim(),
      password: String(form.get('password')),
    }
    if (isRegister) credentials.displayName = String(form.get('displayName')).trim()

    setBusy(true)
    setError('')
    try {
      const signedInUser = isRegister ? await register(credentials) : await login(credentials)
      const destination = location.state?.from?.pathname || (signedInUser.roles?.includes('Admin') ? '/admin' : '/')
      navigate(destination, { replace: true })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="auth-wrap">
      <div className="auth-card card">
        <div className="card-body p-4 p-md-5">
          <p className="eyebrow">Welcome to Tazkarti</p>
          <h1 className="h2 mb-2">{isRegister ? 'Create your account' : 'Good to see you again.'}</h1>
          <p className="text-secondary mb-4">{isRegister ? 'Join the crowd and find your next live experience.' : 'Sign in to manage your tickets and bookings.'}</p>
          <AlertMessage type="warning" onDismiss={clearSessionMessage}>{sessionMessage}</AlertMessage>
          <AlertMessage>{error}</AlertMessage>
          <form className="vstack gap-3" onSubmit={submit}>
            {isRegister && (
              <div>
                <label className="form-label" htmlFor="display-name">Full name</label>
                <input className="form-control" id="display-name" name="displayName" autoComplete="name" minLength="2" maxLength="100" required />
              </div>
            )}
            <div>
              <label className="form-label" htmlFor="email">Email</label>
              <input className="form-control" id="email" name="email" type="email" autoComplete="email" maxLength="256" required />
            </div>
            <div>
              <label className="form-label" htmlFor="password">Password</label>
              <input className="form-control" id="password" name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} minLength="8" maxLength="100" required />
              {isRegister && <div className="form-text">Use at least 8 characters, including an uppercase letter and a number.</div>}
            </div>
            <button className="btn btn-primary btn-lg w-100 mt-2" type="submit" disabled={busy}>
              {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
            </button>
          </form>
          <p className="text-center mt-4 mb-0">
            {isRegister ? 'Already have an account? ' : 'New to Tazkarti? '}
            <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create an account'}</Link>
          </p>
        </div>
      </div>
    </section>
  )
}
