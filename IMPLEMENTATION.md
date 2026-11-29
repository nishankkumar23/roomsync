# RoomSync implementation tracker

## Stage 0 — repository audit and backend plan

**Status:** complete on 29 November 2026. This stage changed documentation only; no
application behaviour, dependencies, credentials or deployment access were changed.

### Current architecture

RoomSync is presently a small **static HTML/CSS/JavaScript prototype**, served from
`dist/`. It is not currently a Next.js, React or TypeScript application.

| Area | Current state |
| --- | --- |
| Runtime | Static browser page; can be served with Python's built-in HTTP server |
| UI | One responsive marketing/discovery page in `dist/index.html` |
| Styling | Hand-authored CSS in `dist/styles.css` and dropdown alignment overrides in `dist/dropdowns.css` |
| Browser behaviour | Vanilla JavaScript in `dist/app.js` |
| Hosting | Static-site manifest at `.openai/hosting.json` |
| Package manager / dependencies | None; no `package.json` or lockfile exists |
| Tests / CI | None; no test runner or GitHub Actions workflow exists |
| Environment configuration | No `.env` or `.env.example` exists |

### Existing frontend experience

- Branded RoomSync homepage, responsive navigation, localities, trust copy and footer.
- Search controls for locality, budget and move-in preference.
- Demo room, flatmate and group-rental discovery modes.
- Browser-only filtering of in-memory listing arrays.
- Browser-only saved-property toggle using a JavaScript `Set` (lost on refresh).
- Browser-only cost calculator, toast feedback and light/dark colour mode.
- An accessible modal cost calculator and demo/illustrative-content labels.

The existing visual system should be retained during the migration. The single-page
prototype does not yet have dedicated signup, login, profile, listing-creation,
dashboard, property-detail, saved-properties or admin pages.

### Existing backend and database status

- No API routes, server functions, authentication middleware or authorization logic.
- No Supabase integration, Prisma schema, PostgreSQL connection or migration history.
- No database models, persistent file storage, realtime subscriptions or provider adapters.
- No secrets are tracked in the repository. `.openai/hosting.json` contains only the
  hosted project's non-secret identifier and static-directory declaration.

### Mock data and non-functional product actions

`dist/app.js` contains hardcoded `listings`, `mates` and `groups` arrays, including
illustrative compatibility and rent details. These must not be treated as production
inventory or user profiles.

The following controls intentionally show explanatory feedback rather than complete
their apparent product action: sign in, account creation, see all spaces, matching
preview, virtual tour, locality exploration and safety approach. The search form and
heart icon work only against local demo data. No user information, payment, messaging,
listing or viewing request is submitted anywhere.

### Recommended backend architecture

Adopt a **Next.js App Router modular monolith**, preserving the current page as the
marketing/discovery presentation layer while progressively replacing demo behaviour.

1. Migrate the `dist/` layout into typed React components and keep the CSS design
   tokens/layout intact during the migration.
2. Use Next.js route handlers as the API boundary. Validate every request with Zod.
3. Use Supabase Auth for sessions and identity. Derive the authenticated subject from
   the server session; never accept browser-supplied user IDs or roles for access
   decisions.
4. Use Supabase PostgreSQL via Prisma for application data. Keep domain services
   separate from route handlers and use transactions for multi-record mutations.
5. Use Supabase Storage only for validated, authorized listing/profile media. Add
   RLS and signed URLs before exposing any private objects.
6. Add a small repository abstraction only where it improves testability; avoid
   premature microservices. Provider interfaces for maps, mail, payments and realtime
   can be added when their dedicated stages begin.

### Initial data model for the first working journey

The first user journey is: register → complete profile → create draft property →
publish/manage own property → view it after refresh.

| Entity | Purpose |
| --- | --- |
| `User` | Application record linked one-to-one to the Supabase Auth subject |
| `Profile` | Private user details, preferences, completion state and avatar reference |
| `UserRole` | Server-enforced roles; supports compatible roles per user |
| `Property` | Owner-created listing, approximate area, pricing, availability and status |
| `PropertyMedia` | Ordered, validated media metadata; no public exact-address disclosure |
| `Amenity` | Normalized amenity catalogue |
| `PropertyAmenity` | Property-to-amenity relation |
| `SavedProperty` | Per-user saved listings with duplicate prevention |

This foundation deliberately excludes matching preferences, chat, group rentals,
appointments, reports and payments until their assigned stages. Matching and private
messaging must be gated to eligible adults in server-side authorization rules; younger
visitors may only access the future general-information/guardian-assisted flow.

### Staged implementation checklist

- [x] **Stage 0:** Audit static prototype, identify mocks/gaps, and document the migration plan.
- [ ] **Stage 1:** Application foundation, dependency installation, Prisma generation,
  schema validation, type check, production build and health-endpoint verification
  completed. Database migration/seed execution remains blocked on Supabase development
  credentials.
- [ ] **Stage 2:** Supabase Auth, secure sessions, server authorization and profiles.
- [ ] **Stage 3:** Authorized property-listing CRUD and draft/publish lifecycle.
- [ ] **Stage 4:** Connect account and property flows to the existing visual interface.
- [ ] **Stage 5:** Published-listing discovery, filters, pagination and saved properties.
- [ ] **Stage 6:** Deterministic, explainable flatmate compatibility matching.
- [ ] **Stage 7:** Consent-gated messaging and viewing appointments.
- [ ] **Stage 8:** Admin moderation, reports, auditing and trust tooling.
- [ ] **Stage 9:** RLS, rate limits, automated tests, monitoring and controlled-beta readiness.

### Stage 1 prerequisites and safe local path

Stage 1 should introduce a `.env.example` containing variable *names and comments
only*. Development requires a Supabase project (local Supabase CLI stack or a separate
development project), its PostgreSQL connection URL, Supabase URL, browser-safe anon
key and server-only service role key. The service role key must never be exposed to the
browser or committed. No paid provider, live payment or public deployment is required
for Stage 1.

### Audit validation

- Repository file inventory inspected.
- Git history and clean working tree checked before this documentation update.
- No package manifest, lockfile, API route, Prisma/Supabase directory, environment
  file, test suite, CI workflow or backend implementation found.
- Existing client script previously passes `node --check`; this stage does not modify it.

### Known issues / launch blockers

- Every product dataset is hardcoded demo data and disappears or resets in the browser.
- The current host serves static assets only; it cannot safely support authentication,
  API routes or a database without the Stage 1 migration.
- No user journeys requiring accounts, owner authorization, listing moderation, media
  validation, persistence or privacy protections exist yet.

**Exact next stage:** Stage 1 — Backend foundation and database.

---

## Stage 1 — backend foundation and database

**Status:** application foundation validated; database verification is blocked only by
missing Supabase development credentials.

### Implemented source foundation

- Added a strict Next.js App Router and TypeScript project configuration.
- Added runtime scripts for development, build, type checking, Prisma generation,
  migrations and seed execution.
- Installed current patched Next.js, Prisma, PostgreSQL driver-adapter and Zod packages
  with a committed package lockfile.
- Added server-only environment schema validation and a credential-safe `.env.example`.
- Added consistent JSON API success/error helpers and Zod JSON-body validation helper.
- Added `GET /api/health` source route. It validates configured server environment
  variables without returning any secret values.
- Added Prisma configuration, PostgreSQL schema, migration lock, an initial SQL
  migration and an idempotent development amenity seed script.
- Added the initial entities: `User`, `Profile`, `UserRole`, `Property`,
  `PropertyMedia`, `Amenity`, `PropertyAmenity` and `SavedProperty`.
- Added unique constraints and indexes for role lookup, property discovery/ownership,
  property media ordering and saved-property deduplication.

### Required environment variables

| Variable | Use | Exposure |
| --- | --- | --- |
| `DATABASE_URL` | Transaction-pooler URL for runtime serverless connections | Server only |
| `DIRECT_URL` | Session-pooler/direct URL for Prisma migrations | Server only |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL for Stage 2 browser client | Public when Stage 2 uses it |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser-safe Supabase anonymous key for Stage 2 | Public when Stage 2 uses it |
| `SUPABASE_SERVICE_ROLE_KEY` | Privileged server-only Supabase operations, if later required | Never expose or commit |
| `NEXT_PUBLIC_APP_URL` | Application origin used by future auth redirects | Public |

### Required follow-up commands after a Supabase development project is configured

1. Copy `.env.example` to `.env` and supply a separate Supabase development project's
   real pooler URLs/keys.
2. Run `npm run db:migrate:dev` and `npm run db:seed`.
3. Confirm migration and seeded amenity rows in that development database.

### Actual validation results

- Dependency installation: **passed**. The default npm/Prisma caches were inaccessible,
  so a temporary cache directory was used without modifying home-directory ownership.
- `npm run db:generate`: **passed** with Prisma Client 7.10.1.
- `npx prisma validate`: **passed**; the schema is valid.
- `npm run typecheck`: **passed**.
- `npm run build`: **passed** with Next.js 16.4.6.
- Local production server: **passed**. `GET /api/health` returned `200` with the expected
  JSON response and the root route returned `200`.
- Dependency audit: no critical runtime finding remains after updating Next.js, Prisma
  and Zod. npm still reports three high-severity findings in Prisma's development CLI
  dependency tree; they are not included in a production install and have no currently
  available non-breaking upstream fix.
- No migration has been applied to a database; the SQL migration is source-controlled
  only. No claim is made that Prisma has connected successfully.

### Known issues

- The existing hosted site remains the static `dist/` demo. It is deliberately not
  replaced by the unverified Next.js foundation.
- The temporary Next.js root page is a migration placeholder; preserving and wiring the
  full visual experience is part of Stage 4 after the backend is tested.
- Supabase Auth and the server-side RBAC source have now been added by the production
  upgrade Phase 1 below. They remain unexercised until a Supabase development project
  is configured and this migration is applied.

**Exact next action:** configure a Supabase development project's credentials locally,
then run the migration and seed before exercising authentication and the production
upgrade Phase 1 flows.

---

## Production upgrade — Phase 1: Auth, RBAC and Founder bootstrap

**Status:** source implementation and credential-free verification complete. Database
application and live Supabase verification are intentionally blocked pending a separate
Supabase development project; no production database has been touched.

### Implemented

- Replaced the fixed role enum with database-backed `Role`, `Permission`,
  `RolePermission`, and time-revocable `UserRole` records. The schema also now includes
  departments, employee records/invitations, and immutable-style audit events needed by
  later staff and Founder work.
- Added the 11 requested system-role definitions: Founder/Super Admin, Co-founder,
  General Admin, Operations Manager, Property Verification Executive, Support Executive,
  Marketing Manager, Finance Manager, Technical Admin, Property Owner/Partner, and
  Customer.
- Seeded only reusable configuration/catalogue data: permissions, system roles, their
  grants, and amenities. The seed creates no demo people, listings, payments, messages,
  employees, or Founder.
- Added Supabase SSR client helpers, the Next.js 16 session-refresh proxy, a real
  `/login` sign-in/sign-up form, and `/auth/callback` for email/OAuth code exchange.
- Added account synchronization that derives the Supabase `sub` and email from the
  server-verified session, creates the RoomSync user in a transaction, assigns only the
  minimum Customer role, and writes an audit event.
- Added server-side authorization helpers. Protected APIs resolve active role grants
  from PostgreSQL on every request and require matching permission/scope; route paths,
  browser state, and client-supplied role claims do not authorize anything.
- Added `GET /api/me/permissions`, organization-scoped `GET /api/admin/roles`, and
  organization-scoped `GET /api/admin/audit-logs` as real database-backed endpoints.
- Added a local-only `npm run founder:provision` command. It needs an existing active
  RoomSync account, exact explicit confirmation, and no other active Founder; it is
  idempotent for the selected account and writes an audit event.
- Added common browser security response headers and RBAC catalogue tests.

### Security decisions

- Default deny: no role assignment means no protected permission.
- Elevated role assignment is absent from the public API until the Phase 2 permission
  builder can validate, authorize, and audit it. New signups cannot self-elevate.
- Permission scopes are ordered `SELF → ASSIGNED → DEPARTMENT → CITY → ORGANIZATION`.
  An organization-wide endpoint explicitly requires the last scope.
- Database/Founder bootstrap values and the Supabase service role key remain server or
  local-only. The browser sees only the Supabase URL and anon key.
- Prisma now initializes lazily when a database-backed request runs, so CI/builds do not
  need a database URL and missing runtime configuration fails clearly rather than being
  silently ignored.

### Verified without external credentials

- `npm test`: passed (2 RBAC catalogue tests).
- `npm run db:generate`: passed with Prisma Client 7.10.1.
- `npx prisma validate`: passed.
- `npm run typecheck`: passed.
- `npm run build`: passed; the auth callback, protected APIs, login route and Next.js
  Proxy are included in the production build.
- `git diff --check`: passed.
- `npm audit --omit=dev`: reports four high-severity findings in the current Prisma
  dependency chain (including `effect` ReDoS); npm reports no available fix. There are
  no critical findings. This remains a release blocker to reassess when Prisma ships a
  patched dependency.

### Remaining Phase 1 rollout work

1. Configure a Supabase **development** project in a local `.env` using
   `.env.example`; add `http://localhost:3000/auth/callback` to Supabase Auth redirects.
2. Apply the initial migration to that development database, run the seed, and verify
   the role/permission rows.
3. Create the intended Founder account using `/login`, then use the documented local
   provisioning command.
4. Exercise the protected endpoints using real sessions, including inactive/revoked and
   insufficient-scope cases, before any production rollout.

### Production-upgrade sequence

- **Phase 2:** Founder dashboard, user/employee management, custom-role permission
  builder and audited role-assignment mutations.
- **Phase 3:** Employee, property-verification, partner and support workflows.
- **Phase 4:** Finance, analytics, tasks and notifications.
- **Phase 5:** Complete UX migration, security hardening/RLS, rate limiting, end-to-end
  tests, monitoring and deployment readiness.
