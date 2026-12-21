# Tazkarti Event Ticketing Platform — Project Report

> **Submission status:** Draft with catalog, login, and registration screenshots captured. Replace the team placeholders and add authenticated Client/Admin screenshots before submission.

## 1. Team and task distribution

| Member | Assigned responsibilities | Completed work / evidence |
|---|---|---|
| [Member 1] | [Frontend pages and visual design] | [Update with actual work] |
| [Member 2] | [ASP.NET API and service layer] | [Update with actual work] |
| [Member 3] | [Database modeling, migrations, tests] | [Update with actual work] |
| [Member 4, if applicable] | [Documentation, ERD, QA] | [Update with actual work] |

## 2. System overview

Tazkarti is a decoupled event-ticketing application. The React single-page application communicates with an ASP.NET Core Web API using REST/JSON. The API uses EF Core Code-First migrations and SQL Server. Identity manages users and password hashes; JWT bearer tokens carry authenticated user and role claims. Public registration creates Client accounts only. Admin access is provisioned separately through protected configuration.

### Main technology choices

- **Frontend:** React function components and hooks, React Router, Bootstrap, Vite.
- **Backend:** ASP.NET Core Web API on .NET 10, controllers, service layer, ASP.NET Core Identity, JWT bearer authentication.
- **Database:** SQL Server with EF Core migrations.
- **API protection:** Client-only booking operations and Admin-only management endpoints.

## 3. Implemented workflows

### Guest

- Browse upcoming active events (past events are hidden), search by title/location, filter by date range, and paginate results.
- Register or log in using the authentication pages.

### Client

- Open an event seat map, select multiple available seats, and see the calculated total.
- Continue to a demo checkout and pay by card or mobile wallet; the backend authorizes the payment, then atomically claims seats and rejects stale/conflicting selections.
- Review paginated booking history with payment receipts and cancel a confirmed booking. Cancellation releases the seats, refunds the payment and retains the booking record.
- View profile details and role.

### Admin

- View event, booking, and confirmed-revenue summary.
- Create events with a generated seat map (dates must be in the future); edit details and deactivate events without deleting history.
- View the Sales & Revenue page: net revenue, refunds, tickets sold, average booking value, card vs. wallet payments, and revenue and occupancy per event.
- Review system-wide bookings, client details and each booking's payment status.

### Bonus: demo checkout and payments

Beyond the required scope, Tazkarti includes a simulated payment step. After choosing seats, the client reviews an order summary and pays by card or mobile wallet. A `PaymentService` on the server validates the details (card checksum, expiry and CVV, or wallet number) and approves or declines them. No real money moves. Payment is authorized before seats are claimed, so a declined payment leaves the seat map unchanged. Only the last four card digits and a transaction reference are stored; full card numbers and CVVs never are. Cancelling a booking marks its payment as refunded.

### Bonus: e-tickets with QR codes

After paying, the client is taken straight to their tickets. Each seat gets its own e-ticket showing the event, date, time, venue, row, seat, price, holder name and booking number, plus a QR code (generated with `qrcode.react`) that encodes the ticket code, booking, event, seat and payment reference. Tickets can be printed or saved as PDF, and tickets for a cancelled booking are stamped VOID.

## 4. Data model

The ERD is available at [ERD.svg](ERD.svg). Core entities are Users, Roles, Events, Seats, Bookings, BookingSeats and Payments. Seat coordinates are unique within each event. Booking stores the price at reservation time so later event price changes do not rewrite historic revenue. Booking status is represented with the `BookingStatus` C# enum; payments use the `PaymentMethod` and `PaymentStatus` enums.

## 5. Security and consistency

- Passwords are managed and hashed by ASP.NET Core Identity.
- Public registration cannot assign the Admin role.
- JWT validation checks issuer, audience, signing key, and expiry.
- API controllers enforce Client/Admin role policies; the frontend also guards those routes.
- Reservation updates only seats that are still available, in a database transaction. Concurrent requests for the same seat cannot both succeed.
- Admin credentials and the JWT signing key belong in User Secrets or deployment secrets, never committed config.
- Sessions expire after 60 minutes; the frontend signs the user out automatically and asks them to sign in again.

## 6. UI flow screenshots

Captured from the running application and stored under `docs/screenshots/`:

1. [Event catalog](screenshots/01-event-catalog.png) — public listing and search controls.
2. [Login](screenshots/02-login.png) — sign-in form.
3. [Registration](screenshots/03-registration.png) — Client registration form.

![Tazkarti event catalog](screenshots/01-event-catalog.png)

Still capture these authenticated flows after configuring a Client and Admin account:

4. `screenshots/04-seat-selection.png` — selected seats and calculated total.
   - `screenshots/04b-checkout.png` — demo payment page with order summary.
   - `screenshots/04c-tickets.png` — e-tickets with QR codes.
5. `screenshots/05-my-bookings.png` — booking history and cancellation action.
6. `screenshots/06-admin-dashboard.png` — summary cards, events, and confirmed revenue.
   - `screenshots/06b-admin-sales.png` — Sales & Revenue page.
7. `screenshots/07-admin-event-management.png` — create/edit/deactivate workflow.

## 7. Setup and verification

- One-step setup: `setup.cmd` in each repository (wraps `setup.ps1`).
- Frontend setup and scripts: see the repository README.
- API setup, local secrets, migrations, and endpoints: see the API README.
- Verification completed during implementation: frontend production build and lint; API build; local migration application; public seat-map response; protected booking and Admin routes returning 401 without a bearer token.
- Before final submission, run authenticated register/login and booking flows with a test Client, run the Admin workflows with a configured bootstrap Admin, and capture screenshots.

## 8. Known delivery tasks

- Fill in actual team names and work distribution.
- Add authenticated Client/Admin screenshots at the paths above.
- Add automated API tests for authorization, booking cancellation, and simultaneous seat reservation.
- Configure the team's GitHub remote URLs and publish the already separate local frontend and API repositories.
