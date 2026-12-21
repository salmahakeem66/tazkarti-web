# Tazkarti Web

React single-page application for event discovery and ticket reservations. The frontend and ASP.NET API are separate projects; during development Vite forwards `/api` requests to `http://localhost:5051`.

## Requirements and setup

- Node.js 20.19+ or 22.12+ and npm
- The API running from the sibling `Tazkarti.Api` project; API setup and secrets are documented in that project's README.

**Quick setup (Windows):** double-click `setup.cmd`, or run `.\setup.cmd`. It checks Node.js and installs the exact package versions from `package-lock.json`. Then:

```powershell
npm.cmd run dev
```

Manual setup:

```powershell
npm install
npm run dev
```

If PowerShell says running scripts is disabled, use `npm.cmd` instead of `npm`, or run the commands from Command Prompt.

Vite opens the app at `http://localhost:5173`.

## Deploying online

The site is deployed to Netlify. `public/_redirects` forwards `/api/*` to the hosted API and sends every other route to `index.html` so React Router works. Full steps are in the API repository's `DEPLOYMENT.md`.

## Available scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Create the production bundle in `dist/` |
| `npm run preview` | Preview the production bundle locally |
| `npm run lint` | Run Oxlint |

## Main screens

- `/` — Public event catalog with title/location search, date filters, and pagination.
- `/login` and `/register` — Authentication; registration creates a Client account.
- `/events/:eventId/seats` — Client-only seat map, multi-seat selection, and order total.
- `/events/:eventId/checkout` — Demo checkout (card or mobile wallet); no real money is charged. Test card `4242 4242 4242 4242`.
- `/bookings` and `/profile` — Client booking history/cancellation and profile.
- `/bookings/:bookingId/tickets` — E-tickets, one per seat, with a QR code and a print / save-as-PDF option. Cancelled bookings show void tickets.
- `/admin` — Admin summary; `/admin/events` creates, edits and deactivates events; `/admin/bookings` lists every booking.
- `/admin/sales` — Sales & revenue: net revenue, refunds, tickets sold, card vs. wallet, and per-event occupancy.

Authentication tokens are kept in `sessionStorage` and sent as bearer tokens for protected API requests. When a token expires (after 60 minutes) or the API answers `401`, the app signs the user out and asks them to sign in again. Server-side role authorization remains authoritative.

## Project documentation

- [Implementation guide](IMPLEMENTATION_GUIDE.md)
- [Project report](docs/PROJECT_REPORT.md)
- [Database ERD](docs/ERD.svg)

The report includes placeholders for actual team membership and screenshots; fill those from the project team and final browser captures before submission.
