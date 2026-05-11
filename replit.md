# EduSphere ERP

A production-grade Multi-Tenant School ERP SaaS Platform — manage multiple schools, their students, teachers, classes, attendance, exams, fees, and announcements from a single platform.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000/8080)
- `pnpm --filter @workspace/edusphere run dev` — run the frontend (via workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/scripts run seed` — seed the database with demo data
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + shadcn/ui + Tailwind + Recharts + Framer Motion + Wouter
- API: Express 5 + Pino logging
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/edusphere/` — React + Vite frontend (previewPath: `/`)
- `artifacts/api-server/` — Express 5 API server (previewPath: `/api`)
- `lib/db/` — PostgreSQL schema + Drizzle ORM (shared)
- `lib/api-spec/` — OpenAPI spec (source of truth for API contract)
- `lib/api-client-react/` — Orval-generated React Query hooks + TypeScript types
- `lib/api-zod/` — Orval-generated Zod schemas for server-side validation
- `scripts/src/seed.ts` — Database seeding script

## Architecture decisions

- Multi-tenant: every DB table has `tenantId` column; API routes filter by `req.user.tenantId` automatically
- Auth: SHA-256 + salt password hashing; Base64-encoded JSON tokens stored in localStorage as `edusphere_token`
- Contract-first API: OpenAPI spec → Orval codegen → React Query hooks + Zod schemas
- Single binary API: esbuild bundles everything for fast cold starts
- Role-based routing: frontend redirects to role-specific portal after login

## Product

**Super Admin Portal** — Platform-wide stats, MRR/revenue charts, multi-tenant management (suspend/activate), subscription plan management

**School Admin Portal** — Full dashboard with charts, student/teacher/class management, attendance, exam scheduling + marks entry, fee management + payment recording, announcements

**Teacher Portal** — Attendance marking, exam schedule view, announcement reading

**Student Portal** — Exam schedule, fee notices, announcements

**Parent Portal** — Fee tracking, announcements, child progress overview

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Super Admin | admin@edusphere.com | admin123 |
| School Admin | admin@springfield.edu | admin123 |
| Teacher | r.williams@springfield.edu | teacher123 |
| Student | alice.t@springfield.edu | student123 |
| Parent | john.t@email.com | parent123 |

School slug for non-super-admins: `springfield`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run codegen after changing `lib/api-spec/openapi.yaml`
- Seed script is idempotent — re-running will fail on unique constraint violations; clear tables first
- The API server uses `req.user?.tenantId` to scope all data queries — super_admin gets all data
- Sidebar file was previously `sidebar.tsxui` (corrupted name) — now properly `sidebar.tsx`
- pnpm workspace: never run `pnpm dev` at root; use workflows or `pnpm --filter <package>` instead

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- DB schema: `lib/db/src/schema/`
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- Generated hooks: `lib/api-client-react/src/generated/api.ts`
