import { NextResponse } from "next/server";
import { connectToMongoDB } from "@/lib/mongo/db";

export async function GET() {
  try {
    const client = await connectToMongoDB();
    await client.db("admin").command({ ping: 1 });
    return NextResponse.json({
      connected: true,
      database: "krishibondhu",
    });
  } catch (error) {
    console.error("MongoDB connection check failed:", error);
    return NextResponse.json(
      {
        connected: false,
        database: "krishibondhu",
        error: "Could not connect to MongoDB.",
      },
      { status: 500 },
    );
  }
}
