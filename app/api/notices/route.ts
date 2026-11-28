import { NextRequest, NextResponse } from "next/server";
import { listNotices, isDbConfigured } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category") || undefined;
    const notices = await listNotices(category);
    return NextResponse.json({
      configured: isDbConfigured(),
      notices,
    });
  } catch (err) {
    console.error("GET /api/notices error:", err);
    return NextResponse.json(
      { configured: isDbConfigured(), notices: [], error: "Failed to load notices" },
      { status: 500 }
    );
  }
}
