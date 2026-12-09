import { NextRequest, NextResponse } from "next/server";
import { BackendLoginResponse, safeNext, sessionRedirect } from "@/lib/auth-session";
import { publicOrigin } from "@/lib/public-origin";

export async function POST(request: NextRequest) {
  const origin = publicOrigin(request);
  const formData = await request.formData();
  const email = normalizeDemoLoginEmail(String(formData.get("email") ?? "").trim());
  const password = String(formData.get("password") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));
  const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  const fail = (error: string) => NextResponse.redirect(new URL(`/login?error=${error}&next=${encodeURIComponent(next)}`, origin));

  if (!apiUrl) return fail("api_env");
  if (!email || !password) return fail("password_required");

  const loginResponse = await fetch(`${apiUrl}/api/auth/login`, {
    method: "POST",
    cache: "no-store",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password })
  }).catch(() => null);

  if (!loginResponse) return fail("api_env");
  if (loginResponse.status === 403) return fail("account_locked");
  if (!loginResponse.ok) return fail("password_login");

  const login = (await loginResponse.json()) as BackendLoginResponse;
  if (!login.sessionToken) return fail("role_lookup");
  return sessionRedirect({ ...login, sessionToken: login.sessionToken }, next, origin);
}

function normalizeDemoLoginEmail(value: string) {
  const key = value.toLowerCase();
  const aliases: Record<string, string> = {
    staffdemo: "staff.demo@homestay.local",
    "staffdemo@gmail.com": "staff.demo@homestay.local",
    ownerstaffdemo: "ownerstaff.demo@homestay.local",
    "ownerstaffdemo@gmail.com": "ownerstaff.demo@homestay.local"
  };
  return aliases[key] ?? value;
}
