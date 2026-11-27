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

    // 4. Intercept internal navigation & language switchers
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

      if (href.startsWith("/page/") || href === "/") {
        e.preventDefault();
        router.push(href);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    root.addEventListener("click", onClick);

    return () => {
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
