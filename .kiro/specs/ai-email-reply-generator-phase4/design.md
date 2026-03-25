# Design Document: AI Email Reply Generator — Phase 4: Navigation & Branding

## Overview

Phase 4 adds a landing page, a contact developer page, a universal responsive navbar, and consistent branding (footer, color palette) across all three pages. The existing generator tool (`index.html`) is renamed to `app.html` and a new `index.html` serves as the public-facing entry point. All changes are pure HTML5, CSS3, and vanilla JS — no frameworks, no build tools. The existing `style.css` is extended with new shared styles; no existing app styles are removed or broken.

The three pages after this phase:
- `frontend/index.html` — Landing page (new)
- `frontend/app.html` — Generator tool (renamed from `index.html`)
- `frontend/contact.html` — Contact developer page (new)

---

## Architecture

```mermaid
graph TD
    A[index.html<br/>Landing Page] -->|Get Started CTA| B[app.html<br/>Generator Tool]
    A -->|Navbar: Generator| B
    A -->|Navbar: Contact| C[contact.html<br/>Contact Developer]
    B -->|Navbar: Home| A
    B -->|Navbar: Contact| C
    C -->|Navbar: Home| A
    C -->|Navbar: Generator| B

    subgraph Shared Assets
        D[style.css<br/>Shared + App Styles]
        E[script.js<br/>App Logic only]
    end

    A --> D
    B --> D
    B --> E
    C --> D
```

No new JS files are introduced. Navbar toggle logic is inlined in each HTML file as a minimal `<script>` block. `script.js` is only loaded by `app.html`.

---

## Sequence Diagrams

### User Journey: Landing → Generator

```mermaid
sequenceDiagram
    participant U as User
    participant I as index.html
    participant A as app.html

    U->>I: Opens site (index.html)
    I-->>U: Renders hero + features + navbar
    U->>I: Clicks "Get Started" or Navbar "Generator"
    I->>A: Browser navigates to app.html
    A-->>U: Renders generator tool with navbar
```

### Navbar Hamburger Toggle (Mobile)

```mermaid
sequenceDiagram
    participant U as User
    participant HTML as DOM
    participant JS as Inline Script

    U->>HTML: Viewport ≤ 768px, page loads
    HTML-->>U: Hamburger button visible, nav-links hidden
    U->>HTML: Clicks hamburger button
    HTML->>JS: click event fires
    JS->>HTML: Toggles .nav-open class on <nav>
    HTML-->>U: nav-links slide into view
    U->>HTML: Clicks hamburger again (or a nav link)
    JS->>HTML: Removes .nav-open class
    HTML-->>U: nav-links hidden again
```

---

## Components and Interfaces

### Component 1: Universal Navbar

**Purpose**: Shared navigation present on all three pages. Highlights the active page link. Collapses to a hamburger on mobile.

**HTML Structure**:
```html
<nav class="navbar">
  <a class="navbar__brand" href="index.html">EmailAI</a>
  <button class="navbar__toggle" aria-label="Toggle navigation" aria-expanded="false">
    <span class="hamburger-bar"></span>
    <span class="hamburger-bar"></span>
    <span class="hamburger-bar"></span>
  </button>
  <ul class="navbar__links">
    <li><a href="index.html" class="nav-link [active]">Home</a></li>
    <li><a href="app.html" class="nav-link [active]">Generator</a></li>
    <li><a href="contact.html" class="nav-link [active]">Contact Developer</a></li>
  </ul>
</nav>
```

The `active` class is applied to the link matching the current page. Each page sets it statically in its own HTML.

**Responsibilities**:
- Render brand name linking to `index.html`
- Render three navigation links with correct `href` values
- Apply `.active` class to the current page's link
- Show hamburger button on viewports ≤ 768px
- Toggle `.nav-open` on `<nav>` when hamburger is clicked
- Close menu when a nav link is clicked (mobile UX)

---

### Component 2: Landing Page (`index.html`)

**Purpose**: Marketing entry point. Communicates the product value and drives users to the generator.

**Sections**:
1. Navbar (shared)
2. Hero section
3. Features section (3 cards)
4. Footer (shared)

**Hero HTML Structure**:
```html
<section class="hero">
  <h1 class="hero__headline">Stop Struggling with Emails</h1>
  <p class="hero__sub">Generate professional replies in seconds with AI</p>
  <a href="app.html" class="btn btn--primary btn--lg">Get Started</a>
</section>
```

**Features HTML Structure**:
```html
<section class="features">
  <div class="feature-card">
    <div class="feature-card__icon">⚡</div>
    <h3 class="feature-card__title">Instant Replies</h3>
    <p class="feature-card__desc">Get AI-generated email replies in seconds, not minutes.</p>
  </div>
  <div class="feature-card">
    <div class="feature-card__icon">🎯</div>
    <h3 class="feature-card__title">Tone Control</h3>
    <p class="feature-card__desc">Choose Formal, Casual, or Professional to match your voice.</p>
  </div>
  <div class="feature-card">
    <div class="feature-card__icon">🔒</div>
    <h3 class="feature-card__title">Privacy First</h3>
    <p class="feature-card__desc">Your emails are never stored or logged.</p>
  </div>
</section>
```

---

### Component 3: Contact Developer Page (`contact.html`)

**Purpose**: Displays developer profile with social links.

**HTML Structure**:
```html
<main class="contact-page">
  <section class="profile-card">
    <h2 class="profile-card__heading">Connect with me</h2>
    <p class="profile-card__name">[Your Name]</p>
    <p class="profile-card__bio">CS student passionate about building useful tools with AI.</p>
    <a href="mailto:[email]" class="btn btn--outline">Email Me</a>
    <a href="[linkedin-url]" class="btn btn--linkedin" target="_blank" rel="noopener">LinkedIn</a>
    <a href="[github-url]" class="btn btn--github" target="_blank" rel="noopener">GitHub</a>
  </section>
</main>
```

**Responsibilities**:
- Render profile card with name, bio, and contact links
- LinkedIn button uses brand color `#0077B5`
- GitHub button uses brand color `#24292e`
- All external links open in new tab with `rel="noopener"`

---

### Component 4: Universal Footer

**Purpose**: Consistent branding footer on all three pages.

**HTML Structure**:
```html
<footer class="site-footer">
  <p>Built with AI by <span class="footer__name">[Your Name]</span></p>
</footer>
```

---

## Data Models

No new data structures. This phase is purely presentational. The existing request/response shape for the generator is unchanged:

**Request** (POST `/generate-reply`):
```json
{ "email_text": "string", "tone": "formal|casual|professional" }
```

**Response**:
```json
{ "reply": "string" }
```

---

## CSS Architecture

### New CSS Sections Added to `style.css`

The existing styles are preserved in full. New sections are appended:

```
style.css
├── [existing] Reset & Base
├── [existing] Container
├── [existing] Heading, Labels, Inputs
├── [existing] Draft Window, Skeleton, Animations
├── [existing] Buttons (generate, copy, clear)
├── [existing] Error Message, Responsive
│
├── [NEW] Navbar
├── [NEW] Hero Section
├── [NEW] Features Section
├── [NEW] Profile Card (Contact Page)
├── [NEW] Shared Button Variants (btn--primary, btn--outline, btn--linkedin, btn--github)
├── [NEW] Footer
└── [NEW] Responsive overrides for new components (≤ 768px, ≤ 480px)
```

### Color Palette

| Token | Value | Usage |
|---|---|---|
| `--color-primary` | `#2563eb` | CTA buttons, active nav link, focus rings |
| `--color-primary-dark` | `#1d4ed8` | Button hover |
| `--color-bg` | `#f0f2f5` | Page background (existing) |
| `--color-surface` | `#ffffff` | Cards, navbar background |
| `--color-border` | `#d1d5db` | Borders (existing) |
| `--color-text` | `#111827` | Body text (existing) |
| `--color-text-muted` | `#6b7280` | Sub-headlines, descriptions |
| `--color-linkedin` | `#0077B5` | LinkedIn button |
| `--color-github` | `#24292e` | GitHub button |

CSS custom properties are declared on `:root` so all pages share the same tokens.

---

## Key Functions with Formal Specifications

### Function 1: `initNavbar()`

```javascript
function initNavbar()
```

**Preconditions:**
- DOM is fully loaded (`DOMContentLoaded` has fired)
- `.navbar__toggle` element exists in the DOM
- `.navbar` element exists in the DOM
- `.navbar__links a` elements exist in the DOM

**Postconditions:**
- A `click` event listener is attached to `.navbar__toggle`
- On toggle click: `.nav-open` class is toggled on `.navbar`, `aria-expanded` attribute is updated to match open state
- A `click` event listener is attached to each `.navbar__links a`
- On nav link click (mobile): `.nav-open` class is removed from `.navbar`, `aria-expanded` is set to `"false"`

**Loop Invariants:**
- For each nav link listener registration loop: all previously registered links remain registered

### Function 2: Hamburger Toggle Handler

```javascript
function handleToggleClick(event)
```

**Preconditions:**
- `event.currentTarget` is the `.navbar__toggle` button
- `.navbar` element is accessible in scope

**Postconditions:**
- If `.nav-open` was absent: it is added to `.navbar`, `aria-expanded` set to `"true"`
- If `.nav-open` was present: it is removed from `.navbar`, `aria-expanded` set to `"false"`
- No other DOM state is mutated

---

## Algorithmic Pseudocode

### Navbar Initialization Algorithm

```pascal
PROCEDURE initNavbar()
  INPUT: none (reads DOM)
  OUTPUT: none (attaches event listeners)

  SEQUENCE
    toggle ← document.querySelector(".navbar__toggle")
    navbar ← document.querySelector(".navbar")
    navLinks ← document.querySelectorAll(".navbar__links a")

    IF toggle IS NULL OR navbar IS NULL THEN
      RETURN  // graceful no-op if navbar not present
    END IF

    // Attach hamburger toggle
    toggle.addEventListener("click", PROCEDURE()
      isOpen ← navbar.classList.toggle("nav-open")
      toggle.setAttribute("aria-expanded", isOpen.toString())
    END PROCEDURE)

    // Close menu on nav link click (mobile UX)
    FOR each link IN navLinks DO
      link.addEventListener("click", PROCEDURE()
        navbar.classList.remove("nav-open")
        toggle.setAttribute("aria-expanded", "false")
      END PROCEDURE)
    END FOR
  END SEQUENCE
END PROCEDURE
```

**Preconditions:**
- DOM is ready
- Navbar HTML structure is present on the page

**Postconditions:**
- Toggle button controls `.nav-open` class on navbar
- All nav links close the menu on click

**Loop Invariants:**
- All previously iterated nav links have had their click listener attached before the next iteration begins

---

## Example Usage

```html
<!-- Inline script at bottom of each HTML page's <body> -->
<script>
  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.querySelector(".navbar__toggle");
    var navbar = document.querySelector(".navbar");
    var links = document.querySelectorAll(".navbar__links a");

    if (!toggle || !navbar) return;

    toggle.addEventListener("click", function () {
      var isOpen = navbar.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    links.forEach(function (link) {
      link.addEventListener("click", function () {
        navbar.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  });
</script>
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Active nav link matches current page

For any of the three pages, exactly one `.nav-link` element SHALL have the `active` class, and it SHALL correspond to the current page's filename.

**Validates: Requirements 2.4**

---

### Property 2: Hamburger toggle is idempotent over two clicks

For any initial state of the navbar, two consecutive clicks on `.navbar__toggle` SHALL result in the same `.nav-open` presence/absence as before the first click, and `aria-expanded` SHALL equal `"false"`.

**Validates: Requirements 3.1, 3.4**

---

### Property 3: Nav link click closes menu

For any state where `.nav-open` is present on `.navbar`, clicking any `.navbar__links a` element SHALL remove `.nav-open` from `.navbar` and set `aria-expanded` to `"false"`.

**Validates: Requirements 3.5**

---

### Property 4: Get Started CTA links to app.html

For any render of `index.html`, the `.hero` section SHALL contain exactly one `<a>` element whose `href` attribute equals `"app.html"`.

**Validates: Requirements 4.3**

---

### Property 5: Feature cards are always three and complete

For any render of `index.html`, the `.features` section SHALL contain exactly three `.feature-card` elements, each with a non-empty `.feature-card__title`, `.feature-card__desc`, and `.feature-card__icon`.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4**

---

### Property 6: External links have rel="noopener"

For any `<a>` element with `target="_blank"` on any page, the `rel` attribute SHALL contain `"noopener"`.

**Validates: Requirements 9.1**

---

### Property 7: Footer is present on all pages

For any of the three pages (`index.html`, `app.html`, `contact.html`), a `.site-footer` element SHALL be present in the DOM with non-empty text content.

**Validates: Requirements 7.1, 7.2, 7.3**

---

### Property 8: Navbar is present on all pages with complete links

For any of the three pages, a `.navbar` element SHALL be present containing a brand link to `index.html` and navigation links to all three pages (`index.html`, `app.html`, `contact.html`).

**Validates: Requirements 2.1, 2.2, 2.3**

---

## Error Handling

| Scenario | Handling |
|---|---|
| JS disabled in browser | Navbar links still work as plain `<a>` tags; hamburger button is visible but non-functional; all page content remains accessible |
| `.navbar__toggle` not found in DOM | `initNavbar()` returns early with no error thrown |
| User navigates directly to `index.html` (old URL) | `index.html` is now the landing page; no redirect needed |
| User bookmarked old `index.html` (generator) | They land on the new landing page; "Get Started" and navbar "Generator" link guide them to `app.html` |
| Placeholder values not filled in (`contact.html`) | Page renders with `[Your Name]`, `[email]`, `[linkedin-url]`, `[github-url]` as visible placeholders — no broken links |

---

## Testing Strategy

### Unit Testing Approach

Existing Vitest tests in `frontend/tests/` target `script.js` behavior and DOM structure of the generator. Phase 4 does not change `script.js`, so all existing tests remain valid.

New DOM structure tests (added to `frontend/tests/`) verify:
- `index.html` contains `.hero`, `.features`, exactly 3 `.feature-card` elements
- `app.html` contains `.navbar` and `.site-footer`
- `contact.html` contains `.profile-card` with LinkedIn and GitHub links
- All `target="_blank"` links have `rel="noopener"`
- Active nav link class is set correctly per page

### Property-Based Testing Approach

**Property Test Library**: fast-check (already in project)

| Property | Test description | Generator |
|---|---|---|
| P2 | Hamburger toggle is idempotent over N clicks | `fc.integer({ min: 0, max: 20 })` for click count |
| P3 | Nav link click always closes menu | `fc.integer({ min: 0, max: 2 })` for link index |
| P5 | Feature cards always have non-empty title and desc | static DOM assertion (no generator needed) |

### Manual / Visual Testing

- Responsive breakpoints: 320px, 480px, 768px, 1024px
- Hamburger menu open/close on real mobile viewport
- Active link highlight on each of the three pages
- LinkedIn/GitHub button colors match brand values
- Footer visible on all three pages
- No existing generator functionality broken after rename to `app.html`

---

## Performance Considerations

- No new JS files or external dependencies introduced
- Navbar toggle script is ~15 lines of vanilla JS inlined per page — negligible parse cost
- Feature card icons use Unicode emoji — no image requests
- CSS custom properties (`:root` variables) add no measurable overhead

---

## Security Considerations

- All external links (`target="_blank"`) use `rel="noopener"` to prevent tab-napping
- Contact page email link uses `mailto:` — no server-side email handling
- No user input is collected on `index.html` or `contact.html`
- Placeholder values in `contact.html` contain no real PII until filled in by the developer

---

## Dependencies

- No new runtime dependencies
- Existing: Flask backend (unchanged), Vitest + fast-check for frontend tests
- All three pages link to the same `style.css` — single source of truth for styles
