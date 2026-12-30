# EventHub — REST API Documentation

## 1. Overview

EventHub uses REST APIs developed with Node.js and Express.js.

The APIs allow the React frontend to communicate with the backend for authentication, event management, seat reservations, ticket booking and organizer operations.

**Base URL (local):**

`http://localhost:5000/api`

## 2. Authentication

Protected endpoints require a JWT access token.

Include the token in the HTTP request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### User Roles

| Role | Permissions |
|---|---|
| attendee | Browse events, reserve seats, book and cancel tickets |
| organizer | Create and manage events, view attendees, export CSV and check in tickets |

## 3. Authentication APIs

Base path: `/api/auth`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/register` | Public | Register a new user |
| POST | `/login` | Public | Authenticate a user |
| GET | `/me` | Authenticated | Get current user information |

### Register

**Request body:**

```json
{
  "name": "Maya",
  "email": "maya@example.com",
  "password": "password123",
  "role": "attendee"
}
```

The role can be `attendee` or `organizer`.

**Success response:** HTTP 201

Returns a JWT token and user details.

### Login

**Request body:**

```json
{
  "email": "maya@example.com",
  "password": "password123"
}
```

**Success response:** HTTP 200

Returns a JWT token and user details.

## 4. Event APIs

Base path: `/api/events`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/` | Public | List published events |
| GET | `/:id` | Public | Get event details |
| POST | `/` | Organizer | Create an event |
| PUT | `/:id` | Organizer | Update an event |
| DELETE | `/:id` | Organizer | Cancel an event |
| POST | `/:id/hold` | Attendee | Temporarily hold selected seats |

### List Events

`GET /api/events`

Optional query parameters:

- `search`: Search event title, description or venue.
- `category`: Filter by event category.

Returns published events with current held-seat information.

### Create Event

`POST /api/events`

**Request body example:**

```json
{
  "title": "Technotsav",
  "description": "A technical event",
  "category": "Technology",
  "venue": "Nagpur",
  "startsAt": "2027-01-26T10:00:00.000Z",
  "price": 499,
  "seats": 40
}
```

**Success response:** HTTP 201

Returns the created event.

### Hold Seats

`POST /api/events/:id/hold`

**Request body:**

```json
{
  "seatNumbers": ["A1", "A2"]
}
```

A user can select between one and eight seats.

The hold expires after 120 seconds.

**Success response:** HTTP 201

Returns the hold details and `expiresInSeconds`.

## 5. Booking APIs

Base path: `/api/bookings`

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/confirm` | Attendee | Confirm booking and generate QR ticket |
| GET | `/mine` | Attendee | Get current user's bookings |
| POST | `/:id/cancel` | Attendee | Cancel an eligible booking |

### Confirm Booking

`POST /api/bookings/confirm`

**Request body:**

```json
{
  "holdId": "SEAT_HOLD_OBJECT_ID"
}
```

The backend:
1. Validates the active seat hold.
2. Checks event and seat availability.
3. Processes database changes in a MongoDB transaction.
4. Creates a booking.
5. Generates a signed QR ticket token.
6. Returns booking details and a QR data URL.

**Success response:** HTTP 201

The response includes:
- `booking`
- `qrDataUrl`
- `payment: "mock-paid"`

### Get My Bookings

`GET /api/bookings/mine`

Returns the authenticated attendee's bookings with populated event information.

### Cancel Booking

`POST /api/bookings/:id/cancel`

Cancels an eligible confirmed booking and releases its seats.

The response includes:

```json
{
  "booking": {},
  "refund": "simulated"
}
```

Checked-in tickets cannot be cancelled.

## 6. Organizer APIs

Base path: `/api/organizer`

All organizer endpoints require authentication and the organizer role.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | Retrieve dashboard statistics |
| GET | `/events/:id/attendees` | Retrieve event attendee records |
| POST | `/events/:id/announcements` | Publish an event announcement |
| POST | `/check-in` | Verify and check in an attendee |
| GET | `/events/:id/export.csv` | Export attendee records as CSV |

### Dashboard

`GET /api/organizer/dashboard`

Returns:
- Total events
- Confirmed bookings
- Revenue
- Seats sold
- Event list

### Attendee Roster

`GET /api/organizer/events/:id/attendees`

Returns booking records with attendee names and email addresses.

### Publish Announcement

`POST /api/organizer/events/:id/announcements`

**Request body:**

```json
{
  "message": "Welcome to Technotsav!"
}
```

### QR Check-in

`POST /api/organizer/check-in`

**Request body:**

```json
{
  "token": "SIGNED_QR_TICKET_TOKEN"
}
```

The backend verifies the signed token and checks that:
- The event belongs to the logged-in organizer.
- A matching confirmed booking exists.
- The ticket has not already been checked in.

A successful check-in records the check-in timestamp.

### CSV Export

`GET /api/organizer/events/:id/export.csv`

Returns attendee records in CSV format, including name, email, seats, amount, booking status and check-in status.

## 7. HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Invalid request or QR token |
| 401 | Authentication required or invalid credentials |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Conflict, unavailable seat or duplicate check-in |

## 8. Real-Time Communication

EventHub uses Socket.IO for event-specific seat availability updates.

Seat update events include:
- `held`
- `booked`
- `released`

Updates are emitted to the relevant event room.

## 9. Security

- JWT authentication protects private routes.
- bcrypt hashes user passwords.
- Role-based middleware restricts organizer and attendee operations.
- Signed QR tokens are verified using a server-side secret.
- Environment variables store sensitive configuration.

## 10. Payment Note

The current booking flow uses simulated payment confirmation. No real payment gateway is integrated.