import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { createNotice, isDbConfigured, listNotices } from "@/lib/db";
import { isS3Configured, uploadPdfToS3 } from "@/lib/s3";

const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const notices = await listNotices();
    return NextResponse.json({ notices });
  } catch (err) {
    console.error("GET /api/admin/notices error:", err);
    return NextResponse.json({ error: "Failed to fetch notices" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isDbConfigured() || !isS3Configured()) {
    return NextResponse.json(
      {
        error:
          "NeonDB (DATABASE_URL) and AWS S3 (AWS_REGION, AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_S3_BUCKET) must be configured.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await req.formData();
    const seqNoRaw = String(formData.get("seqNo") || "").trim();
    const seqNoParsed = seqNoRaw ? Number(seqNoRaw) : null;
    const seqNo = seqNoParsed !== null && Number.isInteger(seqNoParsed) && seqNoParsed > 0 ? seqNoParsed : null;
    const title = String(formData.get("title") || "").trim();
    const category = String(formData.get("category") || "Result Publish").trim();
    const noticeDate = String(formData.get("noticeDate") || "").trim();
    const referenceNo = String(formData.get("referenceNo") || "").trim();
    const file = formData.get("file");

    if (seqNoRaw && seqNo === null) {
      return NextResponse.json({ error: "Sequence number must be a positive integer." }, { status: 400 });
    }

    if (!title) {
      return NextResponse.json({ error: "Notice title/subject is required." }, { status: 400 });
    }
    if (!noticeDate) {
      return NextResponse.json({ error: "Notice date is required." }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "A PDF file is required." }, { status: 400 });
    }
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        { error: "Only PDF files are allowed." },
        { status: 400 }
      );
    }
    if (file.size === 0 || file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: "PDF file must be between 1 byte and 20 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { key, url } = await uploadPdfToS3(buffer, file.name);
    const created = await createNotice({
      seqNo,
      title,
      category,
      noticeDate,
      referenceNo,
      pdfKey: key,
      pdfUrl: url,
      fileName: file.name,
      fileSize: file.size,
    });

    return NextResponse.json({ notice: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/notices error:", err);
    return NextResponse.json(
      { error: "Failed to publish notice. Check S3 and NeonDB configuration." },
      { status: 500 }
    );
  }
}
