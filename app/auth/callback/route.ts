import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const rawForwardedHost = request.headers.get("x-forwarded-host");
      const forwardedHost = rawForwardedHost?.split(",")[0]?.trim();
      const forwardedProto =
        request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
        "https";
      const isLocalEnv = process.env.NODE_ENV === "development";

      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}/?welcome=1`);
      }
      if (forwardedHost) {
        return NextResponse.redirect(
          `${forwardedProto}://${forwardedHost}/?welcome=1`
        );
      }
      return NextResponse.redirect(`${origin}/?welcome=1`);
    }
  }

  return NextResponse.redirect(`${origin}/`);
}
