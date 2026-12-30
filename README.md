# EventHub — Tech Conference & Event Management Platform

A full-stack MERN application for discovering tech events, booking seats, generating digital tickets, and managing event check-ins. Built as part of the Code-A-Nova Full Stack Development Month 2 assignment.

## Project Overview

EventHub provides two user roles:

- **Attendees:** Browse events, select seats, book tickets, and access QR-based digital tickets.
- **Organizers:** Create and manage events, monitor bookings and revenue, and verify attendee tickets through QR check-in.

## Technology Stack

### Frontend
- React 18
- Vite
- React Router
- Zustand
- TanStack React Query
- Axios
- Tailwind CSS
- Socket.IO Client
- html5-qrcode

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT authentication
- bcryptjs
- Socket.IO
- QR code generation and signed ticket tokens

### Testing
- Jest
- Supertest

## Features

### Authentication and Authorization
- Attendee and organizer registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Server-side role-based access control.

### Attendee Features
- Browse available events.
- View event details and available seats.
- Select seats and create temporary seat holds.
- Two-minute seat-hold expiration.
- Simulated ticket payment.
- View booked tickets and QR codes.
- Cancel eligible bookings.

### Organizer Features
- Create and manage events.
- View event booking statistics.
- Monitor revenue and seats sold.
- Verify attendee tickets using signed QR tokens.
- QR scanning interface with manual token-entry support.
- Prevent duplicate check-ins.

### Real-Time and Booking Features
- Socket.IO event-specific rooms for seat updates.
- MongoDB transaction-based booking operations.
- Signed QR ticket tokens for check-in verification.
- Booking and cancellation handling.

## Project Structure

```text
EventHub/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── app.js
│   │   ├── server.js
│   │   └── socket.js
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   ├── store.js
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
│
├── docs/
├── .gitignore
└── README.md
```

## Local Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account or another MongoDB replica-set deployment
- Git

### 1. Clone the repository

```bash
git clone https://github.com/sanskruti26005/EventHub.git
cd EventHub
```

### 2. Configure the backend

```bash
cd backend
```

Create your environment file:

```powershell
copy .env.example .env
```

Configure the following variables in `backend/.env`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
QR_SECRET=your_qr_secret
CLIENT_URL=http://localhost:5173
```

Install dependencies and start the backend:

```bash
npm install
npm run dev
```

Backend health endpoint:

`http://localhost:5000/api/health`

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
```

Create the environment file:

```powershell
copy .env.example .env
```

Configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Install dependencies and start the frontend:

```bash
npm install
npm run dev
```

Frontend URL:

`http://localhost:5173`

## Testing

Run backend tests:

```bash
cd backend
npm test
```

Build the frontend for production:

```bash
cd frontend
npm run build
```

The current automated backend test suite includes a health endpoint smoke test. Additional authentication, booking, cancellation, and check-in tests are planned.

## Database

EventHub uses MongoDB and Mongoose for data storage.

MongoDB transactions require a replica-set deployment. MongoDB Atlas is suitable for this purpose.

Never commit real `.env` files or database credentials.

## Deployment

The intended deployment setup is:

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

Configure the production environment variables with the deployed frontend and backend URLs.

Deployment links will be added after deployment is completed.

## Important Notes

- The payment functionality is a simulated payment flow, not a real payment gateway.
- Camera-based QR scanning requires browser camera permission and a supported camera.
- Manual signed-token entry is available as an alternative check-in method.
- Production payment integration, email notifications, password recovery, and additional automated tests are potential future improvements.

## Repository

GitHub: https://github.com/sanskruti26005/EventHub

