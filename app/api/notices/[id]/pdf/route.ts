import { NextRequest, NextResponse } from "next/server";
import { getNoticeById } from "@/lib/db";
import { getPresignedPdfUrl } from "@/lib/s3";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const noticeId = Number(id);
    if (!Number.isInteger(noticeId) || noticeId <= 0) {
      return NextResponse.json({ error: "Invalid notice ID" }, { status: 400 });
    }

    const notice = await getNoticeById(noticeId);
    if (!notice) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }

    const url = await getPresignedPdfUrl(notice.pdf_key);
    return NextResponse.redirect(url, { status: 302 });
  } catch (err) {
    console.error("GET /api/notices/[id]/pdf error:", err);
    return NextResponse.json(
      { error: "Unable to open PDF document" },
      { status: 500 }
    );
  }
}
