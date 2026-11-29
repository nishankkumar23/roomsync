# RoomSync architecture

## Current boundary

The published RoomSync site is still the original static prototype in `dist/`. The
production application is a separate Next.js App Router service in `src/`. It must be
deployed to a Node-compatible runtime with its own Supabase development or production
configuration; a static host cannot execute its API routes, authentication callback, or
database access.

## Components

```text
Browser
  └─ Supabase SSR client (cookie session)
       └─ Next.js Proxy refreshes the session
            └─ Route handler validates the authenticated subject
                 └─ RBAC service resolves active grants from PostgreSQL
                      └─ Prisma + Supabase PostgreSQL persists application data
```

- **Supabase Auth** owns passwords, sessions, email confirmation, and the authenticated
  UUID. RoomSync never accepts a client-provided ID, email, role, or status for an
  authorization decision.
- **Next.js route handlers** are the server API boundary. They use a consistent JSON
  success/error envelope and input validation where parameters are accepted.
- **Prisma** accesses PostgreSQL through the `pg` driver adapter. It is initialized only
  for a database-backed request, so builds do not require database credentials.
- **Role and permission records** live in the application database. This allows audited,
  granular access control without embedding mutable business roles in browser tokens.
- **AuditLog** captures account initialization and founder provisioning now. Subsequent
  write endpoints must append significant business and security mutations.

## Trust and security rules

1. `proxy.ts` refreshes Supabase cookie sessions but never authorizes access by URL alone.
2. Server code calls `getClaims()` to derive the session subject, then resolves that
   subject's active application roles and permissions from PostgreSQL.
3. The default is deny. A route must name a known permission and, where it returns
   organization-wide data, require an organization-wide scope.
4. New accounts receive only the `customer` role through the server-side account-sync
   transaction. Elevated access is not assignable from the browser.
5. The Founder role is seeded but not assigned by seed data. A local command assigns it
   only to a previously authenticated RoomSync account and refuses a second active
   Founder.
6. The browser receives only the Supabase URL and anon key. Database URLs, service-role
   keys, and Founder provisioning confirmation remain server/local-only secrets.

## Data lifecycle

1. A user signs up or signs in through `/login`.
2. Supabase establishes a cookie session, and either the login form or `/auth/callback`
   calls the server-side account-sync flow.
3. Account sync upserts the RoomSync `User`, gives it the minimum `customer` role, and
   writes an audit record in the same transaction.
4. A Founder runs the explicit local provisioning command after the account exists.
5. Protected APIs query active, non-expired role assignments and their permission grants
   for every request.

## Production deployment

Use a Node-compatible deployment target for the Next.js service and configure all
required variables in that platform's server environment. First apply migrations to a
separate Supabase development project, run the seed, exercise the auth and RBAC flow,
then use `prisma migrate deploy` against the approved production database. Do not run
development migration commands or destructive reset commands against production.

The current static deployment must remain separate until the React migration and a
server-capable host are ready. This avoids publishing screens that look connected while
their real database and auth dependencies are not configured.
