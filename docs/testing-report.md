# EventHub — Software Testing Report

## 1. Introduction

This document describes the testing activities performed on the EventHub application.

The objective is to verify the application's core functionality, authentication, event management, booking operations, QR ticket verification and production build.

## 2. Testing Environment

| Component | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas |
| API Testing | Jest + Supertest |
| Browser | Google Chrome |
| Operating System | Windows |

## 3. Automated Testing

### Backend Test Execution

Command:

```bash
npm test
```

Test framework: Jest

API testing library: Supertest

**Recorded test result:**

| Metric | Result |
|---|---:|
| Test suites passed | 1 |
| Test suites failed | 0 |
| Tests passed | 1 |
| Tests failed | 0 |

### Health Endpoint Test

| Test Case | Expected Result | Recorded Result |
|---|---|---|
| GET `/api/health` | Return service status | Passed |

The health endpoint successfully returned the backend service status.

## 4. Frontend Production Build

Command:

```bash
npm run build
```

**Recorded result:**

- Vite production build completed successfully.
- 1,824 modules transformed.
- Production assets generated in the `dist` directory.

A large JavaScript chunk warning was reported during the build. It did not prevent successful compilation.

## 5. Manual Functional Testing

The following functionality was manually exercised during development.

| Test Case | Expected Behaviour | Observed Result |
|---|---|---|
| Organizer registration/login | Organizer can access dashboard | Passed |
| Attendee registration/login | Attendee can access attendee features | Passed |
| Event creation | Organizer can publish an event | Passed |
| Event browsing | Published event appears in Explore | Passed |
| Seat selection | Attendee can select available seats | Passed |
| Ticket booking | Booking is created successfully | Passed |
| Dashboard statistics | Booking and revenue figures update | Passed |
| QR ticket generation | Attendee receives a QR ticket | Passed |
| Manual QR token check-in | Valid ticket is accepted | Passed |
| Duplicate check-in | Already checked-in ticket is rejected | Passed |
| Ticket cancellation | Eligible booking can be cancelled | Passed |
| Checked-in ticket cancellation | Cancellation is rejected | Passed |
| Seat availability after cancellation | Released seats become available | Passed |
| Organizer scanner interface | Scanner interface renders | Passed |

## 6. Pending Verification

The following tests have not yet been fully verified:

- Successful camera-based QR scanning using a physical camera.
- QR image upload scanning.
- CSV export with authenticated organizer access.
- Attendee roster and announcement workflows.
- Concurrent booking and seat-hold race conditions.
- Automated authentication and authorization tests.
- Automated booking, cancellation and QR check-in tests.
- Production deployment and live API verification.

## 7. Known Limitations

- Payment processing is simulated; no real payment gateway is connected.
- The automated test suite currently contains only a health endpoint smoke test.
- Camera-based QR scanning has not yet been fully validated.
- Additional security, performance and concurrency testing is required before production use.

## 8. Conclusion

The EventHub application has successfully completed its initial frontend production build and backend health endpoint test.

Core user workflows, including authentication, event creation, booking, ticket generation, manual QR check-in and cancellation rules, were exercised manually during development.

Further automated testing, camera scanning verification and deployment validation remain necessary.