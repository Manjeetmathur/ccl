import homeData from "@/data/home.json";
import pagesData from "@/data/pages.json";
import CclInteractiveShell from "@/components/CclInteractiveShell";
import { listNotices } from "@/lib/db";

export const dynamic = "force-dynamic";

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default async function ResultsPage() {
  const { en, hi } = homeData as {
    en: { headerHtml: string; mainHtml: string; footerHtml: string };
    hi: { headerHtml: string; mainHtml: string; footerHtml: string };
  };

  const pagesMap = pagesData as Record<
    string,
    { inlineStyles?: string; extraStylesheets?: string[] }
  >;
  const noticesStyles = pagesMap["infodesk/notices"]?.inlineStyles || "";
  const results = await listNotices("Result Publish").catch(() => []);

  const rowsHtml =
    results.length > 0
      ? results
          .map(
            (n, idx) => `
          <tr>
            <td class="cn-sl-cell"><span class="cn-sl-number">${idx + 1}</span></td>
            <td class="cn-date-cell">
              <span class="cn-date-icon"><i class="fa fa-calendar-o"></i></span>
              <span class="cn-date-text">${escapeHtml(n.notice_date)}</span>
            </td>
            <td class="cn-subject-cell">
              <div class="cn-subject-content">
                <span class="cn-document-icon"><i class="fa fa-file-text-o"></i></span>
                <span class="cn-subject-text">${escapeHtml(n.title)}</span>
              </div>
            </td>
            <td class="cn-file-cell">
              <a href="/api/notices/${n.id}/pdf" target="_blank" rel="noopener noreferrer" class="cn-view-button">
                <i class="fa fa-file-pdf-o"></i> View Document
              </a>
            </td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="4" class="text-center py-4 text-muted">No result notices published yet. Administrators can publish candidate selection PDFs from <a href="/admin">/admin</a>.</td></tr>`;

  const mainHtml = `
    <style data-ccl-page-style="true">${noticesStyles}</style>
    <main id="main-content" class="cn-page">
      <div class="container cn-container">
        <nav class="cn-breadcrumb" aria-label="Breadcrumb">
          <a href="/"><i class="fa fa-home"></i> Home</a>
          <span>/</span>
          <a href="/page/infodesk/notices">Notices</a>
          <span>/</span>
          <span>Result Publish</span>
        </nav>

        <header class="cn-hero">
          <div class="cn-hero-content">
            <div class="cn-hero-icon"><i class="fa fa-trophy"></i></div>
            <div>
              <div class="cn-hero-label">CENTRAL COALFIELDS LIMITED</div>
              <h1>Result Publish — Selected Candidates List</h1>
              <div class="cn-hero-badges">
                <span><i class="fa fa-check-circle"></i> Official Results</span>
                <span><i class="fa fa-file-pdf-o"></i> Direct PDF Download</span>
              </div>
            </div>
          </div>
        </header>

        <div class="cn-table-card mt-4">
          <div class="cn-table-header">
            <div class="cn-table-title">
              <span class="cn-table-icon"><i class="fa fa-list-alt"></i></span>
              <div>
                <h3>Published Results (${results.length})</h3>
                <p>Click View Document to open the selected candidate list PDF</p>
              </div>
            </div>
            <div class="cn-record-indicator">
              <span class="cn-status-dot"></span> Live Records
            </div>
          </div>
          <div class="table-responsive cn-table-responsive">
            <table class="cn-table">
              <thead>
                <tr>
                  <th class="cn-sl-column">Sl No</th>
                  <th class="cn-date-column">Publish Date</th>
                  <th>Subject</th>
                  <th class="cn-file-column">File</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHtml}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  `;

  return (
    <CclInteractiveShell
      headerEn={en.headerHtml}
      headerHi={hi.headerHtml}
      mainEn={mainHtml}
      footerEn={en.footerHtml}
      footerHi={hi.footerHtml}
      initialLang="en"
    />
  );
}
