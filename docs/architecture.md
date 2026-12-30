# EventHub — System Architecture

## 1. Architecture Overview

EventHub follows a client-server architecture using the MERN stack.

The React frontend communicates with the Express backend through REST APIs. The backend handles authentication, event management, bookings, QR verification and database operations.

Socket.IO provides real-time seat availability updates.

## 2. Architecture Diagram

```mermaid
flowchart TD
    A[Attendee / Organizer] --> B[React Frontend]
    B --> C[React Router]
    B --> D[Axios API Client]
    B --> E[Zustand State Management]
    B --> F[Socket.IO Client]

    D --> G[Express.js Backend]
    F <--> H[Socket.IO Server]

    G --> I[Authentication Middleware]
    I --> J[API Routes]

    J --> K[Auth Routes]
    J --> L[Event Routes]
    J --> M[Booking Routes]
    J --> N[Organizer Routes]

    K --> O[MongoDB / Mongoose]
    L --> O
    M --> O
    N --> O

    M --> P[Signed QR Ticket Token]
    P --> Q[QR Code Generation]
    Q --> B

    B --> R[Organizer QR Scanner]
    R --> M

    H <--> L
    H --> S[Event-Specific Socket Rooms]
    S --> B
```

## 3. Frontend Architecture

The frontend is developed using React 18 and Vite.

Main responsibilities:

- Display event listings and event details.
- Provide registration and login interfaces.
- Manage attendee and organizer dashboards.
- Allow seat selection and ticket booking.
- Display digital QR tickets.
- Provide the organizer QR scanning interface.

State management:
- Zustand manages authentication state.
- TanStack React Query manages API data fetching and caching.
- Axios communicates with backend APIs.
- Socket.IO Client receives real-time seat updates.

## 4. Backend Architecture

The backend uses Node.js and Express.js.

Main responsibilities:

- Authenticate users using JWT.
- Enforce attendee and organizer roles.
- Manage events and bookings.
- Validate seat availability.
- Process booking and cancellation operations.
- Generate and verify signed QR ticket tokens.
- Handle organizer check-ins.
- Broadcast seat availability changes.

### Backend Layers

| Layer | Responsibility |
|---|---|
| Routes | Handle API requests |
| Middleware | Authentication and authorization |
| Models | Define MongoDB schemas |
| Config | Database connection |
| Socket | Real-time communication |
| Server | Start HTTP and Socket.IO servers |

## 5. Database Architecture

MongoDB stores the application's persistent data.

Main collections:

- Users
- Events
- Bookings
- SeatHolds
- Announcements

Mongoose provides schema definitions and database operations.

## 6. Authentication Flow

1. User registers or logs in.
2. Backend validates the credentials.
3. Passwords are checked using bcrypt.
4. Backend generates a JWT.
5. Frontend stores the authenticated session.
6. Protected API requests include the JWT.
7. Authentication middleware verifies the token and user role.

## 7. Booking Flow

1. Attendee selects an event.
2. Attendee selects available seats.
3. Backend creates a temporary seat hold.
4. The hold expires after two minutes.
5. Attendee completes the simulated payment flow.
6. Backend processes booking operations using MongoDB transactions.
7. A signed QR ticket token is generated.
8. Attendee can access the ticket from My Tickets.

## 8. QR Check-in Flow

1. Attendee opens their digital ticket.
2. Organizer accesses the check-in interface.
3. Organizer scans the attendee's QR code or enters the signed token manually.
4. Backend verifies the token.
5. Backend checks the associated booking.
6. If valid and not previously checked in, the booking is marked as checked in.
7. Duplicate check-ins are rejected.

## 9. Real-Time Communication

Socket.IO is used for event-specific communication.

- Clients join the relevant event room.
- Seat availability updates are broadcast to that event's room.
- Other event rooms do not receive unrelated seat updates.

## 10. Deployment Architecture

Planned deployment:

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

The frontend communicates with the deployed backend using the configured API URL.