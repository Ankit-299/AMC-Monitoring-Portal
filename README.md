# AMC Monitoring Portal

A full-stack web portal for managing annual maintenance contract (AMC) tasks. Admins create recurring maintenance tasks and assign them to users; users complete, track, and report on their assigned work. The app runs in a demo/mock mode out of the box, with a real Express + MongoDB backend ready to plug in.

## Tech Stack

**Frontend**
- React 18 + TypeScript
- Vite (dev server on port `8080`)
- React Router 6 (SPA routing)
- TailwindCSS 3 + Radix UI (shadcn-style component set in `src/components/ui/`)
- TanStack React Query
- Recharts / Chart.js for dashboards and reports
- Zod + React Hook Form for validation

**Backend**
- Node.js + Express 5
- MongoDB via Mongoose 9
- JWT auth with bcryptjs

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or remote) — only needed if you're using the real backend

### Install

```bash
npm install
cd backend && npm install
```

### Run the frontend

```bash
npm run dev
```

Open http://localhost:8080.

### Run the backend (optional)

```bash
cd backend
npm run dev
```

The backend starts on port `5000` and expects a MongoDB connection string plus a JWT secret in `backend/.env`:

```
MONGO_URI=mongodb://127.0.0.1:27017/amc_portal
JWT_SECRET=your-secret-key
PORT=5000
```

The frontend talks to the backend at `http://localhost:5000/api` (defined in `src/services/api.ts`). There's also a `.env.example` at the repo root with the Vite-side variables if you need to override anything.

## Demo Mode

The app works without a backend. It falls back to mock data stored in `localStorage`, and a banner on the login page makes it clear you're in demo mode.

**Demo accounts:**

| Role  | Email          | Password  |
| ----- | -------------- | --------- |
| Admin | admin@amc.com  | admin123  |
| User  | john@amc.com   | john123   |
| User  | jane@amc.com   | jane123   |
| User  | mike@amc.com   | mike123   |
| User  | sarah@amc.com  | sarah123  |

Demo mode is controlled from `src/config/mockMode.ts`. To point at a real backend, flip the mock flag off and set `VITE_API_BASE_URL` to your API.

## Project Structure

```
task/
├── src/                       # Frontend
│   ├── App.tsx                # Router, providers, global error boundary
│   ├── pages/                 # Route components
│   │   ├── admin/             # Dashboard, task management, monitor, users, reports,
│   │   │                      # maintenance, remarks, notifications, profile
│   │   └── user/              # Dashboard, tasks, history, schedule, remarks,
│   │                          # notifications, reports, profile
│   ├── components/            # ui/ (shadcn), Layout, ErrorBoundary, MockModeBanner
│   ├── context/               # AuthContext, TaskContext
│   ├── services/              # api, authService, taskService, activityService, mockDataService
│   ├── hooks/                 # Custom hooks
│   ├── lib/                   # cn() utility and friends
│   ├── config/                # mockMode config
│   ├── data/                  # Static/mock data
│   ├── types/                 # TypeScript types
│   └── utils/
├── backend/                   # Express API
│   ├── server.js              # Entry point
│   ├── routes/                # auth.js, task.js
│   ├── middleware/            # authMiddleware, roleMiddleware
│   └── models/                # User, Task (Mongoose)
├── index.html
├── vite.config.ts
├── tailwind.config.ts
└── package.json
```

## Features

- **Role-based access** — `admin` and `user` roles; routes are protected on both frontend and backend.
- **Task management** — admins create tasks (daily / weekly / monthly), either assigned to every user at once or to a specific person.
- **Task monitoring** — admins see the status of all tasks across all users; users see their own queue plus history and schedule.
- **Reports & analytics** — chart-based dashboards and report views per role.
- **Notifications & remarks** — separate feeds for admins and users.
- **User management** — list users, roles, post and department info.
- **Demo / offline support** — everything runs on mock data in `localStorage` when no backend is present.

## API Endpoints

### Auth (`/api/auth`)

| Method | Endpoint    | Access | Description               |
| ------ | ----------- | ------ | ------------------------- |
| POST   | `/register` | Public | Create a user             |
| POST   | `/login`    | Public | Log in, returns a JWT     |
| GET    | `/users`    | Auth   | List all users            |

### Tasks (`/api/tasks`)

| Method | Endpoint            | Access | Description                                  |
| ------ | ------------------- | ------ | -------------------------------------------- |
| POST   | `/create`           | Admin  | Create a task and assign to all users        |
| POST   | `/assign`           | Admin  | Assign an existing task to a specific user   |
| GET    | `/all`              | Admin  | List every task (with assignee info)         |
| GET    | `/my`               | Auth   | List the current user's tasks                |
| GET    | `/user/:id`         | Auth   | List a specific user's tasks                 |
| PUT    | `/complete/:id`     | User   | Mark a task complete (only your own)         |

### Misc

| Method | Endpoint      | Access | Description               |
| ------ | ------------- | ------ | ------------------------- |
| GET    | `/api/health` | Public | Health check              |
| GET    | `/api/ping`   | Public | Simple ping               |
| GET    | `/api/secret` | Auth   | Protected-route example   |
| GET    | `/api/admin`  | Admin  | Admin-only route example  |

## Data Models

**User** — `name`, `email` (unique), `passwordHash`, `role` (`admin`/`user`), `post`, `department`, timestamps.

**Task** — `title`, `description`, `category` (daily/weekly/monthly), `frequency`, `status` (`pending`/`completed`), `assignedTo` (User ref), `assignedToName`, `completedAt`, `createdAt`.

## Authentication

- Passwords hashed with bcryptjs.
- JWT tokens expire after 2 hours; stored client-side in `localStorage` along with the user object.
- Roles are normalized to `admin`/`user` on both register and login (e.g. `IT_ADMIN`, `SUPER_ADMIN` all map to `admin`).
- The auth flow, mock fallback, and network-status detection live in `src/context/AuthContext.tsx`.

## Error Handling

A global `ErrorBoundary` (`src/components/ErrorBoundary.tsx`) wraps the app, and a per-component boundary is used on the admin pages. Crashes render a friendly message with a retry button instead of a blank screen. The API layer (`src/services/api.ts`) throws typed `ApiError`s with status codes, so callers can react to 4xx/5xx/timeouts rather than swallowing generic failures.

One past bug worth knowing about: `getAllUsers()` is async, so any component that uses it must `await` the result before calling `.filter()`/`.map()` on it (see `src/pages/admin/UserManagement.tsx`). The error boundary catches cases like this if one ever slips through.

## Scripts

| Command                 | Description                        |
| ----------------------- | ---------------------------------- |
| `npm run dev`           | Vite dev server with HMR           |
| `npm run build`         | Production build                   |
| `npm run typecheck`     | TypeScript check (`tsc`)           |
| `npm test`              | Run Vitest suite                   |
| `npm run format.fix`    | Format everything with Prettier    |
| `cd backend && npm run dev` | Backend with nodemon (port 5000) |
| `cd backend && npm start`   | Backend with plain node          |

## Environment Variables

Root `.env` (Vite):

| Variable                      | Description                             |
| ----------------------------- | --------------------------------------- |
| `VITE_API_BASE_URL`           | Backend API base URL                    |
| `VITE_WS_URL`                 | WebSocket URL (future use)              |
| `VITE_MAX_FILE_SIZE`          | Max upload size in bytes                |
| `VITE_ALLOWED_FILE_TYPES`     | Comma-separated allowed MIME types      |
| `VITE_JWT_EXPIRY`             | JWT expiry in seconds                   |
| `VITE_REFRESH_TOKEN_EXPIRY`   | Refresh-token expiry in seconds         |

Backend `backend/.env`:

| Variable     | Description                     |
| ------------ | ------------------------------- |
| `MONGO_URI`  | MongoDB connection string       |
| `JWT_SECRET` | JWT signing secret              |
| `PORT`       | Backend port (default `5000`)   |

## Testing

Unit tests use Vitest. Keep tests next to the code they cover with a `.spec.ts` suffix (e.g. `src/lib/utils.spec.ts`).

```bash
npm test
```

## Deployment Notes

- Build the frontend with `npm run build` and serve the `dist/` output behind any static host.
- Set `VITE_API_BASE_URL` to the production API and flip mock mode off.
- Point the backend at a real MongoDB instance via `MONGO_URI` and set a strong `JWT_SECRET` in production.
- The backend currently enables CORS for `http://localhost:8080` only — widen the origin list before deploying.
