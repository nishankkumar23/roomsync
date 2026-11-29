import { AuditOutcome, UserStatus } from "@prisma/client";
import type { AuthenticatedSubject } from "@/lib/auth";
import { ApiError } from "@/lib/api-response";
import { getPrisma } from "@/lib/prisma";

export async function syncApplicationAccount(subject: AuthenticatedSubject, request?: Request) {
  return getPrisma().$transaction(async (tx) => {
    const applicationUser = await tx.user.upsert({
      where: { id: subject.id },
      update: { email: subject.email },
      create: { id: subject.id, email: subject.email },
      select: { id: true, email: true, status: true, createdAt: true },
    });

    const customerRole = await tx.role.findUnique({ where: { slug: "customer" }, select: { id: true } });
    if (!customerRole) {
      throw new ApiError("RBAC_NOT_INITIALIZED", "System roles have not been initialized. Run the approved database seed.", 503);
    }
    if (applicationUser.status !== UserStatus.ACTIVE) {
      throw new ApiError("ACCOUNT_RESTRICTED", "This RoomSync account is not active.", 403);
    }

    // Every authenticated account receives only the minimum customer role. Elevated
    // roles require a separate, audited server-side assignment.
    await tx.userRole.upsert({
      where: { userId_roleId: { userId: subject.id, roleId: customerRole.id } },
      update: { revokedAt: null, expiresAt: null },
      create: { userId: subject.id, roleId: customerRole.id },
    });

    await tx.auditLog.create({
      data: {
        actorId: subject.id,
        action: "account.synced",
        entityType: "user",
        entityId: subject.id,
        outcome: AuditOutcome.SUCCESS,
        requestId: request?.headers.get("x-request-id") ?? undefined,
        ipAddress: request?.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
          ?? request?.headers.get("x-real-ip") ?? undefined,
        userAgent: request?.headers.get("user-agent")?.slice(0, 512) ?? undefined,
      },
    });

    return applicationUser;
  });
}
