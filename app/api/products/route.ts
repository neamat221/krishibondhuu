import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongo/db";
import {
  toProductResponse,
  validateProductFields,
} from "@/lib/product-api";

export async function GET() {
  try {
    const db = await getDb("krishibondhu");
    const docs = await db
      .collection("products")
      .find({})
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      products: docs.map((doc) => toProductResponse(doc)),
    });
  } catch (error) {
    console.error("Loading products failed:", error);
    return NextResponse.json(
      { error: "Could not load products." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const fields = validateProductFields(body);

    const name = String(fields.name ?? "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Product name is required." },
        { status: 400 },
      );
    }

    const doc = {
      id: Date.now(),
      name,
      category: String(fields.category ?? "Vegetables"),
      price: Number(fields.price ?? 0),
      unit: String(fields.unit ?? "kg"),
      quantity: String(fields.quantity ?? ""),
      stock: String(fields.stock ?? ""),
      seller: String(fields.seller ?? "You"),
      phone: String(fields.phone ?? ""),
      email: String(fields.email ?? ""),
      location: String(fields.location ?? ""),
      emoji: String(fields.emoji ?? "🌿"),
      color: String(fields.color ?? ""),
      image: String(fields.image ?? ""),
      submitted: String(fields.submitted ?? new Date().toLocaleDateString("en-GB")),
      status: "Pending",
      createdAt: new Date(),
    };

    if (!Number.isFinite(doc.price) || doc.price <= 0) {
      return NextResponse.json(
        { error: "A valid price is required." },
        { status: 400 },
      );
    }

    const db = await getDb("krishibondhu");
    const collection = db.collection("products");
    await collection.createIndex({ id: 1 }, { unique: true });

    let result;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        result = await collection.insertOne(doc);
        break;
      } catch (error) {
        const code = (error as { code?: unknown })?.code;
        if (code === 11000 && attempt < 4) {
          doc.id += 1;
          continue;
        }
        throw error;
      }
    }

    if (!result) {
      throw new Error("Could not save the product.");
    }

    return NextResponse.json(
      { product: { ...toProductResponse(doc), mongoId: String(result.insertedId) } },
      { status: 201 },
    );
  } catch (error) {
    console.error("Inserting product failed:", error);
    return NextResponse.json(
      { error: "Could not save the product." },
      { status: 500 },
    );
  }
}
