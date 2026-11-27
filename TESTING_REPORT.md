# Testing Report

## Summary
- **Build Verification:** `npx tsc --noEmit` and `npm run build` passed with exit code 0.
- **Visual & Responsive Verification (Playwright against `http://localhost:3099`):**
  - Desktop (`1440×900`): `scrollHeight: 4032`, `scrollWidth: 1440`, `overflow: false` (Reference: `scrollHeight: 4013`, `scrollWidth: 1440`).
  - Laptop (`1366×768`): `overflow: false`.
  - Tablet (`768×1024`): `overflow: false`.
  - Mobile (`390×844`): `overflow: false`.
- **Interactive Checks:**
  - Language toggle (`English | हिंदी`): Verified switching between English (`Central Coalfields Limited`) and Hindi (`सेन्ट्रल कोलफील्ड्स लिमिटेड`).
  - Hero slider, News/Notices pause-play tickers, dropdown menus, and internal client-side navigation verified.
- **Internal Routes Tested (14/14 passed with HTTP 200):**
  - `/page/about/history` (200, 6886 chars)
  - `/page/about/directors` (200, 979 chars)
  - `/page/performance/financial` (200, 1748 chars)
  - `/page/business/Marketing&Sales/notices` (200, 925 chars)
  - `/page/sustainability/sd-csr` (200, 2556 chars)
  - `/page/vigilance/overview` (200, 1219 chars)
  - `/page/infodesk/notices` (200, 1735 chars)
  - `/page/czone/employee` (200, 292 chars)
  - `/page/contact` (200, 7324 chars)
  - `/page/area.php` (200, 1168 chars)
  - `/page/pages/csr/education.php` (200, 1990 chars)
  - `/page/pages/strength/manpower.php` (200, 598 chars)
  - `/page/events.php` (200, 1497 chars)
  - `/page/news` (200, 1198 chars)

## Known Origin/Asset Limitations
- `ccl/assets/images/slider/old-dh.jpg` and `ccl/assets/sutbs/csr_video.mp4` returned HTTP 404 on the origin server (`centralcoalfields.in`).
- Some historical images on deep internal pages (e.g., `cmpny/images/1.jpg`, `cmpny/images/ncdc.jpg` on `/page/about/history`) were not included in the homepage asset batch and remain 404 locally.
