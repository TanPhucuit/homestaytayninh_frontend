import { NextResponse } from "next/server";
import { homeForRole, parseRole } from "@/lib/rbac";
import { SESSION_COOKIE_NAME } from "@/lib/session-cookie";

export type BackendLoginResponse = {
  sessionToken?: string;
  expiresAt?: string;
  redirectTo?: string;
  role?: string;
  user?: { role?: string };
};

export function safeNext(value?: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

/** Redirects to the next page (or the role's home) and stores the backend session token in the httpOnly cookie. */
export function sessionRedirect(login: BackendLoginResponse & { sessionToken: string }, next: string, origin: string) {
  const role = parseRole(login.user?.role ?? login.role) ?? "CUSTOMER";
  const target = next === "/" ? login.redirectTo || homeForRole(role) : next;
  const response = NextResponse.redirect(new URL(target, origin));
  response.cookies.set(SESSION_COOKIE_NAME, login.sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: login.expiresAt ? new Date(login.expiresAt) : undefined,
    maxAge: login.expiresAt ? undefined : 60 * 60 * 24 * 7
  });
  return response;
}
