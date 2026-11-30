"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface EnvStatus {
  database: boolean;
  s3: boolean;
  adminPassword: boolean;
}

interface DynamicNotice {
  id: number;
  seq_no: number | null;
  title: string;
  category: string;
  notice_date: string;
  reference_no: string;
  file_name: string;
  file_size: number;
  created_at: string;
}

const CATEGORIES = [
  "Result Publish",
  "Official Notices",
  "Employment Notices",
  "Marketing & Sales",
  "SD & CSR Notices",
  "Land & Revenue Notices",
];

function todayDdMmYyyy() {
  const d = new Date();
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

export default function AdminNoticesPage() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [envStatus, setEnvStatus] = useState<EnvStatus>({
    database: false,
    s3: false,
    adminPassword: false,
  });

  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [notices, setNotices] = useState<DynamicNotice[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [seqNo, setSeqNo] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Result Publish");
  const [noticeDate, setNoticeDate] = useState(todayDdMmYyyy());
  const [referenceNo, setReferenceNo] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [submitBusy, setSubmitBusy] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function refreshAuthAndNotices() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth");
      const data = await res.json();
      setAuthenticated(Boolean(data.authenticated));
      if (data.envStatus) setEnvStatus(data.envStatus);
      if (data.authenticated) {
        const nRes = await fetch("/api/admin/notices");
        if (nRes.ok) {
          const nData = await nRes.json();
          setNotices(nData.notices || []);
        }
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshAuthAndNotices();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Login failed");
      } else {
        setPassword("");
        await refreshAuthAndNotices();
      }
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setNotices([]);
  }

  function startEdit(n: DynamicNotice) {
    setEditingId(n.id);
    setSeqNo(n.seq_no ? String(n.seq_no) : "");
    setTitle(n.title);
    setCategory(n.category);
    setNoticeDate(n.notice_date);
    setReferenceNo(n.reference_no || "");
    setFile(null);
    setSubmitMsg(null);
    const input = document.getElementById("pdf-file-input") as HTMLInputElement | null;
    if (input) input.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setSeqNo("");
    setTitle("");
    setCategory("Result Publish");
    setNoticeDate(todayDdMmYyyy());
    setReferenceNo("");
    setFile(null);
    setSubmitMsg(null);
    const input = document.getElementById("pdf-file-input") as HTMLInputElement | null;
    if (input) input.value = "";
  }

  async function handlePublish(e: React.FormEvent) {
    e.preventDefault();
    setSubmitMsg(null);
    if (!editingId && !file) {
      setSubmitMsg({ type: "err", text: "Please select a PDF file to upload." });
      return;
    }

    setSubmitBusy(true);
    try {
      const fd = new FormData();
      if (seqNo.trim()) fd.append("seqNo", seqNo.trim());
      fd.append("title", title);
      fd.append("category", category);
      fd.append("noticeDate", noticeDate);
      fd.append("referenceNo", referenceNo);
      if (file) fd.append("file", file);

      const url = editingId ? `/api/admin/notices/${editingId}` : "/api/admin/notices";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, { method, body: fd });
      const data = await res.json();
      if (!res.ok) {
        setSubmitMsg({ type: "err", text: data.error || "Failed to save notice." });
      } else {
        setSubmitMsg({
          type: "ok",
          text: editingId
            ? `Updated "${data.notice.title}".`
            : `Published "${data.notice.title}" to NeonDB & AWS S3.`,
        });
        setEditingId(null);
        setSeqNo("");
        setTitle("");
        setReferenceNo("");
        setFile(null);
        const input = document.getElementById("pdf-file-input") as HTMLInputElement | null;
        if (input) input.value = "";
        await refreshAuthAndNotices();
      }
    } catch {
      setSubmitMsg({ type: "err", text: "Network error while saving notice." });
    } finally {
      setSubmitBusy(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this published notice and its PDF from S3?")) return;
    const res = await fetch(`/api/admin/notices/${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotices((prev) => prev.filter((n) => n.id !== id));
    }
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f4f8f5", color: "#26364d" }}>
      <header
        style={{
          background: "#ffffff",
          borderBottom: "3px solid #126653",
          padding: "14px 0",
          boxShadow: "0 2px 12px rgba(18,102,83,.08)",
        }}
      >
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            <img
              src="/ccl-assets/ccl/assets/images/ccl-logo.png"
              alt="CCL Logo"
              style={{ height: 48, width: "auto" }}
            />
            <div>
              <h1 style={{ fontSize: "1.2rem", margin: 0, color: "#17356f", fontWeight: 700 }}>
                CCL Admin Portal — Result &amp; Notice Publishing
              </h1>
              <div style={{ fontSize: "0.85rem", color: "#126653", fontWeight: 600 }}>
                NeonDB + AWS S3 Document Management
              </div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <Link href="/" className="btn btn-outline-secondary btn-sm">
              Home
            </Link>
            <Link href="/page/infodesk/notices" className="btn btn-outline-success btn-sm">
              View Notices Page
            </Link>
            <Link href="/results" className="btn btn-outline-primary btn-sm">
              View Results Page
            </Link>
            {authenticated && (
              <button onClick={handleLogout} className="btn btn-danger btn-sm">
                Sign Out
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="container py-4">
        {/* Environment readiness status */}
        <div className="card mb-4 border-0 shadow-sm">
          <div className="card-body d-flex flex-wrap align-items-center justify-content-between gap-2 py-2 px-3">
            <span className="fw-semibold" style={{ fontSize: "0.9rem" }}>
              Integration Status:
            </span>
            <div className="d-flex flex-wrap gap-2">
              <span className={`badge ${envStatus.database ? "bg-success" : "bg-warning text-dark"}`}>
                NeonDB (DATABASE_URL): {envStatus.database ? "Configured" : "Not Set"}
              </span>
              <span className={`badge ${envStatus.s3 ? "bg-success" : "bg-warning text-dark"}`}>
                AWS S3 (AWS_S3_BUCKET): {envStatus.s3 ? "Configured" : "Not Set"}
              </span>
              <span className={`badge ${envStatus.adminPassword ? "bg-success" : "bg-warning text-dark"}`}>
                Admin Auth (ADMIN_PASSWORD): {envStatus.adminPassword ? "Configured" : "Not Set"}
              </span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">Loading admin portal...</div>
        ) : !authenticated ? (
          <div className="row justify-content-center">
            <div className="col-md-5">
              <div className="card border-0 shadow-sm">
                <div
                  className="card-header text-white fw-semibold"
                  style={{ background: "#126653" }}
                >
                  Admin Sign In
                </div>
                <div className="card-body p-4">
                  <form onSubmit={handleLogin}>
                    <div className="mb-3">
                      <label className="form-label fw-semibold">Admin Password</label>
                      <input
                        type="password"
                        className="form-control"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter ADMIN_PASSWORD"
                        required
                      />
                    </div>
                    {authError && (
                      <div className="alert alert-danger py-2 small">{authError}</div>
                    )}
                    <button
                      type="submit"
                      disabled={authBusy}
                      className="btn w-100 text-white fw-semibold"
                      style={{ background: "#126653" }}
                    >
                      {authBusy ? "Signing in..." : "Sign In"}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-5">
              <div className="card border-0 shadow-sm">
                <div
                  className="card-header text-white fw-semibold d-flex justify-content-between align-items-center"
                  style={{ background: editingId ? "#17356f" : "#126653" }}
                >
                  <span>{editingId ? "Edit Published Notice" : "Publish New Result / Notice (PDF)"}</span>
                  {editingId && (
                    <button type="button" onClick={cancelEdit} className="btn btn-sm btn-light">
                      Cancel
                    </button>
                  )}
                </div>
                <div className="card-body p-4">
                  <form onSubmit={handlePublish}>
                    <div className="row g-2 mb-3">
                      <div className="col-4">
                        <label className="form-label fw-semibold">Sequence No.</label>
                        <input
                          type="number"
                          min={1}
                          className="form-control"
                          value={seqNo}
                          onChange={(e) => setSeqNo(e.target.value)}
                          placeholder="e.g., 1"
                        />
                      </div>
                      <div className="col-8">
                        <label className="form-label fw-semibold">Category</label>
                        <select
                          className="form-select"
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="form-text mb-3" style={{ marginTop: "-10px" }}>
                      If Sequence No. matches a static notice Sl No (e.g. 1, 2, 3), this notice replaces that static notice.
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold">Subject / Title</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="e.g., Selected Candidates List for Mining Sirdar / Junior Overman 2026"
                        required
                      />
                    </div>

                    <div className="row g-2 mb-3">
                      <div className="col-6">
                        <label className="form-label fw-semibold">Notice Date</label>
                        <input
                          type="text"
                          className="form-control"
                          value={noticeDate}
                          onChange={(e) => setNoticeDate(e.target.value)}
                          placeholder="DD-MM-YYYY"
                          required
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label fw-semibold">Reference No. (Optional)</label>
                        <input
                          type="text"
                          className="form-control"
                          value={referenceNo}
                          onChange={(e) => setReferenceNo(e.target.value)}
                          placeholder="e.g., CCL/HQ/REC/2026/01"
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold">
                        Selected Candidates / Notice PDF
                      </label>
                      <input
                        id="pdf-file-input"
                        type="file"
                        accept="application/pdf,.pdf"
                        className="form-control"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        required={!editingId}
                      />
                      <div className="form-text">
                        {editingId
                          ? "Leave empty to keep the existing PDF, or choose a new PDF to replace it."
                          : "Uploaded directly to AWS S3 (max 20 MB). Clicking the notice opens this PDF."}
                      </div>
                    </div>

                    {submitMsg && (
                      <div
                        className={`alert py-2 small ${
                          submitMsg.type === "ok" ? "alert-success" : "alert-danger"
                        }`}
                      >
                        {submitMsg.text}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitBusy}
                      className="btn w-100 text-white fw-semibold"
                      style={{ background: editingId ? "#17356f" : "#126653" }}
                    >
                      {submitBusy
                        ? "Saving..."
                        : editingId
                        ? "Update Notice"
                        : "Publish Notice + PDF"}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="card border-0 shadow-sm">
                <div
                  className="card-header text-white fw-semibold d-flex justify-content-between align-items-center"
                  style={{ background: "#17356f" }}
                >
                  <span>Published Dynamic Notices ({notices.length})</span>
                </div>
                <div className="card-body p-0">
                  {notices.length === 0 ? (
                    <div className="p-4 text-muted text-center">
                      No dynamic notices published yet. Static notices on the Notices page remain intact.
                    </div>
                  ) : (
                    <div className="table-responsive">
                      <table className="table table-hover align-middle mb-0">
                        <thead className="table-light">
                          <tr>
                            <th>Seq</th>
                            <th>Date</th>
                            <th>Category</th>
                            <th>Subject</th>
                            <th className="text-end">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {notices.map((n) => (
                            <tr key={n.id}>
                              <td className="text-nowrap small fw-bold">
                                {n.seq_no ? `#${n.seq_no}` : "—"}
                              </td>
                              <td className="text-nowrap small">{n.notice_date}</td>
                              <td>
                                <span className="badge bg-success-subtle text-success border border-success-subtle">
                                  {n.category}
                                </span>
                              </td>
                              <td className="small">
                                <div className="fw-semibold">{n.title}</div>
                                {n.reference_no && (
                                  <div className="text-muted">Ref: {n.reference_no}</div>
                                )}
                              </td>
                              <td className="text-end text-nowrap">
                                <a
                                  href={`/api/notices/${n.id}/pdf`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="btn btn-sm btn-outline-success me-2"
                                >
                                  Open PDF
                                </a>
                                <button
                                  type="button"
                                  onClick={() => startEdit(n)}
                                  className="btn btn-sm btn-outline-primary me-2"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(n.id)}
                                  className="btn btn-sm btn-outline-danger"
                                >
                                  Delete
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
