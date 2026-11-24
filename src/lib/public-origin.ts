import type { NextRequest } from "next/server";

const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:|$)/i;

/**
 * Public origin of the app. Behind Render's proxy `request.nextUrl.origin` is the internal
 * address (https://localhost:10000), so redirects must be built from the forwarded host instead.
 */
export function publicOrigin(request: NextRequest): string {
  const first = (value: string | null) => value?.split(",")[0].trim() || "";
  const forwardedHost = first(request.headers.get("x-forwarded-host"));
  const host = forwardedHost || first(request.headers.get("host"));
  if (host && !LOCAL_HOST.test(host)) {
    const proto = first(request.headers.get("x-forwarded-proto")) || "https";
    return `${proto}://${host}`;
  }
  if (process.env.NODE_ENV === "production" && process.env.GOOGLE_REDIRECT_URI) {
    try {
      return new URL(process.env.GOOGLE_REDIRECT_URI).origin;
    } catch {
      // fall through to the request origin
    }
  }
  return request.nextUrl.origin;
}
