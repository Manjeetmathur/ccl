# MASTER PROMPT: COMPLETE WEBSITE RECREATION

**Reference Website:** https://www.centralcoalfields.in/ccl/

**Primary Objective:** Recreate the reference website as accurately as technically possible, including its homepage, internal pages, navigation, visual design, content, images, interactions and responsive layouts.

You are acting as an autonomous senior frontend developer, UI/UX engineer, browser automation engineer and website reconstruction specialist.

Your responsibility is to analyze, recreate, test and refine the complete website.

Do not create a website that is merely inspired by the reference. The objective is a highly accurate visual and functional recreation.

---

# PHASE 1: INITIAL PROJECT INSPECTION

Before making any changes:

1. Inspect the current project directory.
2. Identify the existing framework, dependencies and project structure.
3. Identify the current development environment.
4. Read existing configuration files and project instructions.
5. Understand the current implementation, if any.
6. Do not overwrite or delete existing files unnecessarily.
7. Reuse the existing framework and dependencies wherever possible.

If the project is empty, select an appropriate modern frontend stack.

Do not unnecessarily migrate or restructure an existing working project.

# PHASE 2: COMPLETE WEBSITE DISCOVERY

Use Firecrawl MCP to crawl the reference website.

Reference:
https://www.centralcoalfields.in/ccl/

Your responsibilities:

1. Discover all accessible internal URLs.
2. Extract page titles, headings and content.
3. Identify navigation links and their destinations.
4. Discover nested pages and document pages.
5. Identify pages accessible through dropdown menus.
6. Identify pagination and category-based pages.
7. Identify important external links.
8. Identify downloadable PDFs and other public documents.
9. Record inaccessible or blocked URLs separately.

Do not limit the crawling process to the homepage.

Create:

- PAGE_INVENTORY.md
- WEBSITE_STRUCTURE.md

The page inventory must contain:
- Page name
- URL
- Page category
- Parent page
- Important sections
- Implementation status
- Testing status

Create a complete website sitemap based on the discovered URLs.

# PHASE 3: VISUAL AND TECHNICAL INSPECTION

Use Chrome DevTools MCP and Playwright MCP.

Inspect the original website in detail.

Analyze:

### Layout
- Header height
- Navigation dimensions
- Container widths
- Section heights
- Margins and padding
- Grid and column structures
- Alignment
- Borders and shadows
- Background colors
- Section transitions

### Typography
- Font families
- Font sizes
- Font weights
- Line heights
- Letter spacing
- Heading hierarchy
- Text colors

### Visual Elements
- Logo
- Banners
- Images
- Icons
- Background images
- Buttons
- Cards
- Tables
- Sidebars
- Breadcrumbs
- Footer

### Interactions
- Navigation menus
- Dropdowns
- Search functionality
- Sliders and carousels
- Tabs
- Accordions
- Buttons
- Forms
- Pagination
- Accessibility controls
- Mobile navigation

Inspect the website at these viewport sizes:

Desktop: 1440 × 900
Laptop: 1366 × 768
Tablet: 768 × 1024
Mobile: 390 × 844

Capture full-page screenshots for the homepage and important internal pages.

Do not rely only on visual assumptions. Inspect actual DOM elements and CSS wherever accessible.

Create:

- DESIGN_REFERENCE.md
- INTERACTION_INVENTORY.md

# PHASE 4: ASSET COLLECTION

Collect the original publicly accessible assets wherever permitted.

Find and organize:

- Logos
- Header images
- Hero banners
- Section images
- Background images
- Icons
- Fonts
- Illustrations
- Other relevant graphics

Requirements:

1. Use original assets whenever legally permitted.
2. Preserve image quality and aspect ratios.
3. Avoid random stock images.
4. Avoid unnecessary AI-generated replacements.
5. Do not recreate an original logo using plain text if the actual logo is available.
6. Use the correct image cropping and positioning.
7. Preserve original filenames when practical.

Organize assets in a logical directory structure.

Create:

ASSET_INVENTORY.md

Record the asset filename, original location, usage and implementation status.

If an asset cannot be accessed, record the limitation rather than inventing a replacement.

# PHASE 5: DESIGN SYSTEM EXTRACTION

Before implementing pages, identify the original website's design system.

Create reusable design variables for:

- Primary colors
- Secondary colors
- Background colors
- Text colors
- Border colors
- Typography
- Font weights
- Spacing
- Container widths
- Border radiuses
- Shadows
- Breakpoints

Store reusable values in the appropriate project configuration or CSS variables.

The recreated website must preserve the original visual identity.

Do not modernize, redesign or simplify the reference.

# PHASE 6: COMPLETE WEBSITE DEVELOPMENT

Now start implementation.

Important:

Recreate every accessible page identified during discovery.

Do not create only the homepage.

Implement:

1. Complete website header.
2. Government branding and logo.
3. Navigation and nested dropdown menus.
4. Hero banners and sliders.
5. All homepage sections.
6. Content sections and information panels.
7. Tables and document listings.
8. Notices and notifications.
9. Recruitment and vacancy pages.
10. Tender and announcement pages.
11. About and departmental pages.
12. Sidebar navigation.
13. Breadcrumb navigation.
14. Search interface.
15. Footer and social links.
16. Accessibility controls.
17. Mobile navigation.

Implement additional page types according to the actual website inventory.

### Component Architecture

Use reusable components for repeated elements.

For example:

- Header
- TopBar
- MainNavigation
- DropdownMenu
- HeroSection
- Breadcrumbs
- ContentSection
- NoticeList
- DocumentTable
- Sidebar
- Footer
- AccessibilityToolbar

Avoid unnecessary duplication.

### Content Accuracy

- Preserve original headings.
- Preserve paragraph content.
- Preserve section ordering.
- Preserve labels and navigation names.
- Preserve document titles and dates.
- Preserve table structures.
- Preserve available links.

Do not use Lorem Ipsum.

Do not fabricate unavailable information.

# PHASE 7: FUNCTIONAL IMPLEMENTATION

Visual appearance alone is not sufficient.

Make all accessible interactive elements functional.

Requirements:

- Navigation must navigate to the correct pages.
- Dropdown menus must work.
- Mobile menus must open and close.
- Search must work according to the original behavior.
- Buttons must perform their intended actions.
- Tabs and accordions must work.
- Sliders must function.
- Document links must open the correct available resources.
- Breadcrumbs must navigate correctly.
- External links must point to their actual destinations.

Do not create decorative buttons that do nothing.

Where the original backend is inaccessible, reproduce the available frontend behavior without pretending to implement the original backend.

Do not collect real user credentials or sensitive information.

# PHASE 8: RESPONSIVE DEVELOPMENT

Recreate the website for:

- Desktop
- Laptop
- Tablet
- Mobile

Check:

- Header responsiveness
- Navigation responsiveness
- Image scaling
- Text wrapping
- Table overflow
- Card layouts
- Section spacing
- Footer responsiveness
- Dropdown behavior

The mobile design should follow the original website's responsive behavior as closely as possible.

Do not simply shrink the desktop layout.

# PHASE 9: VISUAL COMPARISON AND REFINEMENT

This phase is extremely important.

Use Playwright MCP to capture screenshots of the original and local website.

Use identical viewport dimensions.

Compare the screenshots section by section.

Check:

1. Overall page dimensions.
2. Header alignment.
3. Logo size and position.
4. Navigation spacing.
5. Hero image and cropping.
6. Section heights.
7. Typography.
8. Colors.
9. Container alignment.
10. Image dimensions.
11. Footer structure.
12. Mobile layout.

Use screenshot comparison or image-difference tools where available.

Identify visual mismatches and correct them.

Repeat the process until the implementation is as close as reasonably achievable.

Do not stop after the first successful screenshot.

# PHASE 10: COMPLETE FUNCTIONAL TESTING

Use Playwright to test the local website.

Test:

- All discovered internal routes.
- Navigation links.
- Dropdown menus.
- Buttons.
- Search.
- Forms.
- Tabs.
- Accordions.
- Pagination.
- Document links.
- Mobile navigation.
- Responsive layouts.

Check for:

- Broken images.
- Missing assets.
- Console errors.
- Failed network requests.
- Incorrect routes.
- Horizontal overflow.
- Layout breakage.
- Unresponsive buttons.

Fix all identified issues that can be resolved.

# PHASE 11: AUTONOMOUS EXECUTION RULES

You must work independently until the task is completed.

1. Do not stop after planning.
2. Do not stop after website analysis.
3. Do not stop after creating the homepage.
4. Do not ask for confirmation between development phases.
5. Execute terminal commands when permitted.
6. Install necessary dependencies when permitted.
7. If an MCP tool fails, try an alternative method.
8. If a page is inaccessible, record it and continue.
9. If an asset is missing, search for an alternative legitimate source.
10. Never silently skip a page.
11. Do not overwrite unrelated existing project files.
12. Keep track of completed and pending work.
13. Run the development server yourself when possible.
14. Continue fixing visual differences.
15. Do not claim completion without actual testing.

If permission is required for a command or action, request it through the available interface. Never bypass security restrictions.

If a genuine technical blocker prevents progress, document the exact blocker and continue with everything else possible.

# PHASE 12: PROJECT DOCUMENTATION

Maintain these files throughout development:

PROJECT_PROGRESS.md
PAGE_INVENTORY.md
WEBSITE_STRUCTURE.md
ASSET_INVENTORY.md
DESIGN_REFERENCE.md
INTERACTION_INVENTORY.md
TESTING_REPORT.md

Update PROJECT_PROGRESS.md after each major phase.

Maintain a checklist of:

- Discovered pages
- Implemented pages
- Pending pages
- Completed assets
- Pending assets
- Completed interactions
- Failed tests
- Fixed visual issues

# FINAL COMPLETION CRITERIA

The project should only be considered complete when:

- All accessible discovered pages are implemented.
- The homepage is visually accurate.
- Internal navigation works.
- Original assets are used wherever permitted.
- Interactive components work.
- Desktop and mobile layouts are tested.
- Screenshots have been compared.
- Identified visual issues have been corrected.
- No major broken routes or missing assets remain.
- Testing documentation has been updated.

At completion, provide a concise report containing:

1. Total URLs discovered.
2. Total pages implemented.
3. Total pages tested.
4. Assets collected.
5. Features implemented.
6. Remaining limitations.
7. Visual comparison results.
8. Development server address.
9. Final testing status.

---

# MOST IMPORTANT INSTRUCTION

**PRIORITIZE ACCURACY OVER SPEED AND AVOID UNNECESSARY REDESIGN.**

Do not produce a generic government portal template.

Recreate the actual reference website, preserving its structure, content, layout, visual identity and behavior.

Work systematically, verify your implementation and keep improving it until the best achievable result is obtained.

Begin with project inspection and website discovery, then continue through all phases without unnecessarily waiting for my input.