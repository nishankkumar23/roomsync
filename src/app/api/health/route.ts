import { successResponse } from "@/lib/api-response";
import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export function GET() {
  // Parsing here validates configured server variables without disclosing them.
  void env;
  return successResponse({
    status: "ok",
    service: "roomsync-api",
    timestamp: new Date().toISOString(),
  });
}
