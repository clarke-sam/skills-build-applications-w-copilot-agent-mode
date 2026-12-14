# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Keep React components focused on rendering and use the shared API client for requests. Show accessible loading, success, empty, and error states.
- Logic tier decision: Keep routes thin and put validation and capability behavior in explicit service functions. Return deliberate 4xx responses for invalid input.
- Data tier decision: Enforce required fields and sensible defaults in Mongoose schemas. Keep seed operations idempotent and preserve unrelated records.
- Activity tracking approach: Validate input and both existing references before creating an activity. Store the submitted user, team, type, and minutes; calculate points from minutes and set the occurrence time in the service.
- Team management approach: Require a name, preserve the submitted name and mascot, and validate member references before creating a team.
- Leaderboard approach: Sum activity points per team, sort totals highest-first, and assign 1-based ranks.
- Workout suggestions approach: Find the user by email, use their goal or recent activity to choose the first matching workout, include a reason, and return a 4xx for an unknown user.

## Test plan

- Baseline run: `npm test --prefix octofit-tracker/backend` (8 failed, 1 passed). The seed test passed; the failures identify missing schema constraints and incomplete activity/team, leaderboard, and workout behavior.
- Baseline run: `npm test --prefix octofit-tracker/frontend` (15 failed). The page components are still placeholders and do not fetch or present the contract states.
- Data-tier check: `npm run test:data --prefix octofit-tracker/backend` — failures indicate model validation/defaults or idempotent, non-destructive seed behavior is incorrect.
- API check: `npm run test:api --prefix octofit-tracker/backend` — failures indicate endpoint behavior, validation/status codes, leaderboard output, or workout recommendations do not meet the API contract.
- Frontend check: `npm test --prefix octofit-tracker/frontend` — failures indicate missing API rendering, user-specific request behavior, or accessible loading, empty, and error states.
- Backend build: `npm run build --prefix octofit-tracker/backend` — catches backend TypeScript errors; not run for this baseline.
- Frontend build: `npm run build --prefix octofit-tracker/frontend` — catches frontend TypeScript or Vite build errors; not run for this baseline.
