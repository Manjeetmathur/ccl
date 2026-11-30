"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface CclShellProps {
  headerEn: string;
  headerHi?: string;
  footerEn: string;
  footerHi?: string;
  mainEn: string;
  mainHi?: string;
  initialLang?: "en" | "hi";
}

export default function CclInteractiveShell({
  headerEn,
  headerHi,
  footerEn,
  footerHi,
  mainEn,
  mainHi,
  initialLang = "en",
}: CclShellProps) {
  const [lang, setLang] = useState<"en" | "hi">(initialLang);
  const rootRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const headerHtml = lang === "hi" && headerHi ? headerHi : headerEn;
  const mainHtml = lang === "hi" && mainHi ? mainHi : mainEn;
  const footerHtml = lang === "hi" && footerHi ? footerHi : footerEn;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // 1. Hydrate any lazy-loaded data-src images (especially inside slider)
    const lazyImgs = root.querySelectorAll<HTMLImageElement>("img[data-src]");
    lazyImgs.forEach((img) => {
      const ds = img.getAttribute("data-src");
      if (ds && (!img.getAttribute("src") || img.getAttribute("src")?.startsWith("data:"))) {
        img.setAttribute("src", ds);
      }
    });

    // 2. Hero slider (.psu-slider) logic
    const slider = root.querySelector<HTMLElement>(".psu-slider");
    let sliderTimer: ReturnType<typeof setInterval> | null = null;
    if (slider) {
      const slides = Array.from(slider.querySelectorAll<HTMLElement>(".psu-slide, .carousel-item, [data-slide]"));
      const dots = Array.from(slider.querySelectorAll<HTMLElement>(".psu-dot, [data-slide-to]"));
      const prevBtn = slider.querySelector<HTMLElement>(".psu-prev, .psu-arrow-prev, [data-psu-prev]");
      const nextBtn = slider.querySelector<HTMLElement>(".psu-next, .psu-arrow-next, [data-psu-next]");

      if (slides.length > 0) {
        let current = slides.findIndex((s) => s.classList.contains("is-active") || s.classList.contains("active"));
        if (current < 0) current = 0;

        const showSlide = (idx: number) => {
          current = (idx + slides.length) % slides.length;
          slides.forEach((s, i) => {
            s.classList.toggle("is-active", i === current);
            s.classList.toggle("active", i === current);
            s.setAttribute("aria-hidden", i === current ? "false" : "true");
          });
          dots.forEach((d, i) => {
            d.classList.toggle("is-active", i === current);
            d.classList.toggle("active", i === current);
            d.setAttribute("aria-selected", i === current ? "true" : "false");
          });
        };

        showSlide(current);

        const onPrev = (e: Event) => {
          e.preventDefault();
          showSlide(current - 1);
        };
        const onNext = (e: Event) => {
          e.preventDefault();
          showSlide(current + 1);
        };

        prevBtn?.addEventListener("click", onPrev);
        nextBtn?.addEventListener("click", onNext);
        dots.forEach((d, i) => {
          d.addEventListener("click", (e) => {
            e.preventDefault();
            showSlide(i);
          });
        });

        sliderTimer = setInterval(() => showSlide(current + 1), 6000);
      }
    }

    // 3. News & Notices ticker pause/play buttons
    const tickerButtons = root.querySelectorAll<HTMLButtonElement>(
      ".info-box-header button, .ticker-pause-btn, [data-ticker-toggle]"
    );
    tickerButtons.forEach((btn) => {
      btn.onclick = (e) => {
        e.preventDefault();
        const box = btn.closest(".info-box, .card, section");
        const list = box?.querySelector<HTMLElement>(
          ".news-ticker-list, .notices-ticker-list, .ticker-list, ul"
        );
        if (list) {
          const paused = list.classList.toggle("ccl-ticker-paused");
          const icon = btn.querySelector("i");
          if (icon) {
            icon.className = paused ? "bi bi-play-fill" : "bi bi-pause-fill";
          }
          btn.setAttribute("aria-pressed", paused ? "true" : "false");
        }
      };
    });

    // 4. Dynamic Notices & Result Publish integration (keeps all static notices intact)
    let cancelled = false;
    const isNoticesPage = Boolean(root.querySelector(".cn-page .cn-table tbody"));
    const noticesHeaderLink = root.querySelector<HTMLElement>(
      '.information-section a[href="/page/infodesk/notices"]'
    );
    const homeNoticesTrack =
      noticesHeaderLink
        ?.closest(".info-card, .info-box, .card, div[class*='col']")
        ?.querySelector<HTMLElement>(".info-ticker-track") || null;

    if (isNoticesPage) {
      const filterGrid = root.querySelector<HTMLElement>(".cn-categories, .cn-filter-grid");
      if (filterGrid && !filterGrid.querySelector("[data-result-publish-card]")) {
        const card = document.createElement("a");
        card.href = "/results";
        card.className = filterGrid.children[0]?.className || "cn-category-card";
        card.setAttribute("data-result-publish-card", "true");
        card.innerHTML = `<span class="cn-cat-icon"><i class="fa fa-trophy"></i></span><span>Result Publish</span>`;
        filterGrid.prepend(card);
      }
    }

    if (isNoticesPage || homeNoticesTrack) {
      fetch("/api/notices")
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (cancelled || !data || !Array.isArray(data.notices) || data.notices.length === 0) return;
          const dynamicNotices = data.notices as Array<{
            id: number;
            seq_no?: number | null;
            title: string;
            category: string;
            notice_date: string;
            reference_no?: string;
          }>;

          if (isNoticesPage) {
            const urlPageno = new URLSearchParams(window.location.search).get("pageno");
            const isFirstPage = !urlPageno || urlPageno === "1";
            const tbody = root.querySelector<HTMLElement>(".cn-page .cn-table tbody");
            if (tbody && !tbody.dataset.dynamicInjected) {
              tbody.dataset.dynamicInjected = "1";
              const esc = (s: string) =>
                s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

              const buildRowHtml = (n: (typeof dynamicNotices)[number], slLabel: number) => `
                <tr data-dynamic-notice="true" data-notice-category="${esc(n.category)}">
                  <td class="cn-sl-cell"><span class="cn-sl-number">${slLabel}</span></td>
                  <td class="cn-date-cell">
                    <span class="cn-date-icon"><i class="fa fa-calendar-o"></i></span>
                    <span class="cn-date-text">${esc(n.notice_date)}</span>
                  </td>
                  <td class="cn-subject-cell">
                    <div class="cn-subject-content">
                      <span class="cn-document-icon"><i class="fa fa-file-text-o"></i></span>
                      <span class="cn-subject-text">${esc(n.title)}</span>
                    </div>
                  </td>
                  <td class="cn-file-cell">
                    <a href="/api/notices/${n.id}/pdf" target="_blank" rel="noopener noreferrer" class="cn-view-button">
                      <i class="fa fa-file-pdf-o"></i> View Document
                    </a>
                  </td>
                </tr>`;

              // 1. Replace static rows whose Sl No matches an admin notice's seq_no
              const numberedNotices = dynamicNotices.filter((n) => typeof n.seq_no === "number" && n.seq_no > 0);
              const unnumberedNotices = dynamicNotices.filter((n) => !n.seq_no || n.seq_no <= 0);

              for (const n of numberedNotices) {
                const targetSl = String(n.seq_no);
                const staticRows = Array.from(tbody.querySelectorAll<HTMLTableRowElement>("tr:not([data-dynamic-notice])"));
                const matchRow = staticRows.find(
                  (tr) => (tr.querySelector(".cn-sl-number")?.textContent || "").trim() === targetSl
                );
                if (matchRow) {
                  matchRow.insertAdjacentHTML("beforebegin", buildRowHtml(n, n.seq_no!));
                  matchRow.remove();
                }
              }

              // 2. Prepend unnumbered admin notices on page 1 only
              if (isFirstPage && unnumberedNotices.length > 0) {
                const prependedHtml = unnumberedNotices
                  .map((n, idx) => buildRowHtml(n, idx + 1))
                  .join("");
                tbody.insertAdjacentHTML("afterbegin", prependedHtml);

                // Re-number sequentially only when unnumbered rows were prepended
                tbody.querySelectorAll<HTMLElement>(".cn-sl-number").forEach((el, i) => {
                  el.textContent = String(i + 1);
                });

                const statNum = root.querySelector<HTMLElement>(".cn-stat-number, .cn-total-count");
                if (statNum) {
                  const baseCount = parseInt(statNum.textContent?.replace(/\D/g, "") || "0", 10);
                  if (baseCount > 0) statNum.textContent = String(baseCount + unnumberedNotices.length);
                }
              }
            }
          }

          if (homeNoticesTrack && !homeNoticesTrack.dataset.dynamicInjected) {
            homeNoticesTrack.dataset.dynamicInjected = "1";
            const esc = (s: string) =>
              s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
            const itemsHtml = dynamicNotices
              .slice(0, 6)
              .map(
                (n) => `
                <div class="info-item" data-dynamic-notice="true">
                  <span class="notice-badge">NEW</span>
                  <a href="/api/notices/${n.id}/pdf" target="_blank" rel="noopener noreferrer">
                    ${esc(n.title)}
                  </a>
                </div>`
              )
              .join("");
            homeNoticesTrack.insertAdjacentHTML("afterbegin", itemsHtml);
          }
        })
        .catch(() => {});
    }

    // 5. Intercept internal navigation & language switchers
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest("a");
      if (!anchor) return;

      const langSwitch = anchor.getAttribute("data-lang-switch");
      if (langSwitch === "en" || langSwitch === "hi") {
        e.preventDefault();
        setLang(langSwitch);
        return;
      }

      // Handle dropdown submenu toggles on mobile/click
      if (anchor.classList.contains("dropdown-toggle") && anchor.getAttribute("href") === "#") {
        e.preventDefault();
        const parent = anchor.closest(".dropdown, .dropdown-submenu");
        const menu = parent?.querySelector(":scope > .dropdown-menu");
        if (menu) {
          menu.classList.toggle("show");
        }
        return;
      }

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("http") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      if (href.startsWith("/page/") || href === "/" || href === "/results" || href === "/admin") {
        e.preventDefault();
        router.push(href);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    root.addEventListener("click", onClick);

    return () => {
      cancelled = true;
      if (sliderTimer) clearInterval(sliderTimer);
      root.removeEventListener("click", onClick);
    };
  }, [lang, mainHtml, router]);

  return (
    <div ref={rootRef} className="ccl-app-shell">
      <div dangerouslySetInnerHTML={{ __html: headerHtml }} />
      <div dangerouslySetInnerHTML={{ __html: mainHtml }} />
      <div dangerouslySetInnerHTML={{ __html: footerHtml }} />
    </div>
  );
}
