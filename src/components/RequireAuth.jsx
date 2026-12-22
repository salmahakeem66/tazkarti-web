import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

export default function RequireAuth({ roles, denyRoles, denyRedirect = '/', children }) {
  const { isAuthenticated, roles: userRoles } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (denyRoles?.some((role) => userRoles.includes(role))) {
    return <Navigate to={denyRedirect} replace />
  }

  if (roles?.length && !roles.some((role) => userRoles.includes(role))) {
    return <Navigate to="/" replace />
  }

  return children || <Outlet />
}
