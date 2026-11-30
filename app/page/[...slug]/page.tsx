import { notFound } from "next/navigation";
import homeData from "@/data/home.json";
import pagesData from "@/data/pages.json";
import noticesPagesData from "@/data/notices_pages.json";
import CclInteractiveShell from "@/components/CclInteractiveShell";

interface NoticesPageSlice {
  tbody: string;
  pagination: string;
  summary: string;
}

const noticesPagesMap = noticesPagesData as Record<string, NoticesPageSlice>;

interface PageEntry {
  slug: string;
  originalUrl: string;
  status: number | string;
  title?: string;
  h1?: string;
  mainClass?: string;
  inlineStyles?: string;
  extraStylesheets?: string[];
  html: string;
}

const pagesMap = pagesData as Record<string, PageEntry>;

function resolveEntry(slug: string[], sp: Record<string, string | string[] | undefined>) {
  const baseSlug = slug.map((s) => decodeURIComponent(s)).join("/");
  const qs = Object.entries(sp)
    .filter(([k, v]) => k !== "lang" && v !== undefined)
    .map(([k, v]) => `${k}=${Array.isArray(v) ? v[0] : v}`)
    .join("&");
  const fullKey = qs ? `${baseSlug}?${qs}` : baseSlug;
  let entry = pagesMap[fullKey] || pagesMap[baseSlug];
  if (!entry && baseSlug === "area.php") {
    const firstAreaKey = Object.keys(pagesMap).find((k) => k.startsWith("area.php?"));
    if (firstAreaKey) entry = pagesMap[firstAreaKey];
  }
  return { baseSlug, entry };
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const { baseSlug, entry } = resolveEntry(slug, sp);

  return {
    title: entry?.title || `${entry?.h1 || baseSlug} | Central Coalfields Limited`,
  };
}

export default async function InternalPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const { baseSlug, entry } = resolveEntry(slug, sp);
  if (!entry) {
    notFound();
  }

  let pageHtml = entry.html;
  const pagenoRaw = Array.isArray(sp.pageno) ? sp.pageno[0] : sp.pageno;
  if (baseSlug === "infodesk/notices" && pagenoRaw && pagenoRaw !== "1") {
    const slice = noticesPagesMap[pagenoRaw];
    if (slice) {
      pageHtml = pageHtml
        .replace(/<tbody>[\s\S]*?<\/tbody>/i, `<tbody>${slice.tbody}</tbody>`)
        .replace(/<ul class="cn-pagination">[\s\S]*?<\/ul>/i, slice.pagination);
      const pno = Number(pagenoRaw);
      if (Number.isFinite(pno) && pno > 1) {
        const start = (pno - 1) * 10 + 1;
        const end = Math.min(pno * 10, 2319);
        pageHtml = pageHtml.replace(
          /Showing\s*<strong>\s*1\s*<\/strong>\s*to\s*<strong>\s*10\s*<\/strong>/i,
          `Showing <strong>${start}</strong> to <strong>${end}</strong>`
        );
      }
    }
  }

  const { en, hi } = homeData as {
    en: { headerHtml: string; mainHtml: string; footerHtml: string };
    hi: { headerHtml: string; mainHtml: string; footerHtml: string };
  };

  const mainClass = entry.mainClass ? entry.mainClass : "ccl-internal-main";
  const styleTag = entry.inlineStyles
    ? `<style data-ccl-page-style="true">${entry.inlineStyles}</style>`
    : "";
  const linkTags = (entry.extraStylesheets || [])
    .map((href) => `<link rel="stylesheet" href="${href}" />`)
    .join("");
  const mainContent = `${linkTags}${styleTag}<main id="main-content" class="${mainClass}">${pageHtml}</main>`;

  return (
    <CclInteractiveShell
      headerEn={en.headerHtml}
      headerHi={hi.headerHtml}
      mainEn={mainContent}
      footerEn={en.footerHtml}
      footerHi={hi.footerHtml}
      initialLang="en"
    />
  );
}
