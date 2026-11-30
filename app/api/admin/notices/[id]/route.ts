import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { deleteNotice, getNoticeById, updateNotice } from "@/lib/db";
import { deletePdfFromS3, isS3Configured, uploadPdfToS3 } from "@/lib/s3";

const MAX_PDF_BYTES = 20 * 1024 * 1024;

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const noticeId = Number(id);
    if (!Number.isInteger(noticeId) || noticeId <= 0) {
      return NextResponse.json({ error: "Invalid notice ID" }, { status: 400 });
    }

    const existing = await getNoticeById(noticeId);
    if (!existing) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }

    const formData = await req.formData();
    const seqNoRaw = String(formData.get("seqNo") || "").trim();
    const seqNoParsed = seqNoRaw ? Number(seqNoRaw) : null;
    const seqNo = seqNoParsed !== null && Number.isInteger(seqNoParsed) && seqNoParsed > 0 ? seqNoParsed : null;
    const title = String(formData.get("title") || "").trim();
    const category = String(formData.get("category") || existing.category).trim();
    const noticeDate = String(formData.get("noticeDate") || existing.notice_date).trim();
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

    let pdfKey: string | undefined;
    let pdfUrl: string | undefined;
    let fileName: string | undefined;
    let fileSize: number | undefined;

    if (file instanceof File && file.size > 0) {
      if (!isS3Configured()) {
        return NextResponse.json({ error: "AWS S3 is not configured." }, { status: 503 });
      }
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        return NextResponse.json({ error: "Only PDF files are allowed." }, { status: 400 });
      }
      if (file.size > MAX_PDF_BYTES) {
        return NextResponse.json({ error: "PDF file must be <= 20 MB." }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const uploaded = await uploadPdfToS3(buffer, file.name);
      pdfKey = uploaded.key;
      pdfUrl = uploaded.url;
      fileName = file.name;
      fileSize = file.size;
    }

    const updated = await updateNotice(noticeId, {
      seqNo,
      title,
      category,
      noticeDate,
      referenceNo,
      pdfKey,
      pdfUrl,
      fileName,
      fileSize,
    });

    if (pdfKey && existing.pdf_key && existing.pdf_key !== pdfKey) {
      await deletePdfFromS3(existing.pdf_key).catch((e) => {
        console.error("S3 old PDF cleanup warning:", e);
      });
    }

    return NextResponse.json({ notice: updated });
  } catch (err) {
    console.error("PATCH /api/admin/notices/[id] error:", err);
    return NextResponse.json({ error: "Failed to update notice" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const noticeId = Number(id);
    if (!Number.isInteger(noticeId) || noticeId <= 0) {
      return NextResponse.json({ error: "Invalid notice ID" }, { status: 400 });
    }

    const deleted = await deleteNotice(noticeId);
    if (!deleted) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }

    await deletePdfFromS3(deleted.pdf_key).catch((e) => {
      console.error("S3 delete warning:", e);
    });

    return NextResponse.json({ deletedId: deleted.id });
  } catch (err) {
    console.error("DELETE /api/admin/notices/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete notice" },
      { status: 500 }
    );
  }
}
