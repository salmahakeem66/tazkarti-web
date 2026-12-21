import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import AlertMessage from '../components/AlertMessage.jsx'

export default function ProfilePage() {
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    apiRequest('/api/auth/me', { signal: controller.signal })
      .then(setProfile)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') setError(requestError.message)
      })
    return () => controller.abort()
  }, [])

  return (
    <section className="content-page narrow-page">
      <p className="eyebrow">Your account</p>
      <h1 className="h2 mb-4">Profile</h1>
      <AlertMessage>{error}</AlertMessage>
      {!profile && !error && <div className="loading-panel">Loading profile…</div>}
      {profile && (
        <div className="profile-card card"><div className="card-body p-4 p-md-5">
          <div className="profile-avatar" aria-hidden="true">{profile.displayName?.slice(0, 1)?.toUpperCase() || 'T'}</div>
          <h2 className="h4 mt-3">{profile.displayName}</h2>
          <p className="text-secondary">{profile.email}</p>
          <div className="profile-role">{profile.roles?.join(', ')}</div>
        </div></div>
      )}
    </section>
  )
}
