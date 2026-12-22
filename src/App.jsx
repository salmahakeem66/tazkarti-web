import { Route, Routes } from 'react-router-dom'
import AppShell from './components/AppShell.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import AdminBookingsPage from './pages/AdminBookingsPage.jsx'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import AdminEventsPage from './pages/AdminEventsPage.jsx'
import AdminSalesPage from './pages/AdminSalesPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import CatalogPage from './pages/CatalogPage.jsx'
import CheckoutPage from './pages/CheckoutPage.jsx'
import EventBookingPage from './pages/EventBookingPage.jsx'
import MyBookingsPage from './pages/MyBookingsPage.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import TicketsPage from './pages/TicketsPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<CatalogPage />} />
        <Route path="login" element={<AuthPage mode="login" />} />
        <Route path="register" element={<AuthPage mode="register" />} />
        <Route element={<RequireAuth roles={['Client']} denyRoles={['Admin']} denyRedirect="/admin" />}>
          <Route path="events/:eventId/seats" element={<EventBookingPage />} />
          <Route path="events/:eventId/checkout" element={<CheckoutPage />} />
          <Route path="bookings" element={<MyBookingsPage />} />
          <Route path="bookings/:bookingId/tickets" element={<TicketsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
        <Route path="admin" element={<RequireAuth roles={['Admin']} />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="events" element={<AdminEventsPage />} />
          <Route path="bookings" element={<AdminBookingsPage />} />
          <Route path="sales" element={<AdminSalesPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

function NotFound() {
  return <section className="empty-state"><p className="eyebrow">404</p><h1 className="h3">This page missed the show.</h1><p>Use the navigation to find your way back to events.</p></section>
}