import { errorResponse, successResponse } from "@/lib/api-response";
import { requireAuthenticatedSubject } from "@/lib/auth";
import { syncApplicationAccount } from "@/lib/account-provisioning";

export const dynamic = "force-dynamic";

// Creates the RoomSync application record for a verified Supabase subject. This
// endpoint intentionally does not accept an ID, email, role, or status from the client.
export async function POST(request: Request) {
  try {
    const subject = await requireAuthenticatedSubject();
    const user = await syncApplicationAccount(subject, request);

    return successResponse({ user }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
