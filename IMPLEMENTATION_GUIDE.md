# Tazkarti — Implementation Guide

**Status:** Feature-complete for the brief, plus bonus features (demo payments, e-tickets with QR codes, sales report).
**Purpose:** How the system is built, how to run it, and what is left before submission.

## Architecture

- **Tazkarti.Api** (separate repository): ASP.NET Core Web API on .NET 10, EF Core Code-First with SQL Server, ASP.NET Core Identity, and JWT bearer authentication. Controllers only handle routing and HTTP results; all domain logic lives in services (`EventService`, `AuthService`, `BookingService`, `PaymentService`, `AdminService`).
- **tazkarti-web** (separate repository): React 19 single-page app built with Vite, React Router and Bootstrap. It uses function components and hooks only, reusable components, class-based styling with no inline styles, and success/error alerts for every request.
- The two talk only through REST/JSON. In development, Vite forwards `/api` to `http://localhost:5051`.

## Setup

Each repository has a one-step setup script. `setup.cmd` runs `setup.ps1`, even when PowerShell blocks scripts.

1. **API:** in `Tazkarti.Api`, run `.\setup.cmd`. It restores the EF Core tool, creates any missing user secrets (JWT key, LocalDB connection string, optional Admin account), starts LocalDB and applies the migrations. Then run `dotnet run --launch-profile http`.
2. **Web:** in `tazkarti-web`, run `.\setup.cmd`, then `npm.cmd run dev` and open `http://localhost:5173`.

Secrets live in .NET User Secrets, never in committed files. The Admin account is created at API startup from `AdminBootstrap:Email` and `AdminBootstrap:Password`. Public registration always creates a Client.

## Data model

| Table | Purpose |
|---|---|
| AspNetUsers / AspNetRoles / AspNetUserRoles | Identity users with the `Client` and `Admin` roles |
| Events | Title, Description, Location, EventDate (UTC), TicketPrice, IsActive |
| Seats | EventId, RowLabel, SeatNumber, IsBooked; unique per event, row and number |
| Bookings | UserId, EventId, UnitPrice snapshot, CreatedAt, Status enum (`Confirmed`, `Cancelled`) |
| BookingSeats | Links each booking to its seats |
| Payments | One per booking: Amount, Method enum (`Card`, `MobileWallet`), Status enum (`Paid`, `Refunded`), CardLast4, TransactionReference, PaidAt, RefundedAt |

All changes are applied with EF Core migrations under `Migrations/`. See `docs/ERD.svg`.

## Key rules and how they are enforced

- **Role protection:** `[Authorize(Policy = "Client" | "Admin")]` on the API controllers, plus `RequireAuth` route guards in React.
- **Double booking:** inside a transaction, seats are claimed with a single conditional `UPDATE ... WHERE IsBooked = 0`. If fewer rows change than were requested, the booking is rolled back with `409 Conflict`.
- **Payments (demo):** `PaymentService` validates card details (Luhn checksum, expiry, CVV) or a mobile wallet number, then approves or declines. Payment is authorized before any seat is claimed. No money moves, and full card numbers and CVVs are never stored. Cancelling a booking refunds its payment.
- **Past events:** hidden from the catalog, cannot be booked (`409`), and Admins cannot create or move events into the past (`400`).
- **Search, filtering and paging:** all done on the server through `offset`/`limit` query parameters: event catalog, My Bookings, Admin events and Admin bookings.
- **Sessions:** JWTs expire after 60 minutes. The frontend signs the user out at expiry, or on any `401`, and shows a sign-in prompt.

## Endpoints

| Method | Route | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/events` | Public | Search, filter and page through upcoming active events |
| `GET` | `/api/events/{eventId}` | Public | Event details |
| `GET` | `/api/events/{eventId}/seats` | Public | Seat map and availability |
| `POST` | `/api/auth/register` | Public | Create a Client account and return a token |
| `POST` | `/api/auth/login` | Public | Sign in and return a token |
| `GET` | `/api/auth/me` | Signed in | Current account details |
| `GET` | `/api/bookings` | Client | My bookings, paged |
| `GET` | `/api/bookings/{bookingId}` | Client | One of my bookings (used for e-tickets) |
| `POST` | `/api/bookings` | Client | Pay (demo) and reserve seats |
| `DELETE` | `/api/bookings/{bookingId}` | Client | Cancel a booking, release seats and refund |
| `GET` | `/api/admin/summary` | Admin | Dashboard totals |
| `GET` | `/api/admin/sales` | Admin | Revenue, refunds and tickets per event and per payment method |
| `GET` | `/api/admin/events` | Admin | All events, paged |
| `GET` | `/api/admin/events/{eventId}` | Admin | One event |
| `POST` | `/api/admin/events` | Admin | Create an event and generate its seat map |
| `PUT` | `/api/admin/events/{eventId}` | Admin | Edit event details |
| `PATCH` | `/api/admin/events/{eventId}/deactivate` | Admin | Deactivate an event and keep its history |
| `GET` | `/api/admin/bookings` | Admin | All bookings, paged |

Sample requests are in `Tazkarti.Api/Tazkarti.Api.http`.

## Frontend pages

| Route | Who | Page |
|---|---|---|
| `/` | Everyone | Event catalog with search, date filter and paging |
| `/login`, `/register` | Guests | Sign in and registration |
| `/events/:id/seats` | Client | Interactive seat map with a running total |
| `/events/:id/checkout` | Client | Demo checkout (card or mobile wallet) |
| `/bookings` | Client | My bookings with payment receipts and cancellation |
| `/bookings/:id/tickets` | Client | E-tickets with QR codes; print or save as PDF |
| `/profile` | Client | Account details |
| `/admin` | Admin | Dashboard |
| `/admin/events` | Admin | Create, edit and deactivate events |
| `/admin/bookings` | Admin | All bookings with payment status |
| `/admin/sales` | Admin | Sales & revenue report |

## Development sample data

In Development, `Data/DevelopmentSeeder.cs` adds these events with seat maps if they are missing: Cairo Music Night, Salma's Christmas Gathering, Farah's Dish Party, Your Next Workout Session | Coach Ziad, and Jana's Trip to Aswan.

## Remaining before submission

1. Fill in team members and their responsibilities in `docs/PROJECT_REPORT.md`.
2. Capture the remaining screenshots listed in the report.
3. Create the two GitHub repositories and push each project to its own.
4. Optional: add automated API tests for authorization, cancellation and simultaneous seat reservation.
