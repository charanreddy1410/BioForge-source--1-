import * as client from "openid-client";
import crypto from "crypto";
import { type Request, type Response } from "express";
import { db, sessionsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import type { AuthUser } from "@workspace/api-zod";

export const ISSUER_URL = process.env.ISSUER_URL ?? "https://replit.com/oidc";
export const SESSION_COOKIE = "sid";
export const SESSION_TTL = 7 * 24 * 60 * 60 * 1000;
export const OTP_TTL = 10 * 60 * 1000; // 10 minutes
export const MAX_OTP_ATTEMPTS = 5;

export interface SessionData {
  user: AuthUser;
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
}

let oidcConfig: client.Configuration | null = null;

export async function getOidcConfig(): Promise<client.Configuration> {
  if (!oidcConfig) {
    oidcConfig = await client.discovery(
      new URL(ISSUER_URL),
      process.env.REPL_ID!,
    );
  }
  return oidcConfig;
}

// OTP utilities
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendOTPToPhone(phone: string, otp: string): Promise<boolean> {
  // TODO: Integrate with SMS service (Twilio, AWS SNS, etc.)
  // For now, we'll just log it
  console.log(`[OTP] Sending OTP ${otp} to phone ${phone}`);
  return true;
}

export async function saveOTP(phone: string, otp: string): Promise<void> {
  const expiryTime = new Date(Date.now() + OTP_TTL);
  await db
    .update(usersTable)
    .set({
      otp,
      otpExpiry: expiryTime,
      otpAttempts: 0,
    })
    .where(eq(usersTable.phone, phone));
}

export async function verifyOTP(phone: string, otp: string): Promise<boolean> {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.phone, phone));

  if (!user) return false;
  if (!user.otp || !user.otpExpiry) return false;
  if (user.otpExpiry < new Date()) return false;
  if (user.otpAttempts! >= MAX_OTP_ATTEMPTS) return false;
  if (user.otp !== otp) {
    await db
      .update(usersTable)
      .set({ otpAttempts: (user.otpAttempts ?? 0) + 1 })
      .where(eq(usersTable.phone, phone));
    return false;
  }

  // Clear OTP after successful verification
  await db
    .update(usersTable)
    .set({
      otp: null,
      otpExpiry: null,
      otpAttempts: 0,
      isPhoneVerified: true,
    })
    .where(eq(usersTable.phone, phone));

  return true;
}

export async function createSession(data: SessionData): Promise<string> {
  const sid = crypto.randomBytes(32).toString("hex");
  await db.insert(sessionsTable).values({
    sid,
    sess: data as unknown as Record<string, unknown>,
    expire: new Date(Date.now() + SESSION_TTL),
  });
  return sid;
}

export async function getSession(sid: string): Promise<SessionData | null> {
  const [row] = await db
    .select()
    .from(sessionsTable)
    .where(eq(sessionsTable.sid, sid));

  if (!row || row.expire < new Date()) {
    if (row) await deleteSession(sid);
    return null;
  }

  return row.sess as unknown as SessionData;
}

export async function updateSession(
  sid: string,
  data: SessionData,
): Promise<void> {
  await db
    .update(sessionsTable)
    .set({
      sess: data as unknown as Record<string, unknown>,
      expire: new Date(Date.now() + SESSION_TTL),
    })
    .where(eq(sessionsTable.sid, sid));
}

export async function deleteSession(sid: string): Promise<void> {
  await db.delete(sessionsTable).where(eq(sessionsTable.sid, sid));
}

export async function clearSession(
  res: Response,
  sid?: string,
): Promise<void> {
  if (sid) await deleteSession(sid);
  res.clearCookie(SESSION_COOKIE, { path: "/" });
}

export function getSessionId(req: Request): string | undefined {
  const authHeader = req.headers["authorization"];
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return req.cookies?.[SESSION_COOKIE];
}
