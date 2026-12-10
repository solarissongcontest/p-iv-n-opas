import { createHmac, timingSafeEqual } from "node:crypto";

export type Profile = "Arthur" | "Sofia";
const cookieName = "opk_profile_v1";
const maxAge = 60 * 60 * 24 * 180;
const sign = (payload: string, secret: string) =>
  createHmac("sha256", secret)
    .update("opk-profile-v1:" + payload)
    .digest("base64url");
function equal(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function normalizeProfile(value: unknown): Profile | null {
  if (typeof value !== "string") return null;
  switch (value.trim().toLowerCase()) {
    case "arthur":
      return "Arthur";
    case "sofia":
      return "Sofia";
    default:
      return null;
  }
}
export function verifySetupCode(profile: Profile, code: unknown, env = process.env) {
  const expected =
    env[profile === "Arthur" ? "ARTHUR_DEVICE_SETUP_CODE" : "SOFIA_DEVICE_SETUP_CODE"];
  return Boolean(
    expected && expected.length >= 24 && typeof code === "string" && equal(expected, code),
  );
}
export function createProfileToken(profile: Profile, secret: string, now = Date.now()) {
  const payload = Buffer.from(JSON.stringify({ profile, expires: now + maxAge * 1000 })).toString(
    "base64url",
  );
  return payload + "." + sign(payload, secret);
}
export function verifyProfileToken(
  token: string,
  secret: string,
  now = Date.now(),
): Profile | null {
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined || !equal(sign(payload, secret), signature))
    return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      profile?: unknown;
      expires?: unknown;
    };
    if (typeof data.expires !== "number" || data.expires <= now) return null;
    return data.profile === "Arthur" || data.profile === "Sofia" ? data.profile : null;
  } catch {
    return null;
  }
}
export function getProfile(
  request: Request,
  secret = process.env["SUPABASE_JWT_SECRET"],
): Profile | null {
  if (!secret) return null;
  const token = request.headers
    .get("cookie")
    ?.split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(cookieName + "="))
    ?.slice(cookieName.length + 1);
  return token ? verifyProfileToken(token, secret) : null;
}
export function profileCookie(request: Request, token: string | null) {
  const secure =
    new URL(request.url).protocol === "https:" || process.env["NODE_ENV"] === "production";
  return (
    cookieName +
    "=" +
    (token ?? "") +
    "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
    (token ? maxAge : 0) +
    (secure ? "; Secure" : "")
  );
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return origin === new URL(request.url).origin;
}
export function profileResponse(data: unknown, status = 200, cookie?: string) {
  const headers = new Headers({ "Cache-Control": "no-store", "Content-Type": "application/json" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(JSON.stringify(data), { status, headers });
}
