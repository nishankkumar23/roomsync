import { errorResponse, successResponse } from "@/lib/api-response";
import { requireAuthorization } from "@/lib/rbac/authorization";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const context = await requireAuthorization();
    return successResponse({
      userId: context.subject.id,
      roles: context.roles,
      permissions: context.permissions,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
