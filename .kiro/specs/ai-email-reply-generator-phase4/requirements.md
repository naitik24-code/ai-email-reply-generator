# Requirements Document

## Introduction

Phase 4 of the AI Email Reply Generator adds a landing page (`index.html`), a contact developer page (`contact.html`), and renames the existing generator tool to `app.html`. A universal responsive navbar and a consistent footer are added to all three pages. All changes are implemented in pure HTML5, CSS3, and vanilla JS with no new frameworks or build tools. The existing `style.css` is extended with new shared styles; no existing app styles are removed or broken.

## Glossary

- **Landing_Page**: The new `frontend/index.html` that serves as the public-facing entry point to the application.
- **Generator_Page**: The renamed `frontend/app.html` (previously `index.html`) that hosts the AI email reply generator tool.
- **Contact_Page**: The new `frontend/contact.html` that displays the developer's profile and social links.
- **Navbar**: The universal `<nav class="navbar">` component present on all three pages, providing navigation links and a hamburger toggle on mobile.
- **Footer**: The `<footer class="site-footer">` element present on all three pages providing consistent branding.
- **Hero_Section**: The `<section class="hero">` on the Landing_Page containing the headline, sub-headline, and CTA button.
- **Features_Section**: The `<section class="features">` on the Landing_Page containing three feature cards.
- **Feature_Card**: A `<div class="feature-card">` element containing an icon, title, and description.
- **Profile_Card**: The `<section class="profile-card">` on the Contact_Page containing the developer's name, bio, and social links.
- **CTA_Button**: The primary call-to-action `<a>` element in the Hero_Section linking to `app.html`.
- **Hamburger_Button**: The `<button class="navbar__toggle">` element visible on viewports ≤ 768px that toggles the mobile navigation menu.
- **CSS_Variables**: CSS custom properties declared on `:root` in `style.css` that define the shared color palette.

---

## Requirements

### Requirement 1: Page Structure and Renaming

**User Story:** As a developer, I want the generator tool moved to `app.html` and a new landing page at `index.html`, so that the site has a proper public-facing entry point.

#### Acceptance Criteria

1. THE Generator_Page SHALL be served from `frontend/app.html`.
2. THE Landing_Page SHALL be served from `frontend/index.html`.
3. THE Contact_Page SHALL be served from `frontend/contact.html`.
4. WHEN a user navigates to `app.html`, THE Generator_Page SHALL load all existing generator functionality without regression.
5. THE Landing_Page SHALL contain a Hero_Section and a Features_Section.
6. THE Contact_Page SHALL contain a Profile_Card with the developer's name, bio, and social links.

---

### Requirement 2: Universal Navbar

**User Story:** As a user, I want a consistent navigation bar on every page, so that I can move between the landing page, generator, and contact page without confusion.

#### Acceptance Criteria

1. THE Navbar SHALL be present on all three pages (`index.html`, `app.html`, `contact.html`).
2. THE Navbar SHALL contain a brand link (`EmailAI`) that navigates to `index.html`.
3. THE Navbar SHALL contain navigation links to `index.html` (Home), `app.html` (Generator), and `contact.html` (Contact Developer).
4. WHEN a page is loaded, THE Navbar SHALL apply the `active` class to exactly one nav link corresponding to the current page.
5. WHEN the viewport width is greater than 768px, THE Navbar SHALL display all navigation links inline.
6. WHEN the viewport width is 768px or less, THE Navbar SHALL hide the navigation links and display the Hamburger_Button.

---

### Requirement 3: Hamburger Menu Toggle

**User Story:** As a mobile user, I want a hamburger menu that opens and closes the navigation links, so that I can navigate the site on small screens without the navbar taking up excessive space.

#### Acceptance Criteria

1. WHEN a user clicks the Hamburger_Button, THE Navbar SHALL toggle the `.nav-open` class on the `<nav>` element.
2. WHEN the `.nav-open` class is added to the Navbar, THE Navbar SHALL display the navigation links.
3. WHEN the `.nav-open` class is removed from the Navbar, THE Navbar SHALL hide the navigation links.
4. WHEN a user clicks the Hamburger_Button, THE Navbar SHALL update the `aria-expanded` attribute on the Hamburger_Button to reflect the current open state (`"true"` or `"false"`).
5. WHEN a user clicks any navigation link while the mobile menu is open, THE Navbar SHALL remove the `.nav-open` class from the `<nav>` element and set `aria-expanded` to `"false"`.
6. IF the `.navbar__toggle` element is not found in the DOM, THEN THE Navbar SHALL perform no action and throw no errors.

---

### Requirement 4: Landing Page Hero Section

**User Story:** As a visitor, I want a compelling hero section on the landing page, so that I immediately understand the product's value and can navigate to the generator.

#### Acceptance Criteria

1. THE Hero_Section SHALL contain an `<h1>` element with the headline text.
2. THE Hero_Section SHALL contain a sub-headline paragraph element.
3. THE Hero_Section SHALL contain exactly one CTA_Button with an `href` attribute equal to `"app.html"`.
4. WHEN a user clicks the CTA_Button, THE browser SHALL navigate to `app.html`.

---

### Requirement 5: Landing Page Features Section

**User Story:** As a visitor, I want to see the key features of the tool on the landing page, so that I can understand what the generator offers before using it.

#### Acceptance Criteria

1. THE Features_Section SHALL contain exactly three Feature_Card elements.
2. EACH Feature_Card SHALL contain a non-empty title element with class `feature-card__title`.
3. EACH Feature_Card SHALL contain a non-empty description element with class `feature-card__desc`.
4. EACH Feature_Card SHALL contain an icon element with class `feature-card__icon`.

---

### Requirement 6: Contact Developer Page

**User Story:** As a visitor, I want to view the developer's profile and contact links, so that I can connect with the developer on professional networks.

#### Acceptance Criteria

1. THE Profile_Card SHALL contain the developer's name in an element with class `profile-card__name`.
2. THE Profile_Card SHALL contain a bio in an element with class `profile-card__bio`.
3. THE Profile_Card SHALL contain an email link using the `mailto:` scheme.
4. THE Profile_Card SHALL contain a LinkedIn link with `target="_blank"` and `rel="noopener"`.
5. THE Profile_Card SHALL contain a GitHub link with `target="_blank"` and `rel="noopener"`.
6. WHEN a user clicks the LinkedIn link, THE browser SHALL open the LinkedIn profile in a new tab.
7. WHEN a user clicks the GitHub link, THE browser SHALL open the GitHub profile in a new tab.

---

### Requirement 7: Universal Footer

**User Story:** As a visitor, I want a consistent footer on every page, so that the site feels cohesive and professionally branded.

#### Acceptance Criteria

1. THE Footer SHALL be present on all three pages (`index.html`, `app.html`, `contact.html`).
2. THE Footer SHALL contain non-empty text content.
3. THE Footer SHALL use the CSS class `site-footer`.

---

### Requirement 8: Shared CSS and Color Palette

**User Story:** As a developer, I want all pages to share a single `style.css` with CSS custom properties for colors, so that the visual design is consistent and easy to maintain.

#### Acceptance Criteria

1. THE CSS_Variables SHALL be declared on `:root` in `style.css` and SHALL be accessible to all three pages.
2. THE `style.css` file SHALL define `--color-primary` as `#2563eb`.
3. THE `style.css` file SHALL define `--color-linkedin` as `#0077B5`.
4. THE `style.css` file SHALL define `--color-github` as `#24292e`.
5. THE `style.css` file SHALL preserve all existing styles without modification.
6. WHEN new CSS sections are added, THE `style.css` SHALL append them after the existing styles.

---

### Requirement 9: Security — External Links

**User Story:** As a security-conscious user, I want all external links to use `rel="noopener"`, so that the site is protected against tab-napping attacks.

#### Acceptance Criteria

1. FOR ALL `<a>` elements with `target="_blank"` on any page, THE element SHALL have a `rel` attribute containing `"noopener"`.

---

### Requirement 10: Graceful Degradation

**User Story:** As a user with JavaScript disabled, I want the site's navigation and content to remain accessible, so that I can still use the site without JS.

#### Acceptance Criteria

1. WHEN JavaScript is disabled, THE Navbar SHALL render all navigation links as functional `<a>` elements.
2. WHEN JavaScript is disabled, THE Landing_Page content SHALL remain fully visible and accessible.
3. WHEN JavaScript is disabled, THE Contact_Page content SHALL remain fully visible and accessible.
4. IF the `.navbar__toggle` element is not found in the DOM, THEN THE inline navbar script SHALL return early without throwing an error.
