import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getAdminCookieName,
  isAdminAuthenticated,
} from "@/lib/auth";
import { isDbConfigured } from "@/lib/db";
import { isS3Configured } from "@/lib/s3";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({
    authenticated,
    envStatus: {
      database: isDbConfigured(),
      s3: isS3Configured(),
      adminPassword: Boolean(process.env.ADMIN_PASSWORD),
    },
  });
}

export async function POST(req: NextRequest) {
  const configuredPassword = process.env.ADMIN_PASSWORD;
  if (!configuredPassword) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD is not configured in environment variables." },
      { status: 503 }
    );
  }

  let body: { password?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const input = String(body.password || "");
  const a = Buffer.from(input, "utf8");
  const b = Buffer.from(configuredPassword, "utf8");
  const valid = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!valid) {
    return NextResponse.json({ error: "Invalid admin password" }, { status: 401 });
  }

  const token = createSessionToken();
  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(getAdminCookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(getAdminCookieName());
  return res;
}
