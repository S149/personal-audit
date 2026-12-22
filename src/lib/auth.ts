import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "session";
const MAX_AGE = 60 * 60 * 24 * 90;

function env(name: "APP_PASSWORD" | "SESSION_SECRET") {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

const equal = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

// The password is part of the signature, so changing it signs out every device.
const sign = (expires: string) =>
  createHmac("sha256", env("SESSION_SECRET")).update(`${expires}:${env("APP_PASSWORD")}`).digest("hex");

export async function signIn(password: string): Promise<boolean> {
  if (!equal(password, env("APP_PASSWORD"))) return false;
  const expires = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
  return true;
}

export async function signOut() {
  (await cookies()).delete(COOKIE);
}

export async function isSignedIn(): Promise<boolean> {
  const [expires, signature] = (await cookies()).get(COOKIE)?.value.split(".") ?? [];
  return Boolean(expires && signature && Number(expires) > Date.now() && equal(signature, sign(expires)));
}

export async function requireAuth() {
  if (!(await isSignedIn())) redirect("/login");
}
