import { ApiError } from "@/lib/api-response";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthenticatedSubject = {
  id: string;
  email: string;
};

export async function requireAuthenticatedSubject(): Promise<AuthenticatedSubject> {
  let supabase;
  try {
    supabase = await createSupabaseServerClient();
  } catch {
    throw new ApiError("AUTH_CONFIGURATION_ERROR", "Authentication is not configured.", 503);
  }

  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const subjectId = typeof claims?.sub === "string" ? claims.sub : null;
  const email = typeof claims?.email === "string" ? claims.email : null;

  if (error || !subjectId || !email) {
    throw new ApiError("UNAUTHENTICATED", "A valid signed-in session is required.", 401);
  }

  return { id: subjectId, email: email.toLowerCase() };
}
