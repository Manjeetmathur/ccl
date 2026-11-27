# Design Reference — Central Coalfields Limited (CCL)

Extracted directly from `ccl.css`, `home-slider.css`, `page-headers.css`, and `area-card-background.css`.

## Color Palette
- `--ccl-primary`: `#126653` (CCL Deep Teal / Green)
- `--ccl-primary-dark`: `#17356F` (CCL Deep Navy)
- `--ccl-primary-light`: `#2E8B8F`
- `--ccl-secondary`: `#3B8F91`
- `--ccl-secondary-light`: `#8CC8C8`
- `--ccl-gold`: `#F0C96A` (Accent Gold)
- `--ccl-light`: `#F5FAFE` (Section light background)
- `--ccl-text`: `#26364D`
- `--ccl-muted`: `#64748B`
- `--border`: `#D9E5EF`

## Layout & Typography
- Framework: Bootstrap 5.3.3 grid & utilities + Bootstrap Icons 1.11.3 + Font Awesome 4.7.0
- Top Government Header: `min-height: 38px`, `#FFFFFF` background, `2px solid #126653` bottom border
- Main Navbar: `ccl-navbar`, 9 top-level menu items with hover/click dropdowns & nested submenus, collapses at `xl` (1200px)
- Viewports: Desktop 1440x900, Laptop 1366x768, Tablet 768x1024, Mobile 390x844
