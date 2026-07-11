# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Help Desk / Ticket Management System for Lanang Premiere Doctors Hospital (LPDHI). Laravel 12 + Inertia.js v2 + React 19 full-stack SPA. Three roles — **Administrator**, **Technician**, **Employee** — with row-level ticket authorization enforced through policies (not route middleware).

## Commands

Runs on XAMPP (Windows). MySQL database `ticket_system` (user `root`, no password) must be running.

```bash
# Dev — start Laravel server + Vite together (from composer.json "dev" script)
composer dev            # runs php artisan serve + queue:listen + pail + npm run dev concurrently
# Or individually:
php artisan serve       # http://localhost:8000
npm run dev             # Vite dev server on :5173 (must be running or pages render blank)

# Build
npm run build           # production Vite build
npm run build:ssr       # build with SSR bundle

# Tests (Pest) — runs against SQLite :memory:, see phpunit.xml
php artisan test                                    # full suite
php artisan test --filter="employee can create"     # single test by name
php artisan test tests/Feature/TicketAuthorizationTest.php   # single file

# Lint / format
npm run lint            # eslint --fix
npm run format          # prettier --write resources/
./vendor/bin/pint       # PHP formatting (Laravel Pint)

# DB
php artisan migrate:fresh --seed   # rebuild + seed demo data
```

**Seeded logins** (all use password `password`): admin is `admin@example.com`; technicians and employees have faker-random emails — query the DB to find one (`User::where('role','technician')->first()->email`).

## Architecture

### Roles & authorization
- `App\Enums\Role` (`admin`/`technician`/`employee`) is a cast column on `users`. Admins have `department_id = null`; employees/technicians belong to a department.
- Ticket access is **row-level**, checked via `TicketPolicy` inside controllers with `$this->authorize(...)` — NOT via route middleware. `EnsureUserHasRole` middleware (alias `role`) exists but ticket routes rely on policies since access is per-record.
- Key policy rules: only admins create/assign/change-priority/delete; main + assisting technicians can change status; employees see only their own tickets and cannot mutate after submission.

### Ticket domain
- **`TicketService`** is the single write path for ticket mutations (`create`, `assignTechnicians`, `changeStatus`, `changePriority`, `close`). Every mutation writes an `ActivityLog` row AND dispatches the relevant database `Notification` to the right recipients. Do not mutate ticket state directly in controllers — go through the service so logging + notifications stay consistent.
- **Main technician vs. assisting technicians**: `tickets.main_technician_id` is denormalized for fast Kanban/visibility queries. Assisting technicians live in the `ticket_assignments` pivot (`assistingTechnicians()` belongsToMany). The Kanban board shows main-technician tickets only (`isKanbanVisibleFor()`); assisting techs reach a ticket only via `/tickets/{id}`.
- **Ticket numbering**: generated in the model `created` event as `TCK-{year}-{id zero-padded}` via `updateQuietly` (race-free since `id` is DB-assigned).
- **SLA due dates**: `TicketPriority::slaDays()` sets `due_date` on create (Critical 1 / High 3 / Medium 5 / Low 7 days), recomputed on priority change if not closed.

### Enums drive UI + logic
`app/Enums/*` are the source of truth. `TicketStatus` / `TicketPriority` expose `label()`, `color()` (Tailwind classes), `hex()` (chart colors), plus `TicketStatus::kanbanColumns()` and `isClosed()`. The React side mirrors these in `resources/js/lib/ticket-meta.ts` — keep the two in sync when adding a status/priority.

### Search / filters — `scopeFilter`
`Ticket::scopeFilter(Builder, Request)` composes all department/technician/priority/status/date/search filters and is reused by `TicketController@index`, `ReportController`, `KanbanController`, and `TicketsExport`. **Gotcha:** Laravel strips the `scope` prefix — call it as `->filter($request)`, NOT `->scopeFilter($request)`. It uses `whereFullText(['subject','description'])`, which is **MySQL-only** — search will not work under the SQLite test connection.

### Frontend conventions
- Inertia pages in `resources/js/pages/`; shadcn/ui components (Radix + Tailwind v4) in `resources/js/components/ui/`.
- Role-aware rendering: `DashboardController` is invokable and `match($user->role)` renders `dashboard/{admin,technician,employee}`. The sidebar (`app-sidebar.tsx`) conditionally shows nav by role from `usePage<SharedData>().props`.
- **JSON endpoints must not be hit with Inertia's `router`**. The notification bell and Kanban drag-drop use raw `fetch()` with the CSRF token read from the `XSRF-TOKEN` cookie and sent as the `X-XSRF-TOKEN` header — because `KanbanController@update` / `NotificationController` return plain JSON, and `router.patch()` would throw "All Inertia requests must receive a valid Inertia response."
- Theme: `resources/css/app.css` defines CSS-variable themes toggled by class on `<html>`: default (light), `.dark`, and `.lpdhi` (hospital brand — navy-blue sidebar, green accents). Managed by `use-appearance.tsx` / `appearance-tabs.tsx`, persisted in `localStorage`.
- Charts use Recharts with custom `<Tooltip content={...}>` components (the default tooltip shows the raw `count` data key).

### Reports / export
`ReportController` shares `scopeFilter` with the ticket index. `exportExcel` → `App\Exports\TicketsExport` (maatwebsite/excel, `FromQuery`). `exportPdf` → `barryvdh/laravel-dompdf` rendering `resources/views/reports/pdf.blade.php`. dompdf cannot load remote/relative images — embed assets as base64 data URIs (see the logo handling in that Blade view).

### Notifications
Database channel only (no WebSockets/Reverb — polling by design). Bell polls `/notifications/unread-count` every 20s. Each notification stores `{ticket_id, ticket_number, subject, message, url}`.

## Testing notes
- Pest with `RefreshDatabase` on SQLite `:memory:` (`phpunit.xml`). `TicketAuthorizationTest` and `CommentAttachmentTest` cover the authorization edge cases (employee can't edit, assisting tech not in Kanban scope, cross-ticket parent_id, etc.).
- Because the test DB is SQLite, avoid relying on MySQL-only features (FULLTEXT search) in code paths exercised by tests.
