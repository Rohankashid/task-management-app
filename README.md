# TaskFlow — Full-Stack Task Management Application

A full-stack task management application built with **React**, **TypeScript**, **Node.js**, **Express**, **Prisma**, and **PostgreSQL**.

## Features

- **Task CRUD**: Create, view, edit, and delete tasks with title, description, status (`TODO`, `IN_PROGRESS`, `COMPLETED`), priority (`LOW`, `MEDIUM`, `HIGH`, `URGENT`), due date, and team member assignee.
- **Dashboard Summary**: Live counts by status (`To Do`, `In Progress`, `Completed`), total tasks, overdue tasks, overdue queue, and interactive team workload distribution.
- **Search, Filtering & Sorting**:
  - Debounced case-insensitive full-text search across task titles and descriptions (`AbortController` cancels stale requests).
  - Filter by status, priority, assignee (including `Unassigned`), and overdue-only.
  - Sort by created date, due date, priority (semantic order: `LOW < MEDIUM < HIGH < URGENT`), status, or title in ascending/descending order.
- **Server-Side Pagination**: Database-backed `skip`/`take` pagination with configurable page size (`5`, `10`, `20`, `50`), total count, and page navigation metadata.
- **Team Management**: Dedicated Team Members view showing per-member task breakdown (`To Do`, `Active`, `Done`, `Overdue`), ability to add new members, filter tasks by member, or assign a new task directly.
- **Validation & Error Handling**: Strict Zod request validation on `body`, `query`, and `params`, standardized JSON error responses, malformed JSON handling (`400 INVALID_JSON`), and Prisma error mapping (`400`, `404`, `409`, `500`).

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui (Radix Dialog, Select, Popover), React DayPicker, Sonner, Lucide Icons |
| Backend | Node.js, Express, TypeScript, Zod, Helmet, CORS, Morgan |
| Database & ORM | PostgreSQL 17, Prisma ORM (`prisma/schema.prisma`, `prisma/migrations/`, `prisma/schema.sql`) |
| Testing | Vitest, Supertest (backend integration against PostgreSQL), React Testing Library (frontend) |
| CI | GitHub Actions with PostgreSQL 17 service container (`.github/workflows/ci.yml`) |

---

## Project Structure

```text
.
├── .github/workflows/ci.yml   # CI pipeline (Postgres service + lint, test, build)
├── docker-compose.yml         # Local PostgreSQL 17 container
├── backend/
│   ├── prisma/
│   │   ├── migrations/        # Prisma PostgreSQL migrations
│   │   ├── schema.prisma      # Prisma data model & PostgreSQL enums
│   │   ├── schema.sql         # Reference PostgreSQL DDL
│   │   └── seed.ts            # Idempotent seed script (5 members, 14 tasks)
│   ├── src/
│   │   ├── config/env.ts      # Validated environment config
│   │   ├── lib/prisma.ts      # Prisma client singleton
│   │   ├── middleware/        # Zod validation & centralized error handler
│   │   ├── routes/            # Express route definitions
│   │   ├── services/          # Business logic & PostgreSQL queries
│   │   ├── utils/             # Custom AppError hierarchy
│   │   ├── validators/        # Zod schemas
│   │   ├── app.ts             # Express app factory
│   │   └── server.ts          # HTTP server & graceful shutdown
│   └── tests/                 # Supertest integration tests
├── frontend/
│   └── src/
│       ├── api/               # Typed fetch client & endpoint modules
│       ├── components/        # Dashboard, DataTable, Filters, Modals, TeamMembersView, ui/
│       ├── hooks/             # useTaskWorkspace, useDebounce
│       ├── lib/               # cn() utility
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
- **PostgreSQL** `>= 15` (via Docker Compose or a local PostgreSQL installation)

### 1. Install Dependencies

```bash
npm install
npm run install:all
```

### 2. Start PostgreSQL

**Option A — Using Docker Compose (recommended):**

```bash
docker compose up -d
```

This starts PostgreSQL 17 on `localhost:5432` with user `postgres`, password `postgres`, and database `taskflow_dev`.

**Option B — Using Local PostgreSQL:**

Create the development (and optional test) databases:

```bash
createdb taskflow_dev
createdb taskflow_test
```

### 3. Configure Environment & Run Migrations

Copy the example env file and adjust `DATABASE_URL` if using custom local credentials:

```bash
cp backend/.env.example backend/.env
```

Default `backend/.env.example`:

```env
PORT=4000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskflow_dev?schema=public"
CORS_ORIGIN="http://localhost:5173"
```

Run Prisma migrations and seed sample data (5 team members and 14 realistic tasks, including overdue tasks):

```bash
npm run db:migrate
npm run db:seed
```

### 4. Run the Application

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

## Database Schema (PostgreSQL)

The schema is managed via Prisma in [backend/prisma/schema.prisma](backend/prisma/schema.prisma) with a standalone PostgreSQL DDL reference in [backend/prisma/schema.sql](backend/prisma/schema.sql).

- **Enums**:
  - `TaskStatus`: `TODO`, `IN_PROGRESS`, `COMPLETED`
  - `TaskPriority`: `LOW`, `MEDIUM`, `HIGH`, `URGENT`
- **`TeamMember`**: `id`, `name`, `email` (unique), `role`, `avatarColor`, `createdAt`, `updatedAt`
- **`Task`**: `id`, `title`, `description`, `status` (`TaskStatus`), `priority` (`TaskPriority`), `dueDate`, `assigneeId` (nullable FK -> `TeamMember.id` with `ON DELETE SET NULL`), `createdAt`, `updatedAt`

---

## REST API Reference

Base URL: `http://localhost:4000/api`

### Health
- `GET /api/health` — Returns service and PostgreSQL database connectivity status.

### Tasks
- `GET /api/tasks` — List tasks with server-side pagination, case-insensitive search, filtering, and sorting.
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

Backend integration tests run against a dedicated PostgreSQL test database (`TEST_DATABASE_URL` or `DATABASE_URL`):

```bash
TEST_DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskflow_test?schema=public" npm test --prefix backend
```

Run all typechecks, tests, and production builds:

```bash
npm run lint
npm test
npm run build
```
