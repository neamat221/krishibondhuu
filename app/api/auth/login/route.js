import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getDb } from "@/lib/mongo/db";
import {
  ADMIN_EMAIL,
  ADMIN_USER,
  DEMO_EMAIL,
  DEMO_PASSWORD,
} from "@/lib/auth";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  createAdminSessionToken,
} from "@/lib/admin-session";

const ADMIN_PASSWORD = "123456";
const DEMO_USER = {
  id: "demo-user",
  name: "Demo Farmer",
  email: DEMO_EMAIL,
  phone: "",
  district: "Dhaka",
  role: "Farmer",
  createdAt: "2026-01-01T00:00:00.000Z",
};

const PBKDF2_ITERATIONS = 120_000;

function verifyPassword(password, stored) {
  const [saltHex, hashHex] = String(stored || "").split(":");
  if (!saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, "hex");
  const expected = Buffer.from(hashHex, "hex");
  const derived = crypto.pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, expected.length, "sha256");
  return crypto.timingSafeEqual(derived, expected);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    if (email === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
      const response = NextResponse.json({ user: ADMIN_USER });
      response.cookies.set(ADMIN_SESSION_COOKIE, await createAdminSessionToken(), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: ADMIN_SESSION_MAX_AGE,
      });
      return response;
    }

    if (email === DEMO_EMAIL.toLowerCase() && password === DEMO_PASSWORD) {
      const response = NextResponse.json({ user: DEMO_USER });
      response.cookies.set(ADMIN_SESSION_COOKIE, "", { path: "/", maxAge: 0 });
      return response;
    }

    const db = await getDb("krishibondhu");
    const users = db.collection("users");
    const found = await users.findOne({ email });

    if (!found || !verifyPassword(password, found.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const user = {
      id: String(found._id),
      name: found.name,
      email: found.email,
      phone: found.phone || "",
      district: found.district || "",
      role: found.role || "Farmer",
      createdAt: found.createdAt ? new Date(found.createdAt).toISOString() : new Date().toISOString(),
    };

    const response = NextResponse.json({ user });
    response.cookies.set(ADMIN_SESSION_COOKIE, "", { path: "/", maxAge: 0 });
    return response;
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json(
      { error: "Could not log in. Please try again." },
      { status: 500 }
    );
  }
}
