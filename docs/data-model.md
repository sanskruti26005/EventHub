# EventHub — Database Design and Data Model

## 1. Overview

EventHub uses MongoDB as its database and Mongoose as its Object Data Modeling (ODM) library.

The application contains five main collections:

1. User
2. Event
3. Booking
4. SeatHold
5. Announcement

MongoDB ObjectId references connect related documents across collections.

## 2. Collection Design

### 2.1 User Collection

Stores attendee and organizer account information.

| Field | Data Type | Description |
|---|---|---|
| _id | ObjectId | Unique user identifier |
| name | String | User's name |
| email | String | Unique email address |
| passwordHash | String | Hashed password |
| role | String | attendee or organizer |
| createdAt | Date | Account creation time |
| updatedAt | Date | Last update time |

**Constraints:**
- Name and email are required.
- Email is unique and stored in lowercase.
- Password is stored as a hash.
- Role is restricted to attendee or organizer.

### 2.2 Event Collection

Stores event information created by organizers.

| Field | Data Type | Description |
|---|---|---|
| _id | ObjectId | Unique event identifier |
| organizer | ObjectId | Reference to User |
| title | String | Event title |
| description | String | Event description |
| category | String | Event category |
| venue | String | Event location |
| startsAt | Date | Event date and time |
| price | Number | Ticket price |
| seats | Number | Total seat capacity |
| bookedSeats | Array of Strings | Reserved/booked seat identifiers |
| status | String | published or cancelled |
| views | Number | Event view count |
| createdAt | Date | Creation timestamp |
| updatedAt | Date | Last update timestamp |

**Constraints:**
- Title, organizer, venue, start date and seat capacity are required.
- Price cannot be negative.
- Seat capacity must be between 1 and 500.
- Event status is restricted to published or cancelled.

### 2.3 Booking Collection

Stores attendee ticket reservations and check-in information.

| Field | Data Type | Description |
|---|---|---|
| _id | ObjectId | Unique booking identifier |
| event | ObjectId | Reference to Event |
| attendee | ObjectId | Reference to User |
| seatNumbers | Array of Strings | Booked seat identifiers |
| amount | Number | Booking amount |
| status | String | confirmed or cancelled |
| qrToken | String | Signed QR ticket token |
| checkedInAt | Date | Check-in timestamp |
| createdAt | Date | Booking creation time |
| updatedAt | Date | Last update time |

**Constraints:**
- Event, attendee, seat numbers, amount and QR token are required.
- Booking status is restricted to confirmed or cancelled.
- `checkedInAt` is null until the attendee is checked in.

### 2.4 SeatHold Collection

Temporarily reserves selected seats while an attendee completes the booking process.

| Field | Data Type | Description |
|---|---|---|
| _id | ObjectId | Unique hold identifier |
| event | ObjectId | Reference to Event |
| user | ObjectId | Reference to User |
| seatNumbers | Array of Strings | Temporarily held seats |
| expiresAt | Date | Hold expiration time |
| createdAt | Date | Hold creation time |
| updatedAt | Date | Last update time |

**Constraints:**
- Event, user, seat numbers and expiration time are required.
- A TTL index is configured on `expiresAt` to automatically remove expired hold documents.
- An additional compound index is configured on event and seat numbers.

### 2.5 Announcement Collection

Stores announcements published by organizers for events.

| Field | Data Type | Description |
|---|---|---|
| _id | ObjectId | Unique announcement identifier |
| event | ObjectId | Reference to Event |
| organizer | ObjectId | Reference to User |
| message | String | Announcement content |
| createdAt | Date | Creation timestamp |
| updatedAt | Date | Last update timestamp |

**Constraints:**
- Event, organizer and message are required.
- Message length cannot exceed 1,000 characters.

## 3. Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ EVENT : organizes
    USER ||--o{ BOOKING : makes
    USER ||--o{ SEAT_HOLD : creates
    USER ||--o{ ANNOUNCEMENT : publishes
    EVENT ||--o{ BOOKING : contains
    EVENT ||--o{ SEAT_HOLD : has
    EVENT ||--o{ ANNOUNCEMENT : contains

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string role
    }

    EVENT {
        ObjectId _id PK
        ObjectId organizer FK
        string title
        string venue
        date startsAt
        number price
        number seats
        array bookedSeats
        string status
    }

    BOOKING {
        ObjectId _id PK
        ObjectId event FK
        ObjectId attendee FK
        array seatNumbers
        number amount
        string status
        string qrToken
        date checkedInAt
    }

    SEAT_HOLD {
        ObjectId _id PK
        ObjectId event FK
        ObjectId user FK
        array seatNumbers
        date expiresAt
    }

    ANNOUNCEMENT {
        ObjectId _id PK
        ObjectId event FK
        ObjectId organizer FK
        string message
    }
```

## 4. Relationships

- One organizer can create multiple events.
- One attendee can make multiple bookings.
- One event can contain multiple bookings.
- One user can create multiple temporary seat holds.
- One event can have multiple temporary seat holds.
- One organizer can publish multiple announcements.
- One event can contain multiple announcements.

## 5. Database Indexing

The application defines the following indexes:

| Collection | Index | Purpose |
|---|---|---|
| User | Unique email | Prevent duplicate email accounts |
| SeatHold | expiresAt (TTL) | Automatically remove expired holds |
| SeatHold | event + seatNumbers | Support event and seat-based lookups |

## 6. Data Integrity

EventHub uses MongoDB transactions for important booking operations, including seat holds, bookings and cancellations.

Transactions help maintain consistency when multiple database writes must succeed together.

A MongoDB replica-set deployment is required for transaction support.

## 7. Security Considerations

- Passwords are stored using bcrypt hashing.
- JWT authentication protects private API endpoints.
- Role-based authorization restricts organizer operations.
- Signed QR tokens are used for ticket verification.
- Database credentials and secret keys are stored in environment variables.