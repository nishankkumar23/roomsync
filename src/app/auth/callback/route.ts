import { NextResponse } from "next/server";
import { syncApplicationAccount } from "@/lib/account-provisioning";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function safeReturnPath(value: string | null) {
  return value?.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeReturnPath(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/login?error=missing_code", url.origin));

  try {
    const supabase = await createSupabaseServerClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) return NextResponse.redirect(new URL("/login?error=auth_callback", url.origin));

    const { data } = await supabase.auth.getClaims();
    const subjectId = typeof data?.claims?.sub === "string" ? data.claims.sub : null;
    const email = typeof data?.claims?.email === "string" ? data.claims.email.toLowerCase() : null;
    if (!subjectId || !email) return NextResponse.redirect(new URL("/login?error=missing_identity", url.origin));

    await syncApplicationAccount({ id: subjectId, email }, request);
    return NextResponse.redirect(new URL(next, url.origin));
  } catch {
    return NextResponse.redirect(new URL("/login?error=configuration", url.origin));
  }
}
