# TaskFlow — Full-Stack Task Management Application

A full-stack task management application built with **React**, **TypeScript**, **Node.js**, **Express**, and **Prisma (SQLite)**.

## Features

- **Task CRUD**: Create, view, edit, and delete tasks with title, description, status (`TODO`, `IN_PROGRESS`, `COMPLETED`), priority (`LOW`, `MEDIUM`, `HIGH`, `URGENT`), due date, and team member assignee.
- **Dashboard Summary**: Live counts by status (`To Do`, `In Progress`, `Completed`), total tasks, and overdue tasks with click-to-filter support.
- **Search, Filtering & Sorting**:
  - Debounced full-text search across task titles and descriptions (`AbortController` cancels stale requests).
  - Filter by status, priority, assignee (including `Unassigned`), and overdue-only.
  - Sort by created date, due date, priority, status, or title in ascending/descending order.
- **Server-Side Pagination**: Database-backed `skip`/`take` pagination with configurable page size (`5`, `10`, `20`, `50`), total count, and page navigation metadata.
- **Team Management**: Dedicated Team Members view showing per-member task breakdown (`To Do`, `Active`, `Done`, `Overdue`), ability to add new members, filter tasks by member, or assign a new task directly.
- **Validation & Error Handling**: Strict Zod request validation on `body`, `query`, and `params`, standardized JSON error responses, and Prisma error mapping (`400`, `404`, `409`, `500`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons |
| Backend | Node.js, Express, TypeScript, Zod, Helmet, CORS, Morgan |
| Database & ORM | SQLite, Prisma ORM (`prisma/schema.prisma`, `prisma/migrations/`, `prisma/schema.sql`) |
| Testing | Vitest, Supertest (backend integration), React Testing Library (frontend) |
| CI | GitHub Actions (`.github/workflows/ci.yml`) |

---

## Project Structure

```text
.
├── .github/workflows/ci.yml   # CI pipeline (lint, test, build)
├── backend/
│   ├── prisma/
│   │   ├── migrations/        # Prisma SQL migrations
│   │   ├── schema.prisma      # Prisma data model
│   │   ├── schema.sql         # Reference SQL DDL
│   │   └── seed.ts            # Idempotent seed script (5 members, 14 tasks)
│   ├── src/
│   │   ├── config/env.ts      # Validated environment config
│   │   ├── lib/prisma.ts      # Prisma client singleton
│   │   ├── middleware/        # Zod validation & centralized error handler
│   │   ├── routes/            # Express route definitions
│   │   ├── services/          # Business logic & database queries
│   │   ├── utils/             # Custom AppError hierarchy
│   │   ├── validators/        # Zod schemas
│   │   ├── app.ts             # Express app factory
│   │   └── server.ts          # HTTP server & graceful shutdown
│   └── tests/                 # Supertest integration tests
├── frontend/
│   └── src/
│       ├── api/               # Typed fetch client & endpoint modules
│       ├── components/        # Dashboard, TaskTable, Filters, Modals, TeamMembersView
│       ├── hooks/             # useDebounce
│       ├── test/              # Vitest + RTL component tests
│       ├── types/             # Shared TypeScript interfaces
│       └── utils/             # Formatting & status helpers
└── package.json               # Root workspace scripts
```

---

## Quick Start

### Prerequisites

- **Node.js** `>= 20` (tested on `v24.2.0`)
- **npm** `>= 10`

### 1. Install Dependencies

```bash
npm install
npm run install:all
```

### 2. Configure Environment & Database

The repository includes `backend/.env.example` and `frontend/.env.example`.

```bash
cp backend/.env.example backend/.env
```

Run Prisma migrations and seed sample data (5 team members and 14 realistic tasks, including overdue tasks):

```bash
npm run db:migrate
npm run db:seed
```

### 3. Run the Application

Start both the backend API (`http://localhost:4000`) and the React frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Or run them separately:

```bash
npm run dev:backend
npm run dev:frontend
```

---

## Database Schema

The database schema is defined in [backend/prisma/schema.prisma](backend/prisma/schema.prisma) with a standalone SQL DDL reference in [backend/prisma/schema.sql](backend/prisma/schema.sql).

- **`TeamMember`**: `id`, `name`, `email` (unique), `role`, `avatarColor`, `createdAt`, `updatedAt`
- **`Task`**: `id`, `title`, `description`, `status` (`TODO | IN_PROGRESS | COMPLETED`), `priority` (`LOW | MEDIUM | HIGH | URGENT`), `dueDate`, `assigneeId` (nullable FK -> `TeamMember.id` with `ON DELETE SET NULL`), `createdAt`, `updatedAt`

---

## REST API Reference

Base URL: `http://localhost:4000/api`

### Health
- `GET /api/health` — Returns service and database connectivity status.

### Tasks
- `GET /api/tasks` — List tasks with server-side pagination, search, filtering, and sorting.
  - Query params: `search`, `status`, `priority`, `assigneeId` (`<id>` or `unassigned`), `overdue` (`true` | `false`), `sortBy` (`createdAt` | `updatedAt` | `dueDate` | `priority` | `title` | `status`), `sortOrder` (`asc` | `desc`), `page` (default `1`), `limit` (default `10`, max `100`).
- `GET /api/tasks/dashboard` — Returns total count, `countsByStatus`, `countsByPriority`, `overdueCount`, `dueSoonCount`, `unassignedCount`, `recentOverdueTasks`, and `teamWorkload`.
- `GET /api/tasks/:id` — Get a single task by ID.
- `POST /api/tasks` — Create a new task.
- `PATCH /api/tasks/:id` — Partially update a task.
- `DELETE /api/tasks/:id` — Delete a task (`204 No Content`).

### Team Members
- `GET /api/members` — List all team members with per-member task stats.
- `GET /api/members/:id` — Get a team member and their assigned tasks.
- `POST /api/members` — Create a new team member.
- `DELETE /api/members/:id` — Delete a team member (unassigns their tasks).

### Error Format

All errors return a consistent JSON structure:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [{ "path": "title", "message": "Title is required" }]
  }
}
```

---

## Testing & Verification

Run all typechecks, tests, and production builds:

```bash
npm run lint
npm test
npm run build
```
