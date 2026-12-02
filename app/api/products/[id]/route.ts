import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb } from "@/lib/mongo/db";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-session";
import {
  toProductResponse,
  validateProductFields,
} from "@/lib/product-api";

async function isAdmin() {
  const cookieStore = await cookies();
  return verifyAdminSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
}

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Admin login required." }, { status: 401 });
    }

    const id = Number((await params).id);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const fields = validateProductFields(body);
    if (Object.keys(fields).length === 0) {
      return NextResponse.json({ error: "No product fields to update." }, { status: 400 });
    }

    const db = await getDb("krishibondhu");
    const result = await db
      .collection("products")
      .findOneAndUpdate({ id }, { $set: fields }, { returnDocument: "after" });

    if (!result) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product: toProductResponse(result) });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update product." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Admin login required." }, { status: 401 });
    }

    const id = Number((await params).id);
    if (!Number.isFinite(id)) {
      return NextResponse.json({ error: "Invalid product id." }, { status: 400 });
    }

    const db = await getDb("krishibondhu");
    const result = await db.collection("products").deleteOne({ id });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete product." },
      { status: 500 },
    );
  }
}
