# RoomSync

RoomSync is becoming a real shared-living startup platform: a customer discovery
experience plus secure operating tools for founders, staff, and property partners.

The original interactive prototype remains in `dist/` and is still the currently
published static site. The new application lives in `src/` as a Next.js service with
Supabase Auth, PostgreSQL, Prisma, audited RBAC, and a secure Founder setup path.

## Phase 1 delivered

- Supabase SSR authentication plumbing, cookie refresh proxy, login/sign-up page, and
  safe OAuth/email-confirmation callback.
- Server-side account synchronization that derives identity from the verified Supabase
  session and assigns only the minimum `customer` role.
- PostgreSQL schema and initial migration for users, profiles, departments, employees,
  roles, permissions, assignments, invitations, audit logs, and properties.
- Eleven seeded system roles with granular permissions and scopes.
- Server-side authorization helpers that deny by default and check active,
  non-expired assignments on each protected request.
- Read-only protected role and audit APIs, plus an effective-permissions API.
- Local-only, audited Founder provisioning that will not create a second active Founder.
- Security response headers and unit coverage for the RBAC catalogue.

Read [the architecture](docs/architecture.md), [roles and permissions](docs/rbac.md),
and [the implementation tracker](IMPLEMENTATION.md) before deploying.

## Local setup

Requirements: Node.js 22.18+ and a separate Supabase **development** project.

```bash
npm install
cp .env.example .env
# Fill in the real development values in .env. Never commit this file.
npm run db:generate
npm run db:migrate:dev
npm run db:seed
npm run dev
```

In the Supabase Auth configuration, add the redirect URL:

```text
http://localhost:3000/auth/callback
```

Open `http://localhost:3000/login`, create an account or sign in, then check the
account's permissions at `GET /api/me/permissions` from that authenticated session.

## Founder account setup

Do this only after migrations and the seed complete successfully in the development
database and after the intended Founder has signed in through `/login`.

1. Put the account's email in `INITIAL_FOUNDER_EMAIL` in the local `.env` file.
2. Set `FOUNDER_BOOTSTRAP_CONFIRMATION` to `PROVISION_ROOMSYNC_FOUNDER` in that same
   local file.
3. Run `npm run founder:provision`.
4. Remove the confirmation value after successful provisioning.

The command only grants the role to the existing active RoomSync account. It refuses to
create a second active Founder; a later audited Founder-transfer workflow will handle
that case.

## Validation

```bash
npm test
npm run db:generate
npx prisma validate
npm run typecheck
npm run build
```

## Deployment boundary

The current public prototype is a static `dist/` site. A static host cannot run
authentication callbacks, Next.js route handlers, or PostgreSQL queries. Deploy the
new Next.js application to a Node-compatible runtime only after a development database
has been migrated, seeded, and tested. Use `npm run db:migrate:deploy` for an approved
production migration; never run database reset commands against production.
