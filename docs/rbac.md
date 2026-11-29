# Roles and permissions

RoomSync uses role-based access control with permission-level grants and explicit
scopes. It is enforced by server-side route handlers; hiding a client-side control is
never treated as authorization.

## Scope order

`SELF` < `ASSIGNED` < `DEPARTMENT` < `CITY` < `ORGANIZATION`

A grant is valid only at its scope or a narrower one. Organization-wide administrative
endpoints require `ORGANIZATION`, even if a user has the same permission at an assigned
or department scope.

## Seeded system roles

| Role | Intended operating scope |
| --- | --- |
| Founder / Super Admin | All current permissions, including organization controls |
| Co-founder | Organization-wide operating control, excluding founder-only settings |
| General Admin | Administrative users, employees, properties, support, audit and tasks |
| Operations Manager | Property operations, verification and operational tasks |
| Property Verification Executive | Assigned property verification work |
| Support Executive | Assigned support work |
| Marketing Manager | Organization-wide marketing, analytics and tasks |
| Finance Manager | Organization-wide finance, analytics and tasks |
| Technical Admin | Technical operations plus access-control/audit visibility |
| Property Owner / Partner | Own account and own properties only |
| Customer | Own account and profile only |

The full permission catalogue is in `src/lib/rbac/catalogue.ts`. The database stores a
role's grants separately from assignments, so Phase 2 can provide a permission builder
for Founder-created custom roles without changing code or trusting browser state.

## Role assignment safeguards

- System roles are seeded configuration, not demo accounts.
- A signup gets only `customer` through the account-sync transaction.
- The seed never assigns `founder` to anyone.
- `npm run founder:provision` only works locally with an explicit confirmation phrase,
  an existing active RoomSync account, and no other active Founder. It creates an audit
  record.
- Expired or revoked `UserRole` records are excluded from authorization decisions.

## Current Phase 1 read APIs

- `GET /api/me/permissions` — active roles and effective grants for the signed-in user.
- `GET /api/admin/roles` — organization-scoped role visibility; requires `roles.read`.
- `GET /api/admin/audit-logs` — organization-scoped audit visibility; requires
  `audit.read`.

Role/permission creation and assignment endpoints are intentionally deferred to the
Phase 2 permission-builder implementation. There is no exposed mutation endpoint that
could grant elevated access before its validation, approval and auditing paths exist.
