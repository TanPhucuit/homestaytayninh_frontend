import { NextRequest, NextResponse } from "next/server";
import { BackendLoginResponse, safeNext, sessionRedirect } from "@/lib/auth-session";
import { publicOrigin } from "@/lib/public-origin";

export async function POST(request: NextRequest) {
  const origin = publicOrigin(request);
  const formData = await request.formData();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  const fail = (error: string) =>
    NextResponse.redirect(new URL(`/register?error=${error}&next=${encodeURIComponent(next)}`, origin));

  if (!apiUrl) return fail("api_env");
  if (!name || !email || !password) return fail("required");
  if (password.length < 8) return fail("password_short");
  if (password !== confirm) return fail("password_mismatch");

  const response = await fetch(`${apiUrl}/api/auth/register`, {
    method: "POST",
    cache: "no-store",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ name, email, password })
  }).catch(() => null);

  if (!response) return fail("api_env");
  if (response.status === 409) return fail("email_taken");
  if (!response.ok) return fail("invalid");

  const login = (await response.json()) as BackendLoginResponse;
  if (!login.sessionToken) return NextResponse.redirect(new URL("/login?error=role_lookup", origin));
  return sessionRedirect({ ...login, sessionToken: login.sessionToken }, next, origin);
}
