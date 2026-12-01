# EventHive API

EventHive is a REST API for creating events and booking tickets. It uses TypeScript, Express 5, PostgreSQL with the native `pg` Pool, native JavaScript validation, bcrypt, and JWT authentication.

## Prerequisites

- Node.js 22 or 24
- PostgreSQL

## Setup

1. Run `npm install`.
2. Copy `.env.example` to `.env` and configure the environment variables.
3. Initialize PostgreSQL using `database/schema.sql`.
4. Run `npm run dev`.

The default server URL is `http://localhost:5000`.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_SECRET` | Yes | Secret used to sign JWT tokens |
| `JWT_EXPIRES_IN` | No | Token lifetime, such as `7d` |
| `PORT` | No | HTTP port, defaults to `5000` |
| `NODE_ENV` | No | Set to `production` to hide internal error details |

## Deploying to Vercel

Vercel's Express framework support detects the default-exported Express app in
`src/app.ts` and deploys it as a Function. No `vercel.json` or separate API
entry point is needed. The app is exported without starting an HTTP listener;
`src/server.ts` remains the entry point for local development.

Set the Vercel project root to this directory (`eventhive`) and configure
`DATABASE_URL` and `JWT_SECRET` in the Vercel project environment variables.
Use the pooled connection string from Neon for `DATABASE_URL` to support
serverless scaling. `JWT_EXPIRES_IN` is optional and defaults to `7d`. `PORT`
is only used by the local `server.ts` process and does not need to be configured
on Vercel. The existing `GET /` route is the health check.

## API routes

Success responses use `{"success":true,"message":"...","data":...}`. Errors use `{"success":false,"message":"..."}`.

### Authentication

- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`

Signup body:

```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "secret123",
  "role": "organizer"
}
```

Login body:

```json
{
  "email": "jane@example.com",
  "password": "secret123"
}
```

Send authenticated requests with `Authorization: Bearer <token>`. Bare token headers are also accepted.

### Events

- `GET /api/v1/events` - Public event list
- `GET /api/v1/events?search=value` - Search title and description
- `GET /api/v1/events/:id` - Public single event
- `POST /api/v1/events` - Organizer only
- `PATCH /api/v1/events/:id` - Organizer owner only
- `DELETE /api/v1/events/:id` - Organizer owner only

Invalid event bodies include field-level `errors` in non-production environments.
Production responses keep the generic `Invalid event data` message and omit
validation details.

Create or update body:

```json
{
  "title": "TypeScript Workshop",
  "description": "A hands-on TypeScript workshop.",
  "category": "Technology",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 50,
  "price": 25.5
}
```

### Bookings

- `POST /api/v1/bookings` - Attendee or organizer; organizer cannot book own event
- `GET /api/v1/bookings` - Current authenticated user's bookings
- `PATCH /api/v1/bookings/:id/cancel` - Booking owner only

Create booking body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

## Commands

- `npm run dev` - Start with file watching
- `npm run type-check` - Run strict TypeScript checking
- `npm run build` - Compile to `dist/`
- `npm start` - Run compiled output
