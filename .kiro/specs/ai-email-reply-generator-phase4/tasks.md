# Implementation Plan: AI Email Reply Generator — Phase 4: Navigation & Branding

## Overview

Rename the existing generator page to `app.html`, extend `style.css` with shared design tokens and new component styles, then create the new `index.html` landing page and `contact.html` contact page — each with a universal navbar, footer, and inline navbar toggle script.

## Tasks

- [x] 1. Rename `frontend/index.html` to `frontend/app.html` and add navbar + footer
  - [x] 1.1 Rename `frontend/index.html` to `frontend/app.html`
    - Copy the existing `index.html` content into a new file `frontend/app.html`
    - Delete the original `frontend/index.html`
    - Update `<title>` to "AI Email Reply Generator — App"
    - _Requirements: 1.1, 1.4_

  - [x] 1.2 Add universal navbar to `app.html`
    - Insert `<nav class="navbar">` with brand link (`EmailAI` → `index.html`), hamburger button (`aria-expanded="false"`), and `<ul class="navbar__links">` containing links to `index.html` (Home), `app.html` (Generator, `.active`), `contact.html` (Contact Developer)
    - Place navbar immediately after `<body>`, before `<main class="container">`
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [x] 1.3 Add footer and inline navbar script to `app.html`
    - Insert `<footer class="site-footer">` with branding text after `</main>`
    - Add inline `<script>` block at bottom of `<body>` implementing `initNavbar()` per the design pseudocode (graceful no-op if toggle not found)
    - _Requirements: 7.1, 7.2, 7.3, 3.1, 3.4, 3.5, 10.4_

- [ ] 2. Extend `frontend/style.css` with shared design tokens and new component styles
  - [x] 2.1 Add CSS custom properties (`:root` variables) at the top of the new section
    - Declare `--color-primary: #2563eb`, `--color-primary-dark: #1d4ed8`, `--color-bg: #f0f2f5`, `--color-surface: #ffffff`, `--color-border: #d1d5db`, `--color-text: #111827`, `--color-text-muted: #6b7280`, `--color-linkedin: #0077B5`, `--color-github: #24292e`
    - Append after all existing styles — do not modify any existing rules
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

  - [x] 2.2 Add navbar styles
    - `.navbar`: sticky top bar, flex layout, space-between, white background, border-bottom, z-index
    - `.navbar__brand`: bold link, primary color
    - `.navbar__links`: flex list, no bullets, gap between items
    - `.nav-link`: text decoration none, muted color; `.nav-link.active`: primary color, font-weight 600
    - `.navbar__toggle`: hidden by default (desktop), hamburger bar spans
    - _Requirements: 2.5, 2.6_

  - [x] 2.3 Add hero section styles
    - `.hero`: centered flex column, generous vertical padding, background gradient or solid
    - `.hero__headline`: large font size, bold
    - `.hero__sub`: muted color, medium font size
    - _Requirements: 4.1, 4.2_

  - [x] 2.4 Add features section and feature card styles
    - `.features`: flex row, wrap, gap, centered
    - `.feature-card`: white surface, border-radius, padding, box-shadow, flex column, centered text
    - `.feature-card__icon`: large emoji/icon size
    - `.feature-card__title`: font-weight 600
    - `.feature-card__desc`: muted color, small font size
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [x] 2.5 Add shared button variants
    - `.btn`: base padding, border-radius, font-weight, cursor, inline-flex, transition
    - `.btn--primary`: `background: var(--color-primary)`, white text, hover darkens
    - `.btn--lg`: larger padding and font size (for hero CTA)
    - `.btn--outline`: transparent background, border `var(--color-primary)`, primary text color
    - `.btn--linkedin`: `background: var(--color-linkedin)`, white text
    - `.btn--github`: `background: var(--color-github)`, white text
    - _Requirements: 4.3, 6.3, 6.4, 6.5_

  - [x] 2.6 Add profile card styles
    - `.contact-page`: centered flex, min-height
    - `.profile-card`: white surface, border-radius, padding, box-shadow, flex column, centered, gap
    - `.profile-card__name`: font-weight 700, larger size
    - `.profile-card__bio`: muted color
    - _Requirements: 6.1, 6.2_

  - [x] 2.7 Add footer styles
    - `.site-footer`: centered text, padding, border-top, muted color, small font size
    - _Requirements: 7.3_

  - [x] 2.8 Add responsive overrides for new components (≤ 768px and ≤ 480px)
    - At ≤ 768px: hide `.navbar__links`, show `.navbar__toggle`; `.navbar.nav-open .navbar__links` displays as flex column
    - At ≤ 768px: `.features` stacks to single column
    - At ≤ 480px: hero font size reduction, full-width CTA button
    - _Requirements: 2.5, 2.6, 3.2, 3.3_

- [x] 3. Create `frontend/index.html` landing page
  - [x] 3.1 Create `frontend/index.html` with navbar (Home link `.active`)
    - Full HTML5 boilerplate, `<link rel="stylesheet" href="style.css">`
    - Insert navbar with `Home` nav-link marked `.active`
    - _Requirements: 1.2, 2.1, 2.4_

  - [x] 3.2 Add hero section to `index.html`
    - `<section class="hero">` with `<h1 class="hero__headline">`, `<p class="hero__sub">`, and `<a href="app.html" class="btn btn--primary btn--lg">Get Started</a>`
    - _Requirements: 1.5, 4.1, 4.2, 4.3, 4.4_

  - [x] 3.3 Add features section to `index.html`
    - `<section class="features">` with exactly three `.feature-card` elements (Instant Replies ⚡, Tone Control 🎯, Privacy First 🔒), each with `.feature-card__icon`, `.feature-card__title`, `.feature-card__desc`
    - _Requirements: 1.5, 5.1, 5.2, 5.3, 5.4_

  - [x] 3.4 Add footer and inline navbar script to `index.html`
    - `<footer class="site-footer">` with branding text
    - Inline `<script>` block at bottom of `<body>` (same `initNavbar()` pattern as `app.html`)
    - _Requirements: 7.1, 3.1, 3.4, 3.5, 10.1, 10.2, 10.4_

- [x] 4. Create `frontend/contact.html` contact developer page
  - [x] 4.1 Create `frontend/contact.html` with navbar (Contact Developer link `.active`)
    - Full HTML5 boilerplate, `<link rel="stylesheet" href="style.css">`
    - Insert navbar with `Contact Developer` nav-link marked `.active`
    - _Requirements: 1.3, 2.1, 2.4_

  - [x] 4.2 Add profile card to `contact.html`
    - `<main class="contact-page">` containing `<section class="profile-card">`
    - Include `.profile-card__name`, `.profile-card__bio`, email `mailto:` link (`.btn.btn--outline`), LinkedIn link (`target="_blank" rel="noopener"`, `.btn.btn--linkedin`), GitHub link (`target="_blank" rel="noopener"`, `.btn.btn--github`)
    - _Requirements: 1.6, 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 9.1_

  - [x] 4.3 Add footer and inline navbar script to `contact.html`
    - `<footer class="site-footer">` with branding text
    - Inline `<script>` block at bottom of `<body>` (same `initNavbar()` pattern)
    - _Requirements: 7.1, 3.1, 3.4, 3.5, 10.3, 10.4_

- [x] 5. Checkpoint — Ensure all pages render correctly and no regressions
  - Ensure all tests pass, ask the user if questions arise.
  - Verify `app.html` loads the generator tool without regression (existing Vitest tests still pass)
  - Verify navbar, hero, features, profile card, and footer are visible on each page

- [x] 6. Write DOM structure and property-based tests
  - [x] 6.1 Write DOM structure tests for all three pages
    - In `frontend/tests/phase4.test.js`, use jsdom/Vitest to load `index.html`, `app.html`, `contact.html`
    - Assert `.navbar` present on all three pages
    - Assert `.site-footer` present with non-empty text on all three pages
    - Assert exactly one `.nav-link.active` per page, matching the correct page
    - Assert `index.html` has `.hero` with one `<a href="app.html">` and `.features` with exactly 3 `.feature-card` elements, each with non-empty `.feature-card__title`, `.feature-card__desc`, `.feature-card__icon`
    - Assert `contact.html` `.profile-card` has `.profile-card__name`, `.profile-card__bio`, `mailto:` link, LinkedIn and GitHub links with `target="_blank"` and `rel="noopener"`
    - Assert all `target="_blank"` links on all pages have `rel` containing `"noopener"`
    - _Requirements: 2.1, 2.4, 4.3, 5.1–5.4, 6.1–6.5, 7.1–7.3, 9.1_

  - [ ]* 6.2 Write property test for hamburger toggle idempotency (Property 2)
    - Use `fast-check` in `frontend/tests/phase4.test.js`
    - Generate arbitrary even/odd click counts with `fc.integer({ min: 0, max: 20 })`
    - Assert: after N clicks, `.nav-open` presence matches expected parity and `aria-expanded` reflects state
    - **Property 2: Hamburger toggle is idempotent over two clicks**
    - **Validates: Requirements 3.1, 3.4**

  - [ ]* 6.3 Write property test for nav link click closes menu (Property 3)
    - Use `fast-check` in `frontend/tests/phase4.test.js`
    - Generate arbitrary link index with `fc.integer({ min: 0, max: 2 })`
    - Assert: clicking any nav link while `.nav-open` is set removes `.nav-open` and sets `aria-expanded` to `"false"`
    - **Property 3: Nav link click always closes menu**
    - **Validates: Requirements 3.5**

- [x] 7. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- The inline navbar script is identical across all three pages — copy it verbatim
- `script.js` is only loaded by `app.html`; do not add it to `index.html` or `contact.html`
