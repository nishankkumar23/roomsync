import { PermissionScope } from "@prisma/client";
import { z } from "zod";
import { ApiError, errorResponse, successResponse } from "@/lib/api-response";
import { getPrisma } from "@/lib/prisma";
import { requirePermissionAtScope } from "@/lib/rbac/authorization";

const querySchema = z.object({ limit: z.coerce.number().int().min(1).max(100).default(50) });

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requirePermissionAtScope("audit.read", PermissionScope.ORGANIZATION);
    const query = querySchema.safeParse(Object.fromEntries(new URL(request.url).searchParams));
    if (!query.success) throw new ApiError("VALIDATION_ERROR", "Invalid audit-log query.", 422);

    const auditLogs = await getPrisma().auditLog.findMany({
      take: query.data.limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        actorId: true,
        action: true,
        entityType: true,
        entityId: true,
        outcome: true,
        requestId: true,
        createdAt: true,
      },
    });
    return successResponse({ auditLogs });
  } catch (error) {
    return errorResponse(error);
  }
}
