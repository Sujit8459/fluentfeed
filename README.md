# FluentFeed

## 1. Project Overview

FluentFeed is a web application for English learners who want to find compatible speaking partners
and practice together. It addresses the difficulty of finding a suitable partner and starting a
focused conversation by combining profile-based matching, connection requests, shared practice
topics, and short voice calls in one workflow.

## 2. Features

- Create and edit a learner profile with English level, learning goal, native language, country,
  preferred time, username, and bio.
- Find ranked practice partners using compatibility filters and match reasons.
- Send, accept, reject, and view connection requests.
- Start practice missions for accepted connections with one shared topic per attempt.
- Make voice-only practice calls with mute, answer, decline, end-call, and timeout behavior.
- Receive incoming practice calls anywhere in the application.
- Enforce one waiting or active call per user and report busy users to additional callers.

## 3. Tech Stack

- Frontend: React 19, TypeScript, Vite, React Router, Tailwind CSS, and lucide-react.
- Backend: Node.js, Express, TypeScript, Zod, and Socket.IO.
- Database: PostgreSQL using the `pg` driver and parameterized SQL.
- Calling: WebRTC audio with Socket.IO for realtime notifications and signaling.

## 4. Project Structure

```text
client/
  src/
    components/  Application, calling, and shared UI
    hooks/       Browser identity hook
    pages/       Routed application screens
    services/    Typed HTTP client
    types/       Client API and domain types
    utils/       Compatibility and shared helpers
server/
  src/
    controllers/ Request handlers
    db/          Schema, migrations, pool, and seed script
    middleware/  Async and error handling
    routes/      Express routes
    services/    Matching, practice state, and realtime notifications
    utils/       Database mapping and validation
    app.ts       Express application
    server.ts    HTTP and Socket.IO entry point
```

## 5. Prerequisites

- Node.js 18 or newer.
- PostgreSQL-compatible database, with Neon used for the development database.
- npm and a configured database connection string.
- A modern browser with microphone support for voice calls.

## 6. Environment Variables

Create `server/.env` locally. Use a development or test database and never commit credentials.

```text
PORT=4000
DATABASE_URL=<development-or-test-postgresql-connection-string>
CLIENT_ORIGIN=http://localhost:5173
FLUENTFEED_SEED_ENV=development
```

The client uses the Vite proxy for API requests. Set `VITE_SOCKET_URL` only when Socket.IO is not
served at `http://localhost:4000`.

## 7. Installation & Setup

Install dependencies:

```bash
cd server
npm install
cd ../client
npm install
```

Configure `server/.env`, then apply the database schema from `server/`:

```bash
cd server
npm run db:schema
npm run db:practice
```

For an older database that needs the username migration, run `npm run db:users` before seeding.
Seed the development database with:

```bash
npm run db:seed
```

## 8. Running the Project

### Server

```bash
cd server
npm run dev
```

The API and Socket.IO server listen on `http://localhost:4000` by default. Use `npm run build` to
compile the server and `npm start` to run the compiled output.

### Client

In a second terminal:

```bash
cd client
npm run dev
```

Open `http://localhost:5173` in a browser.

## 9. Database Seed

`npm run db:seed` runs from `server/` and recreates ten dummy learner users. The users have unique
UUIDs and usernames and cover different English levels, learning goals, native languages,
countries, preferred times, and bios. They are ordinary database rows and can be used to test
matching, connections, incoming calls, busy behavior, and practice sessions.

The seed removes existing development/test users and connections before inserting the dummy users.
It runs only when `FLUENTFEED_SEED_ENV=development` or `FLUENTFEED_SEED_ENV=test` is set. If the
variable is missing or has another value, the script refuses to run before changing the database.
It must never be pointed at a production database.

## 10. API Overview

All REST endpoints use the `/api` prefix.

### System

- `GET /api/health` - Health check.

### Profiles and Users

- `POST /api/profile` - Create a profile.
- `GET /api/profile/:id` - Get a profile.
- `PUT /api/profile/:id` - Update a profile.
- `GET /api/users` - List users with optional level, goal, country, time, and exclusion filters.
- `GET /api/matches/:userId` - Get ranked partner matches with optional filters.

### Connections

- `POST /api/connections` - Send a connection request.
- `GET /api/connections/:userId` - Get incoming, outgoing, and connected relationships.
- `PUT /api/connections/:id` - Accept or reject a pending request.

### Practice

- `GET /api/practice/:connectionId?userId=:userId` - Get the current practice attempt.
- `POST /api/practice/:connectionId/start` - Start a mission or answer an incoming call.
- `POST /api/practice/:connectionId/end` - Decline, cancel, or end the current attempt.

Practice is available only for accepted connections.

## 11. Practice Calling Flow

1. User A starts a practice mission for an accepted connection.
2. User B receives an incoming call notification anywhere in the application.
3. B can answer or decline the call.
4. The call rings for 20 seconds.
5. Answering activates a voice-only WebRTC call using the same topic for both users.
6. The active call ends after five minutes at most, or when either user ends it.
7. If B does not answer, the waiting session expires.
8. A later attempt creates a new practice session and topic.

A user can have only one waiting or active practice call across all connections. Additional calls
are rejected while the user is busy, and the blocked caller receives an unavailable response.
Expired, cancelled, and ended sessions do not keep users busy.

## 12. WebRTC & Socket.IO Architecture

The server stores practice-session state in PostgreSQL and uses Socket.IO to identify users, notify
receivers of incoming calls, broadcast session state, join practice rooms, and relay WebRTC offers,
answers, and ICE candidates. The client maintains one identified Socket.IO connection through
`PracticeSocketProvider`.

`IncomingPracticeCall` displays calls across the application. `VoiceCall` requests microphone audio,
creates the peer connection, exchanges signaling data, handles mute and end-call actions, and
cleans up tracks, listeners, rooms, and peer connections. The application has no video calling.

## 13. Development Notes

- Authentication is intentionally out of scope. The current profile UUID is stored in browser
  `localStorage`.
- Matching is deterministic and calculated on the server.
- Practice topics are generated from one server-side predefined list when a new session is created.
- Practice sessions allow historical attempts while enforcing one current attempt per connection.
- Run `npm run lint` from `client/` for frontend lint checks.
- Run `npm run build` from both `client/` and `server/` before submitting changes.

## 14. Current Limitations

- There is no authentication, authorization, or production account lifecycle.
- WebRTC requires microphone permission and uses the browser's default peer connection settings.
- Cross-network calls may require TURN infrastructure, which is not configured in this project.
- There are no automated API or browser end-to-end tests in the repository.
- The project is a development prototype without production deployment, monitoring, or rate limiting.
