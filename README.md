# FluentFeed — Practice Partners

A working prototype of FluentFeed's practice-partner matching product. Learners create an English
profile, get ranked against other learners with a transparent match score, send connection
requests, and once connected, get a randomly assigned daily practice mission.

## Features

- Profile creation and editing (name, level, goal, native language, country, preferred time, bio)
- Backend-computed **Top 5 matches**, ranked by a weighted compatibility score with visible reasons
- Server-side filtering by English level, learning goal, country, and preferred time
- Connection requests: send, accept, reject — with duplicate and self-connection prevention
- Incoming / Outgoing / Connected views
- Connected-partner recap screen with a compatibility summary
- Practice Mission: a random discussion topic (5-minute prompt) per connection, with a shuffle
- Polished loading, empty, and error states throughout (no browser alerts)
- Fully responsive, mobile-first layout

## Tech Stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, lucide-react
**Backend:** Node.js, Express, TypeScript, Zod (validation)
**Database:** PostgreSQL (`pg` driver, no ORM — raw parameterized SQL)

No authentication is implemented. The assignment scope doesn't require login/signup: a profile is
created once and its id is kept in the browser's `localStorage` as the "current user" for the
session — this is a deliberate simplification, not an oversight (see Assumptions below).

## Architecture

```
fluentfeed/
├── client/                  Vite + React + TS frontend
│   └── src/
│       ├── components/      Navbar, PartnerCard, ConnectionCard, MissionCard, MatchScore,
│       │   └── ui/          Toast, FilterBar + Button, Badge, FormControls, primitives, States
│       ├── pages/            Landing, Profile, FindPartners, Connections,
│       │                     ConnectedPartner, PracticeMission
│       ├── services/api.ts  Typed fetch wrapper around the Express API
│       ├── hooks/            useCurrentUserId (localStorage-backed identity)
│       ├── types/            Shared TS types mirroring the API contract
│       └── utils/            constants, matching-display helper, mission topic list, cn()
└── server/                  Express + TS backend
    └── src/
        ├── db/               pool.ts, schema.sql, seed.ts, runSchema.ts
        ├── services/matching.ts   Pure scoring/ranking logic (unit-testable, no I/O)
        ├── controllers/      profile, users, matches, connections
        ├── routes/           one file per resource, thin — controllers hold logic
        ├── middleware/       asyncHandler + centralized errorHandler (Zod, Postgres, ApiError)
        └── utils/            DB-row → API-DTO mappers, Zod schemas
```

The matching algorithm lives **only** on the backend (`server/src/services/matching.ts`). The
frontend never re-derives who is a "match" — it only re-derives a *display* compatibility recap
for the already-connected-partner screen, using the same weights, purely for showing "why you're
compatible" after the match already happened server-side.

## Database Schema

**`users`**

| column           | type          | constraints                                             |
|------------------|---------------|----------------------------------------------------------|
| id               | uuid          | PK, `gen_random_uuid()`                                  |
| name             | varchar(80)   | NOT NULL                                                  |
| english_level    | varchar(20)   | NOT NULL, CHECK IN (Beginner, Intermediate, Advanced)     |
| learning_goal    | varchar(40)   | NOT NULL, CHECK IN (IELTS, TOEFL, Job Interview, Daily Communication, Business English) |
| native_language  | varchar(60)   | NOT NULL                                                  |
| country          | varchar(60)   | NOT NULL                                                  |
| preferred_time   | varchar(20)   | NOT NULL, CHECK IN (Morning, Afternoon, Evening, Night)   |
| bio              | varchar(280)  | NOT NULL DEFAULT ''                                       |
| created_at       | timestamptz   | NOT NULL DEFAULT now()                                    |
| updated_at       | timestamptz   | NOT NULL DEFAULT now(), auto-updated via trigger           |

Indexes on `english_level`, `learning_goal`, `country`, `preferred_time` (all filterable columns).

**`connections`**

| column       | type        | constraints                                          |
|--------------|-------------|-------------------------------------------------------|
| id           | uuid        | PK, `gen_random_uuid()`                                |
| sender_id    | uuid        | NOT NULL, FK → users(id) ON DELETE CASCADE             |
| receiver_id  | uuid        | NOT NULL, FK → users(id) ON DELETE CASCADE             |
| status       | varchar(10) | NOT NULL DEFAULT 'pending', CHECK IN (pending, accepted, rejected) |
| created_at   | timestamptz | NOT NULL DEFAULT now()                                 |
| updated_at   | timestamptz | NOT NULL DEFAULT now(), auto-updated via trigger        |

- `CHECK (sender_id <> receiver_id)` blocks self-connections at the DB level.
- A **unique index on `(LEAST(sender_id, receiver_id), GREATEST(sender_id, receiver_id))`** blocks
  duplicate requests in *either* direction — Rahul → Priya and Priya → Rahul collide on the same row.
- Indexes on `sender_id`, `receiver_id`, `status`.

## Matching Algorithm

Implemented in `server/src/services/matching.ts`, called from `GET /api/matches/:userId`.

```
score = 0
if learningGoal matches:   score += 40
if englishLevel matches:   score += 25
if preferredTime matches:  score += 20
if country matches:        score += 10
if nativeLanguage matches: score += 5
```

Maximum score: 100. The current user is excluded from their own candidate pool. Candidates are
sorted descending by score. With no filters applied, the top 5 are returned. When any filter
(level / goal / country / time) is active, all matching candidates are returned, still sorted by
score — filtering narrows the candidate pool, not the ranking logic. Each result also includes a
`reasons` array (label + points) so the UI can render "Same learning goal", "Same English level",
etc. without re-deriving anything.

This is called **"Match Score"** throughout the product — never "AI Match" or "Vector Match" —
since it's a deterministic rule-based score, not a model output.

## API Documentation

Base URL: `/api`

| Method | Path                    | Description                                                   |
|--------|--------------------------|----------------------------------------------------------------|
| GET    | `/health`                | Liveness check                                                 |
| POST   | `/profile`                | Create a profile. Body: `ProfileInput`. Returns `201`.         |
| GET    | `/profile/:id`            | Fetch one profile.                                              |
| PUT    | `/profile/:id`            | Partial update. Body: any subset of `ProfileInput`.             |
| GET    | `/users`                  | List users. Query: `englishLevel, learningGoal, country, preferredTime, excludeId`. |
| GET    | `/matches/:userId`        | Top-5 (or all, if filtered) ranked matches for a user. Same query filters as `/users`. |
| POST   | `/connections`            | Send a request. Body: `{ senderId, receiverId }`.               |
| GET    | `/connections/:userId`    | Returns `{ incoming, outgoing, connected }` for that user.      |
| PUT    | `/connections/:id`        | Body: `{ status: "accepted" \| "rejected" }`. Only valid from `pending`. |

**Error format** (all non-2xx responses):
```json
{ "error": "conflict", "message": "A connection request already exists between these users." }
```

| Status | error code             | When                                              |
|--------|-------------------------|----------------------------------------------------|
| 400    | validation_error        | Zod schema failed (missing/invalid field)          |
| 400    | self_connection          | senderId === receiverId                            |
| 404    | not_found                | Profile / user / connection doesn't exist          |
| 409    | conflict                 | Duplicate connection request (either direction)     |
| 409    | invalid_state             | Trying to accept/reject an already-resolved request |
| 500    | internal_error            | Unexpected server error                            |

## Environment Variables

`server/.env` (see `server/.env.example`):

```
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/fluentfeed
CLIENT_ORIGIN=http://localhost:5173
```

## Local Setup

**Prerequisites:** Node.js 18+, PostgreSQL 14+ running locally.

```bash
# 1. Database
createdb fluentfeed

# 2. Backend
cd server
npm install
cp .env.example .env         # edit DATABASE_URL if needed
npm run db:schema            # applies schema.sql
npm run db:seed              # inserts 10 realistic seed users
npm run dev                  # http://localhost:4000

# 3. Frontend (new terminal)
cd client
npm install
npm run dev                  # http://localhost:5173, proxies /api to :4000
```

Open `http://localhost:5173`, click **Create Profile**, fill it in, then **Find My Practice
Partner**. Vite's dev proxy forwards every `/api/*` request to the Express server, so no CORS
configuration is needed locally beyond what's already in `app.ts`.

## Seed Data

`npm run db:seed` (inside `server/`) truncates and re-inserts 10 realistic learners spanning
India, Brazil, Japan, Germany, Vietnam, Mexico, Turkey, South Korea, Nigeria — enough overlap
across goal/level/time/country/language to produce a real distribution of match scores (verified
scores from 0 up to 100 in testing, not just 0-or-100 clusters).

## Testing

The backend was tested end-to-end with a real PostgreSQL database via `curl`, not just written and
assumed correct. See the Test Report below for the full pass/fail list, including a real bug that
was found (`operator does not exist: uuid = text` — bare string params being compared against
`uuid` columns) and fixed with explicit `::uuid` casts before retesting.

The full user journey (create profile → view top-5 matches with correct scores → send connection →
receiver sees it as incoming → accept → both sides see it as connected → compatibility recap →
practice mission resolves the correct partner) was re-verified end-to-end through the same
`/api/*` path the browser uses (via the Vite dev proxy), not just against the raw backend port.

No automated headless-browser UI test was run in this environment (no network access to download a
browser binary in the sandbox this was built in) — the component code was verified via a clean
TypeScript build (`tsc -b`), a clean production bundle (`vite build`), and confirmation that every
custom Tailwind design-token class referenced in components actually compiles to real CSS. A
manual click-through in your own browser is still worth doing before submission.

## Assumptions

- No authentication: the assignment states login/signup isn't required, so "current user" is
  whichever profile id is stored in the browser's `localStorage` after profile creation.
- "Top 5" applies when no filters are active; once a filter is applied, all matching candidates are
  shown (still score-sorted), since a hard 5-cap would hide relevant filtered results.
- Practice Mission topics are a static predefined list (per the spec) and don't need a database
  table — the current topic per connection is kept in `sessionStorage`, since it's ephemeral UI
  state, not a durable business record.
- A connection is treated as one relationship regardless of who initiated it — the unique index
  prevents both directions, matching "prevent duplicate requests" in the spec.
- Bio is capped at 280 characters (a reasonable short-bio limit; not specified in the assignment).

## What I'd Improve With More Time

- Automated tests (Vitest for the matching service's pure logic, Supertest for the API routes)
  instead of manual curl-driven verification.
- Real-browser E2E tests (Playwright) — blocked in this build environment by network access, but
  should run in any normal CI setup.
- Pagination on `/users` and `/matches` for larger datasets.
- Optimistic UI updates on connect/accept/reject instead of a full refetch.
- A lightweight rate limit on `POST /connections` to prevent spam requests.
- Replacing the `localStorage`-only identity with a minimal magic-link or session mechanism if this
  ever needed to work across devices.
