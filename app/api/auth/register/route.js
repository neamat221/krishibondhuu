import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getDb } from "@/lib/mongo/db";
import { ADMIN_EMAIL } from "@/lib/auth";

const PBKDF2_ITERATIONS = 120_000;
const ALLOWED_ROLES = new Set(["Farmer", "Buyer", "Expert"]);

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = crypto.pbkdf2Sync(password, salt, PBKDF2_ITERATIONS, 32, "sha256");
  return `${salt.toString("hex")}:${derived.toString("hex")}`;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const phone = String(body?.phone || "").trim();
    const district = String(body?.district || "");
    const requestedRole = String(body?.role || "Farmer");
    const role = ALLOWED_ROLES.has(requestedRole) ? requestedRole : "Farmer";
    const password = String(body?.password || "");

    if (!name) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "A valid email address is required." }, { status: 400 });
    }
    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }
    if (email === ADMIN_EMAIL.toLowerCase()) {
      return NextResponse.json(
        { error: "This email address is reserved." },
        { status: 403 }
      );
    }

    const db = await getDb("krishibondhu");
    const users = db.collection("users");
    await users.createIndex({ email: 1 }, { unique: true });

    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const doc = {
      name,
      email,
      phone,
      district,
      role,
      passwordHash: hashPassword(password),
      createdAt: new Date(),
    };

    const result = await users.insertOne(doc);

    const user = {
      id: String(result.insertedId),
      name: doc.name,
      email: doc.email,
      phone: doc.phone,
      district: doc.district,
      role: doc.role,
      createdAt: doc.createdAt.toISOString(),
    };

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    console.error("Registration failed:", error);
    return NextResponse.json(
      { error: "Could not create the account. Please try again." },
      { status: 500 }
    );
  }
}
