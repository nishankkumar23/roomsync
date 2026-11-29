import { PermissionScope } from "@prisma/client";
import { errorResponse, successResponse } from "@/lib/api-response";
import { getPrisma } from "@/lib/prisma";
import { requirePermissionAtScope } from "@/lib/rbac/authorization";

export const dynamic = "force-dynamic";

// Read-only until the Phase 2 permission-builder UI and mutation validation are complete.
export async function GET() {
  try {
    await requirePermissionAtScope("roles.read", PermissionScope.ORGANIZATION);
    const roles = await getPrisma().role.findMany({
      orderBy: [{ isSystem: "desc" }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        isSystem: true,
        isAssignable: true,
        permissions: {
          orderBy: { permission: { key: "asc" } },
          select: { scope: true, permission: { select: { key: true, category: true, description: true } } },
        },
      },
    });
    return successResponse({ roles });
  } catch (error) {
    return errorResponse(error);
  }
}
