import { PermissionScope, UserStatus } from "@prisma/client";
import { ApiError } from "@/lib/api-response";
import { requireAuthenticatedSubject, type AuthenticatedSubject } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import type { PermissionKey } from "@/lib/rbac/catalogue";

const scopeRank: Record<PermissionScope, number> = {
  SELF: 1,
  ASSIGNED: 2,
  DEPARTMENT: 3,
  CITY: 4,
  ORGANIZATION: 5,
};

export type EffectivePermission = {
  key: string;
  scope: PermissionScope;
};

export type AuthorizationContext = {
  subject: AuthenticatedSubject;
  permissions: EffectivePermission[];
  roles: string[];
};

export async function getAuthorizationContext(subject: AuthenticatedSubject): Promise<AuthorizationContext> {
  const applicationUser = await getPrisma().user.findUnique({
    where: { id: subject.id },
    select: {
      status: true,
      roles: {
        where: {
          revokedAt: null,
          OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
        },
        select: {
          role: {
            select: {
              slug: true,
              permissions: { select: { scope: true, permission: { select: { key: true } } } },
            },
          },
        },
      },
    },
  });

  if (!applicationUser) {
    throw new ApiError("ACCOUNT_NOT_READY", "Your RoomSync account has not been initialized.", 403);
  }
  if (applicationUser.status !== UserStatus.ACTIVE) {
    throw new ApiError("ACCOUNT_RESTRICTED", "This RoomSync account is not active.", 403);
  }

  const grants = new Map<string, PermissionScope>();
  for (const assignment of applicationUser.roles) {
    for (const grant of assignment.role.permissions) {
      const current = grants.get(grant.permission.key);
      if (!current || scopeRank[grant.scope] > scopeRank[current]) {
        grants.set(grant.permission.key, grant.scope);
      }
    }
  }

  return {
    subject,
    roles: applicationUser.roles.map((assignment) => assignment.role.slug),
    permissions: Array.from(grants, ([key, scope]) => ({ key, scope })).sort((a, b) => a.key.localeCompare(b.key)),
  };
}

export async function requireAuthorization(): Promise<AuthorizationContext> {
  return getAuthorizationContext(await requireAuthenticatedSubject());
}

export async function requirePermission(permission: PermissionKey): Promise<AuthorizationContext> {
  const context = await requireAuthorization();
  if (!context.permissions.some((grant) => grant.key === permission)) {
    throw new ApiError("FORBIDDEN", "You do not have permission to perform this action.", 403);
  }
  return context;
}

export async function requirePermissionAtScope(
  permission: PermissionKey,
  requiredScope: PermissionScope,
): Promise<AuthorizationContext> {
  const context = await requireAuthorization();
  const grant = context.permissions.find((candidate) => candidate.key === permission);
  if (!grant || !scopeAllows(grant.scope, requiredScope)) {
    throw new ApiError("FORBIDDEN", "You do not have permission to perform this action at the required scope.", 403);
  }
  return context;
}

export function scopeAllows(granted: PermissionScope, required: PermissionScope) {
  return scopeRank[granted] >= scopeRank[required];
}
