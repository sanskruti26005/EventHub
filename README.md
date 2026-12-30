# EventHub — Tech Conference & Event Management Platform

A MERN monorepo starter for the Code-A-Nova Month 2 assignment.

## Stack
- React 18 + Vite, React Router, Zustand, TanStack Query, Axios, Socket.IO client
- Node.js + Express, MongoDB/Mongoose, JWT, bcrypt
- Socket.IO event rooms, signed QR ticket tokens, CSV export
- Jest + Supertest API smoke test

## Features included
- Attendee/organizer registration and login with server-side role checks
- Organizer event creation, editing, deletion, attendee roster, announcements, dashboard metrics and CSV export
- Attendee event browsing/search, seat selection, 2-minute holds, booking, simulated payment, QR ticket and ticket cancellation
- Signed QR check-in token and manual organizer check-in
- Event-scoped Socket.IO seat updates
- MongoDB transactions for hold/booking/cancellation writes (requires MongoDB Atlas or another replica-set deployment)

## Quick start (Windows PowerShell)
Open two terminals in the project folder.

### Backend
```powershell
cd backend
copy .env.example .env
# Edit .env and set MONGODB_URI and JWT_SECRET
npm.cmd install
npm.cmd run dev
```

### Frontend
```powershell
cd frontend
copy .env.example .env
npm.cmd install
npm.cmd run dev
```
Frontend: http://localhost:5173  
Backend health: http://localhost:5000/api/health

## MongoDB
Use MongoDB Atlas. Create a database user and allow your development IP in Network Access. Put the connection string in `backend/.env` as `MONGODB_URI`. Do not commit `.env`.

## Demo accounts
Register through the UI. Select `organizer` role to create events; select `attendee` to book.

## Important production notes
- The payment flow is a clearly labelled mock payment, not a real payment gateway.
- QR camera scanning is not included in this starter; use the manual signed-token check-in field in the organizer portal.
- For production, add email verification, password reset, audit logs, stronger rate limits, payment-provider integration, and a dedicated QR camera scanner.
- Deploy backend to Render and frontend to Vercel. Set `CLIENT_URL` and `VITE_API_URL` to the deployed URLs.
