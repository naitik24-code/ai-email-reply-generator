import { describe, it, expect, beforeEach } from 'vitest';
import * as fc from 'fast-check';

// ---------------------------------------------------------------------------
// Inlined HTML content from the three pages
// ---------------------------------------------------------------------------

const INDEX_HTML = `
  <nav class="navbar">
    <a class="navbar__brand" href="index.html">EmailAI</a>
    <button class="navbar__toggle" aria-label="Toggle navigation" aria-expanded="false">
      <span class="hamburger-bar"></span>
      <span class="hamburger-bar"></span>
      <span class="hamburger-bar"></span>
    </button>
    <ul class="navbar__links">
      <li><a href="index.html" class="nav-link active">Home</a></li>
      <li><a href="app.html" class="nav-link">Generator</a></li>
      <li><a href="contact.html" class="nav-link">Contact Developer</a></li>
    </ul>
  </nav>
  <section class="hero">
    <h1 class="hero__headline">Stop Struggling with Emails</h1>
    <p class="hero__sub">Generate professional replies in seconds with AI</p>
    <a href="app.html" class="btn btn--primary btn--lg">Get Started</a>
  </section>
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
  <footer class="site-footer">
    <p>Built with AI by <span class="footer__name">[Your Name]</span></p>
  </footer>
`;

const APP_HTML = `
  <nav class="navbar">
    <a class="navbar__brand" href="index.html">EmailAI</a>
    <button class="navbar__toggle" aria-label="Toggle navigation" aria-expanded="false">
      <span class="hamburger-bar"></span>
      <span class="hamburger-bar"></span>
      <span class="hamburger-bar"></span>
    </button>
    <ul class="navbar__links">
      <li><a href="index.html" class="nav-link">Home</a></li>
      <li><a href="app.html" class="nav-link active">Generator</a></li>
      <li><a href="contact.html" class="nav-link">Contact Developer</a></li>
    </ul>
  </nav>
  <main class="container">
    <h1>AI Email Reply Generator</h1>
    <label for="email-input">Original Email</label>
    <textarea id="email-input"></textarea>
    <label for="tone-select">Tone</label>
    <select id="tone-select">
      <option value="formal">Formal</option>
      <option value="casual">Casual</option>
      <option value="professional" selected>Professional</option>
    </select>
    <button id="generate-btn">Generate Reply</button>
    <p id="error-msg" hidden></p>
    <label>Generated Reply</label>
    <div id="draft-window">
      <div id="skeleton-loader" hidden></div>
      <div id="draft-content">Your generated reply will appear here...</div>
    </div>
    <div class="btn-row">
      <button id="copy-btn" type="button">Copy</button>
      <button id="clear-btn" type="button">Clear</button>
    </div>
  </main>
  <footer class="site-footer">
    <p>Built with AI by <span class="footer__name">[Your Name]</span></p>
  </footer>
`;

const CONTACT_HTML = `
  <nav class="navbar">
    <a class="navbar__brand" href="index.html">EmailAI</a>
    <button class="navbar__toggle" aria-label="Toggle navigation" aria-expanded="false">
      <span class="hamburger-bar"></span>
      <span class="hamburger-bar"></span>
      <span class="hamburger-bar"></span>
    </button>
    <ul class="navbar__links">
      <li><a href="index.html" class="nav-link">Home</a></li>
      <li><a href="app.html" class="nav-link">Generator</a></li>
      <li><a href="contact.html" class="nav-link active">Contact Developer</a></li>
    </ul>
  </nav>
  <main class="contact-page">
    <section class="profile-card">
      <h2 class="profile-card__heading">Connect with me</h2>
      <p class="profile-card__name">[Your Name]</p>
      <p class="profile-card__bio">CS student passionate about building useful tools with AI. I love turning ideas into working products.</p>
      <a href="mailto:[your-email@example.com]" class="btn btn--outline">Email Me</a>
      <a href="https://linkedin.com/in/[your-linkedin]" class="btn btn--linkedin" target="_blank" rel="noopener">LinkedIn</a>
      <a href="https://github.com/[your-github]" class="btn btn--github" target="_blank" rel="noopener">GitHub</a>
    </section>
  </main>
  <footer class="site-footer">
    <p>Built with AI by <span class="footer__name">[Your Name]</span></p>
  </footer>
`;

// ---------------------------------------------------------------------------
// Navbar toggle wiring helper (mirrors the inline script on each page)
// ---------------------------------------------------------------------------

function wireNavbarToggle() {
  const toggle = document.querySelector('.navbar__toggle');
  const navbar = document.querySelector('.navbar');
  const links = document.querySelectorAll('.navbar__links a');
  if (!toggle || !navbar) return;
  toggle.addEventListener('click', function () {
    const isOpen = navbar.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
  links.forEach(function (link) {
    link.addEventListener('click', function () {
      navbar.classList.remove('nav-open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// ---------------------------------------------------------------------------
// index.html DOM structure tests
// ---------------------------------------------------------------------------

describe('index.html DOM structure', () => {
  beforeEach(() => {
    document.body.innerHTML = INDEX_HTML;
  });

  it('has .navbar with 3 nav-links', () => {
    expect(document.querySelector('.navbar')).not.toBeNull();
    expect(document.querySelectorAll('.nav-link').length).toBe(3);
  });

  it('has exactly one .nav-link.active and it is Home', () => {
    const activeLinks = document.querySelectorAll('.nav-link.active');
    expect(activeLinks.length).toBe(1);
    expect(activeLinks[0].textContent.trim()).toBe('Home');
  });

  it('has .hero section with exactly one <a href="app.html"> CTA', () => {
    const hero = document.querySelector('.hero');
    expect(hero).not.toBeNull();
    const ctas = hero.querySelectorAll('a[href="app.html"]');
    expect(ctas.length).toBe(1);
  });

  it('has .features section with exactly 3 .feature-card elements', () => {
    const features = document.querySelector('.features');
    expect(features).not.toBeNull();
    expect(features.querySelectorAll('.feature-card').length).toBe(3);
  });

  it('each .feature-card has non-empty title, desc, and icon', () => {
    const cards = document.querySelectorAll('.feature-card');
    cards.forEach((card) => {
      expect(card.querySelector('.feature-card__title').textContent.trim().length).toBeGreaterThan(0);
      expect(card.querySelector('.feature-card__desc').textContent.trim().length).toBeGreaterThan(0);
      expect(card.querySelector('.feature-card__icon').textContent.trim().length).toBeGreaterThan(0);
    });
  });

  it('has .site-footer with non-empty text', () => {
    const footer = document.querySelector('.site-footer');
    expect(footer).not.toBeNull();
    expect(footer.textContent.trim().length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// app.html DOM structure tests
// ---------------------------------------------------------------------------

describe('app.html DOM structure', () => {
  beforeEach(() => {
    document.body.innerHTML = APP_HTML;
  });

  it('has .navbar with 3 nav-links', () => {
    expect(document.querySelector('.navbar')).not.toBeNull();
    expect(document.querySelectorAll('.nav-link').length).toBe(3);
  });

  it('has exactly one .nav-link.active and it is Generator', () => {
    const activeLinks = document.querySelectorAll('.nav-link.active');
    expect(activeLinks.length).toBe(1);
    expect(activeLinks[0].textContent.trim()).toBe('Generator');
  });

  it('has .site-footer with non-empty text', () => {
    const footer = document.querySelector('.site-footer');
    expect(footer).not.toBeNull();
    expect(footer.textContent.trim().length).toBeGreaterThan(0);
  });

  it('has #generate-btn (generator tool present)', () => {
    expect(document.querySelector('#generate-btn')).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// contact.html DOM structure tests
// ---------------------------------------------------------------------------

describe('contact.html DOM structure', () => {
  beforeEach(() => {
    document.body.innerHTML = CONTACT_HTML;
  });

  it('has .navbar with 3 nav-links', () => {
    expect(document.querySelector('.navbar')).not.toBeNull();
    expect(document.querySelectorAll('.nav-link').length).toBe(3);
  });

  it('has exactly one .nav-link.active and it is Contact Developer', () => {
    const activeLinks = document.querySelectorAll('.nav-link.active');
    expect(activeLinks.length).toBe(1);
    expect(activeLinks[0].textContent.trim()).toBe('Contact Developer');
  });

  it('has .profile-card with .profile-card__name and .profile-card__bio', () => {
    const card = document.querySelector('.profile-card');
    expect(card).not.toBeNull();
    expect(card.querySelector('.profile-card__name')).not.toBeNull();
    expect(card.querySelector('.profile-card__bio')).not.toBeNull();
  });

  it('has a mailto: link', () => {
    const mailtoLink = document.querySelector('a[href^="mailto:"]');
    expect(mailtoLink).not.toBeNull();
  });

  it('has LinkedIn and GitHub links with target="_blank" and rel="noopener"', () => {
    const linkedinLink = document.querySelector('a[href*="linkedin"]');
    const githubLink = document.querySelector('a[href*="github"]');

    expect(linkedinLink).not.toBeNull();
    expect(linkedinLink.getAttribute('target')).toBe('_blank');
    expect(linkedinLink.getAttribute('rel')).toContain('noopener');

    expect(githubLink).not.toBeNull();
    expect(githubLink.getAttribute('target')).toBe('_blank');
    expect(githubLink.getAttribute('rel')).toContain('noopener');
  });

  it('has .site-footer with non-empty text', () => {
    const footer = document.querySelector('.site-footer');
    expect(footer).not.toBeNull();
    expect(footer.textContent.trim().length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// Security: all target="_blank" links on all pages have rel containing "noopener"
// ---------------------------------------------------------------------------

describe('Security: target="_blank" links have rel="noopener"', () => {
  it('index.html: all target="_blank" links have rel containing noopener', () => {
    document.body.innerHTML = INDEX_HTML;
    document.querySelectorAll('a[target="_blank"]').forEach((link) => {
      expect(link.getAttribute('rel')).toContain('noopener');
    });
  });

  it('app.html: all target="_blank" links have rel containing noopener', () => {
    document.body.innerHTML = APP_HTML;
    document.querySelectorAll('a[target="_blank"]').forEach((link) => {
      expect(link.getAttribute('rel')).toContain('noopener');
    });
  });

  it('contact.html: all target="_blank" links have rel containing noopener', () => {
    document.body.innerHTML = CONTACT_HTML;
    document.querySelectorAll('a[target="_blank"]').forEach((link) => {
      expect(link.getAttribute('rel')).toContain('noopener');
    });
  });
});

// ---------------------------------------------------------------------------
// Property test P2: hamburger toggle idempotency
// Validates: Requirements 3.1, 3.4
// ---------------------------------------------------------------------------

const NAVBAR_HTML = `
  <nav class="navbar">
    <button class="navbar__toggle" aria-label="Toggle navigation" aria-expanded="false">
      <span class="hamburger-bar"></span>
      <span class="hamburger-bar"></span>
      <span class="hamburger-bar"></span>
    </button>
    <ul class="navbar__links">
      <li><a href="index.html" class="nav-link">Home</a></li>
      <li><a href="app.html" class="nav-link">Generator</a></li>
      <li><a href="contact.html" class="nav-link">Contact Developer</a></li>
    </ul>
  </nav>
`;

describe('Phase 4 property-based tests', () => {
  // **Validates: Requirements 3.1, 3.4**
  it('P2: hamburger toggle — after N clicks, nav-open and aria-expanded match parity', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 20 }), (n) => {
        document.body.innerHTML = NAVBAR_HTML;
        wireNavbarToggle();

        const toggle = document.querySelector('.navbar__toggle');
        const navbar = document.querySelector('.navbar');

        for (let i = 0; i < n; i++) {
          toggle.click();
        }

        const expectedOpen = n % 2 === 1; // odd clicks → open, even → closed
        expect(navbar.classList.contains('nav-open')).toBe(expectedOpen);
        expect(toggle.getAttribute('aria-expanded')).toBe(String(expectedOpen));
      })
    );
  });

  // **Validates: Requirements 3.5**
  it('P3: clicking any nav link while menu is open closes the menu', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 }), (linkIndex) => {
        document.body.innerHTML = NAVBAR_HTML;
        wireNavbarToggle();

        const toggle = document.querySelector('.navbar__toggle');
        const navbar = document.querySelector('.navbar');
        const links = document.querySelectorAll('.navbar__links a');

        // Open the menu first
        toggle.click();
        expect(navbar.classList.contains('nav-open')).toBe(true);

        // Click the link at the given index
        links[linkIndex].click();

        expect(navbar.classList.contains('nav-open')).toBe(false);
        expect(toggle.getAttribute('aria-expanded')).toBe('false');
      })
    );
  });
});
