import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { validateReturnUrl } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey =
    process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing SUPABASE_URL / NEXT_PUBLIC_SUPABASE_URL or SUPABASE_ANON_KEY / NEXT_PUBLIC_SUPABASE_ANON_KEY in proxy environment."
    );
  }

  const cookiesToSetBuffer: Array<{ name: string; value: string; options?: Record<string, unknown> }> = [];

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
          cookiesToSetBuffer.push({ name, value, options });
        });
      },
    },
  });

  // Refresh auth session
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // Determine if target path requires authentication
  const isProtectedPath =
    pathname.startsWith("/admin") || pathname.includes("/dashboard");

  if (isProtectedPath && !user) {
    const loginUrl = new URL("/login", request.url);
    const returnUrl = validateReturnUrl(pathname + request.nextUrl.search);
    if (returnUrl) {
      loginUrl.searchParams.set("returnUrl", returnUrl);
    }

    const redirectResponse = NextResponse.redirect(loginUrl);
    // Preserve any cookie headers (such as auth token clean-ups)
    cookiesToSetBuffer.forEach(({ name, value, options }) => {
      redirectResponse.cookies.set(name, value, options);
    });
    return redirectResponse;
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
