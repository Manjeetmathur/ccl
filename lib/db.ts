import { neon } from "@neondatabase/serverless";

export interface DynamicNotice {
  id: number;
  seq_no: number | null;
  title: string;
  category: string;
  notice_date: string;
  reference_no: string;
  pdf_key: string;
  pdf_url: string;
  file_name: string;
  file_size: number;
  is_active: boolean;
  created_at: string;
}

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  return neon(url);
}

let tableEnsured = false;

export async function ensureNoticesTable() {
  const sql = getSql();
  if (!sql) return false;
  if (tableEnsured) return true;

  await sql`
    CREATE TABLE IF NOT EXISTS notices (
      id SERIAL PRIMARY KEY,
      seq_no INTEGER DEFAULT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'Result Publish',
      notice_date TEXT NOT NULL,
      reference_no TEXT NOT NULL DEFAULT '',
      pdf_key TEXT NOT NULL,
      pdf_url TEXT NOT NULL,
      file_name TEXT NOT NULL,
      file_size INTEGER NOT NULL DEFAULT 0,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`ALTER TABLE notices ADD COLUMN IF NOT EXISTS seq_no INTEGER DEFAULT NULL`;
  tableEnsured = true;
  return true;
}

export async function listNotices(category?: string): Promise<DynamicNotice[]> {
  const sql = getSql();
  if (!sql) return [];
  await ensureNoticesTable();

  if (category && category !== "all") {
    const rows = await sql`
      SELECT id, seq_no, title, category, notice_date, reference_no, pdf_key, pdf_url, file_name, file_size, is_active, created_at
      FROM notices
      WHERE is_active = TRUE AND category = ${category}
      ORDER BY seq_no ASC NULLS LAST, created_at DESC, id DESC
    `;
    return rows as DynamicNotice[];
  }

  const rows = await sql`
    SELECT id, seq_no, title, category, notice_date, reference_no, pdf_key, pdf_url, file_name, file_size, is_active, created_at
    FROM notices
    WHERE is_active = TRUE
    ORDER BY seq_no ASC NULLS LAST, created_at DESC, id DESC
  `;
  return rows as DynamicNotice[];
}

export async function getNoticeById(id: number): Promise<DynamicNotice | null> {
  const sql = getSql();
  if (!sql) return null;
  await ensureNoticesTable();

  const rows = await sql`
    SELECT id, seq_no, title, category, notice_date, reference_no, pdf_key, pdf_url, file_name, file_size, is_active, created_at
    FROM notices
    WHERE id = ${id} AND is_active = TRUE
    LIMIT 1
  `;
  return (rows[0] as DynamicNotice) || null;
}

export async function createNotice(input: {
  seqNo?: number | null;
  title: string;
  category: string;
  noticeDate: string;
  referenceNo?: string;
  pdfKey: string;
  pdfUrl: string;
  fileName: string;
  fileSize: number;
}): Promise<DynamicNotice> {
  const sql = getSql();
  if (!sql) {
    throw new Error("DATABASE_URL is not configured");
  }
  await ensureNoticesTable();

  const rows = await sql`
    INSERT INTO notices (seq_no, title, category, notice_date, reference_no, pdf_key, pdf_url, file_name, file_size)
    VALUES (
      ${input.seqNo ?? null},
      ${input.title},
      ${input.category},
      ${input.noticeDate},
      ${input.referenceNo || ""},
      ${input.pdfKey},
      ${input.pdfUrl},
      ${input.fileName},
      ${input.fileSize}
    )
    RETURNING id, seq_no, title, category, notice_date, reference_no, pdf_key, pdf_url, file_name, file_size, is_active, created_at
  `;
  return rows[0] as DynamicNotice;
}

export async function updateNotice(
  id: number,
  input: {
    seqNo?: number | null;
    title: string;
    category: string;
    noticeDate: string;
    referenceNo?: string;
    pdfKey?: string;
    pdfUrl?: string;
    fileName?: string;
    fileSize?: number;
  }
): Promise<DynamicNotice | null> {
  const sql = getSql();
  if (!sql) {
    throw new Error("DATABASE_URL is not configured");
  }
  await ensureNoticesTable();

  if (input.pdfKey && input.pdfUrl && input.fileName) {
    const rows = await sql`
      UPDATE notices
      SET seq_no = ${input.seqNo ?? null},
          title = ${input.title},
          category = ${input.category},
          notice_date = ${input.noticeDate},
          reference_no = ${input.referenceNo || ""},
          pdf_key = ${input.pdfKey},
          pdf_url = ${input.pdfUrl},
          file_name = ${input.fileName},
          file_size = ${input.fileSize || 0}
      WHERE id = ${id}
      RETURNING id, seq_no, title, category, notice_date, reference_no, pdf_key, pdf_url, file_name, file_size, is_active, created_at
    `;
    return (rows[0] as DynamicNotice) || null;
  }

  const rows = await sql`
    UPDATE notices
    SET seq_no = ${input.seqNo ?? null},
        title = ${input.title},
        category = ${input.category},
        notice_date = ${input.noticeDate},
        reference_no = ${input.referenceNo || ""}
    WHERE id = ${id}
    RETURNING id, seq_no, title, category, notice_date, reference_no, pdf_key, pdf_url, file_name, file_size, is_active, created_at
  `;
  return (rows[0] as DynamicNotice) || null;
}

export async function deleteNotice(id: number): Promise<DynamicNotice | null> {
  const sql = getSql();
  if (!sql) {
    throw new Error("DATABASE_URL is not configured");
  }
  await ensureNoticesTable();

  const rows = await sql`
    DELETE FROM notices
    WHERE id = ${id}
    RETURNING id, seq_no, title, category, notice_date, reference_no, pdf_key, pdf_url, file_name, file_size, is_active, created_at
  `;
  return (rows[0] as DynamicNotice) || null;
}

export function isDbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
