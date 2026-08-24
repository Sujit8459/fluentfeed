# FluentFeed

FluentFeed is an English practice partner matching application. Users create a profile, find compatible practice partners, send connection requests, and practice together using short discussion missions.

## Live Demo
https://your-vercel-url.vercel.app

## GitHub
https://github.com/your-username/fluentfeed

## Features
- Create and edit a learner profile
- Find the top compatible English practice partners
- Compatibility score based on profile information
- Filter partners by English level, learning goal, country, and preferred time
- Send connection requests
- Accept or reject connection requests
- View incoming, outgoing, and connected requests
- View compatibility details with a connected partner
- Start a random practice mission with a connected partner
- Responsive interface for desktop and mobile
- Loading, empty, error, and success states

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide React

### Backend
- Node.js
- Express
- TypeScript
- Zod

### Database
- PostgreSQL
- `pg`
- Raw SQL

No ORM is used. The application uses SQL queries through the PostgreSQL driver.

## Project Structure

```text
fluentfeed/
├── client/
│   └── src/
│       ├── components/
│       │   └── ui/
│       ├── pages/
│       ├── hooks/
│       ├── services/
│       ├── types/
│       └── utils/
│
└── server/
    └── src/
        ├── controllers/
        ├── db/
        ├── middleware/
        ├── routes/
        ├── services/
        └── utils/
```

## Matching Algorithm

Partners are ranked using a fixed scoring system:

- Same learning goal: +40
- Same English level: +25
- Same preferred time: +20
- Same country: +10
- Same native language: +5

Maximum score is 100. The current user is excluded from their own results. Matches are sorted by score, highest first. Without filters, the top 5 are returned. With one or more filters applied, all matching candidates are returned, sorted by score. Filtering is applied on the backend, not the frontend.

## Practice Mission

Once two users are connected, a random discussion topic is shown along with a 5-minute duration and instructions. Users can request a new topic. Topics come from a predefined list and are not stored in the database.

## Database

**users**

- id — uuid, primary key
- name — varchar(80), not null
- english_level — varchar(20), not null, CHECK: Beginner / Intermediate / Advanced
- learning_goal — varchar(40), not null, CHECK: IELTS / TOEFL / Job Interview / Daily Communication / Business English
- native_language — varchar(60), not null
- country — varchar(60), not null
- preferred_time — varchar(20), not null, CHECK: Morning / Afternoon / Evening / Night
- bio — varchar(280), default empty string
- created_at — timestamptz, default now()
- updated_at — timestamptz, default now(), updated via trigger

Indexes on english_level, learning_goal, country, preferred_time.

**connections**

- id — uuid, primary key
- sender_id — uuid, not null, FK to users(id), on delete cascade
- receiver_id — uuid, not null, FK to users(id), on delete cascade
- status — varchar(10), default 'pending', CHECK: pending / accepted / rejected
- created_at — timestamptz, default now()
- updated_at — timestamptz, default now(), updated via trigger

- CHECK (sender_id <> receiver_id) prevents self-connections.
- A unique index on (LEAST(sender_id, receiver_id), GREATEST(sender_id, receiver_id)) prevents duplicate requests in either direction.
- Indexes on sender_id, receiver_id, status.

## API Endpoints

Base path: /api

- GET /health — health check
- POST /profile — create a profile
- GET /profile/:id — get a profile
- PUT /profile/:id — update a profile
- GET /users — list users, filterable by englishLevel, learningGoal, country, preferredTime
- GET /matches/:userId — ranked matches for a user, same filters as /users
- POST /connections — send a connection request, body: { senderId, receiverId }
- GET /connections/:userId — returns { incoming, outgoing, connected }
- PUT /connections/:id — update status, body: { status: "accepted" or "rejected" }

Error responses return { error, message } with an appropriate status code (400 for invalid input, 404 for missing records, 409 for duplicate connections or invalid status transitions).

## Environment Variables

server/.env
```
PORT=4000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/fluentfeed
CLIENT_ORIGIN=http://localhost:5173
```

client/.env (optional, only needed for a separate-origin deployment)
```
VITE_API_URL=
```

## Setup

Requires Node 18+ and PostgreSQL.

```bash
createdb fluentfeed

cd server
npm install
cp .env.example .env
npm run db:schema
npm run db:seed
npm run dev

cd client
npm install
npm run dev
```

Frontend runs on localhost:5173, backend on localhost:4000. The frontend proxies /api requests to the backend in development.

## Deployment

Database hosted on Neon (requires SSL, handled automatically based on DATABASE_URL). Backend deployed with DATABASE_URL and CLIENT_ORIGIN set. Frontend deployed with VITE_API_URL pointing to the backend's /api path. CLIENT_ORIGIN on the backend must match the deployed frontend URL for CORS to work.

## Assumptions

- No authentication, per the assignment scope. The current user is identified by a profile id stored in the browser's localStorage.
- Top 5 matches are returned only when no filters are applied. With filters applied, all matching results are returned, sorted by score.
- A connection is treated as a single relationship regardless of which user sent the request.
- Practice mission topics are a static list, not stored in the database.
- Bio is limited to 280 characters.

## What Could Be Improved

- Automated tests (unit tests for the matching logic, integration tests for the API)
- Pagination for /users and /matches
- Optimistic UI updates instead of refetching after connection actions
- Rate limiting on connection requests
