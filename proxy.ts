import { createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";
import { validateReturnUrl } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "";

  // 1. Host & domain canonical enforcement (301 redirect legacy vercel and www domains)
  const lowerHost = host.toLowerCase().split(":")[0];
  if (lowerHost === "cafe-gray-ten.vercel.app" || lowerHost === "www.cryemic.in") {
    const targetUrl = new URL(`https://cryemic.in${pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(targetUrl, 301);
  }

  // 2. Identify private / protected / auth paths requiring noindex & session checks
  const isProtectedPath =
    pathname.startsWith("/admin") || pathname.includes("/dashboard");

  const isNoIndexPath =
    isProtectedPath ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.includes("/bill/") ||
    pathname.includes("/offers");

  // Skip auth entirely for public pages that never need session refresh
  if (!isProtectedPath) {
    const response = NextResponse.next();
    if (isNoIndexPath) {
      response.headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    return response;
  }

  let supabaseResponse = NextResponse.next({
    request,
  });
  supabaseResponse.headers.set("X-Robots-Tag", "noindex, nofollow");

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
        supabaseResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
          cookiesToSetBuffer.push({ name, value, options });
        });
      },
    },
  });

  // Local JWT / session check for proxy redirect-to-login decision (avoids network roundtrip)
  let hasValidAuth = false;
  try {
    if (typeof supabase.auth.getClaims === "function") {
      const { data: claimsData } = await supabase.auth.getClaims();
      if (claimsData?.claims) {
        hasValidAuth = true;
      }
    }
  } catch {
    // Fallback to getSession if getClaims errors
  }

  if (!hasValidAuth) {
    const { data: sessionData } = await supabase.auth.getSession();
    hasValidAuth = Boolean(sessionData?.session?.user);
  }

  if (!hasValidAuth) {
    const loginUrl = new URL("/login", request.url);
    const returnUrl = validateReturnUrl(pathname + request.nextUrl.search);
    if (returnUrl) {
      loginUrl.searchParams.set("returnUrl", returnUrl);
    }

    const redirectResponse = NextResponse.redirect(loginUrl);
    redirectResponse.headers.set("X-Robots-Tag", "noindex, nofollow");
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