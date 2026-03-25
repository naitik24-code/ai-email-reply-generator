import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as fc from 'fast-check';

// ---------------------------------------------------------------------------
// Inlined constants
// ---------------------------------------------------------------------------

const BACKEND_URL = 'http://127.0.0.1:5000';
const DRAFT_PLACEHOLDER = 'Your generated reply will appear here...';

// ---------------------------------------------------------------------------
// Inlined functions under test (Phase 3 versions)
// ---------------------------------------------------------------------------

function validateInputs(emailText, tone) {
  const allowedTones = ['formal', 'casual', 'professional'];
  return emailText.trim().length > 0 && allowedTones.includes(tone);
}

function showValidationError(message) {
  const errorMsg = document.getElementById('error-msg');
  errorMsg.textContent = message;
  errorMsg.removeAttribute('hidden');
}

function clearValidationError() {
  const errorMsg = document.getElementById('error-msg');
  errorMsg.setAttribute('hidden', '');
}

function showErrorBorder() {
  document.getElementById('email-input').classList.add('error-border');
}

function removeErrorBorder() {
  document.getElementById('email-input').classList.remove('error-border');
}

function clearForm() {
  document.getElementById('email-input').value = '';
  document.getElementById('draft-content').textContent = DRAFT_PLACEHOLDER;
  document.getElementById('draft-content').classList.remove('fade-in');
  clearValidationError();
  removeErrorBorder();
}

async function copyReply() {
  const text = document.getElementById('draft-content').textContent.trim();
  if (!text || text === DRAFT_PLACEHOLDER) return;

  const copyBtn = document.getElementById('copy-btn');
  try {
    await navigator.clipboard.writeText(text);
    copyBtn.textContent = 'Copied!';
    setTimeout(() => { copyBtn.textContent = 'Copy'; }, 1500);
  } catch (err) {
    if (!navigator.clipboard) {
      copyBtn.textContent = 'Copy not supported';
    } else {
      copyBtn.textContent = 'Copy failed';
    }
  }
}

function displayReply(replyText) {
  if (!replyText) {
    document.getElementById('draft-content').textContent = DRAFT_PLACEHOLDER;
    return;
  }
  const draftContent = document.getElementById('draft-content');
  draftContent.classList.remove('fade-in');
  void draftContent.offsetWidth; // force reflow
  draftContent.textContent = replyText;
  draftContent.classList.add('fade-in');
  removeErrorBorder();
}

function setLoadingState(isLoading) {
  const btn = document.getElementById('generate-btn');
  if (isLoading) {
    btn.disabled = true;
    btn.textContent = 'Generating...';
    btn.classList.add('loading');
    document.getElementById('skeleton-loader').removeAttribute('hidden');
    document.getElementById('draft-content').setAttribute('hidden', '');
  } else {
    btn.disabled = false;
    btn.textContent = 'Generate Reply';
    btn.classList.remove('loading');
    document.getElementById('skeleton-loader').setAttribute('hidden', '');
    document.getElementById('draft-content').removeAttribute('hidden');
  }
}

async function handleGenerateClick(event) {
  event.preventDefault();

  const emailText = document.getElementById('email-input').value.trim();
  const tone = document.getElementById('tone-select').value;

  if (!validateInputs(emailText, tone)) {
    showValidationError('Please paste an email before generating a reply.');
    showErrorBorder();
    return;
  }

  clearValidationError();
  removeErrorBorder();
  setLoadingState(true);

  try {
    const response = await fetch(`${BACKEND_URL}/generate-reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email_text: emailText, tone })
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'Request failed');
    }
    const data = await response.json();
    displayReply(data.reply);
  } catch (error) {
    showValidationError(`Failed to generate reply: ${error.message}`);
  } finally {
    setLoadingState(false);
  }
}

// ---------------------------------------------------------------------------
// DOM setup helper — full Phase 3 DOM
// ---------------------------------------------------------------------------

function setupDOM() {
  document.body.innerHTML = `
    <button id="generate-btn">Generate Reply</button>
    <textarea id="email-input"></textarea>
    <select id="tone-select">
      <option value="formal">Formal</option>
      <option value="casual">Casual</option>
      <option value="professional">Professional</option>
    </select>
    <div id="draft-window">
      <div id="skeleton-loader" hidden></div>
      <div id="draft-content">Your generated reply will appear here...</div>
    </div>
    <div class="btn-row">
      <button id="copy-btn">Copy</button>
      <button id="clear-btn">Clear</button>
    </div>
    <p id="error-msg" hidden></p>
  `;
}

// ---------------------------------------------------------------------------
// Property-based tests
// ---------------------------------------------------------------------------

describe('Phase 3 property-based tests', () => {
  beforeEach(() => {
    setupDOM();
    vi.restoreAllMocks();
  });

  // Feature: ai-email-reply-generator-phase3, Property 1: displayReply sets draft content
  it('P1: displayReply sets #draft-content textContent to the given string', () => {
    // **Validates: Requirements 1.4**
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (s) => {
        setupDOM();
        displayReply(s);
        expect(document.getElementById('draft-content').textContent).toBe(s);
      })
    );
  });

  // Feature: ai-email-reply-generator-phase3, Property 2: copyReply writes draft content to clipboard
  it('P2: copyReply calls navigator.clipboard.writeText with the draft text', async () => {
    // **Validates: Requirements 2.2**
    // Generator produces strings that are non-empty after trimming, matching copyReply's guard clause
    await fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0),
        async (s) => {
          setupDOM();
          const writeText = vi.fn().mockResolvedValue(undefined);
          vi.stubGlobal('navigator', { clipboard: { writeText } });

          document.getElementById('draft-content').textContent = s;
          await copyReply();

          expect(writeText).toHaveBeenCalledWith(s);
        }
      )
    );
  });

  // Feature: ai-email-reply-generator-phase3, Property 3: copyReply skips clipboard write when draft is empty
  it('P3: copyReply does not call clipboard.writeText when draft-content is empty', async () => {
    // **Validates: Requirements 2.5**
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    document.getElementById('draft-content').textContent = '';
    await copyReply();

    expect(writeText).not.toHaveBeenCalled();
  });

  // Feature: ai-email-reply-generator-phase3, Property 4: clearForm resets all mutable UI state
  it('P4: clearForm resets email, draft, error-border, and error-msg for any initial state', () => {
    // **Validates: Requirements 3.2, 3.3, 3.4**
    fc.assert(
      fc.property(
        fc.record({ email: fc.string(), draft: fc.string() }),
        ({ email, draft }) => {
          setupDOM();
          document.getElementById('email-input').value = email;
          document.getElementById('draft-content').textContent = draft;
          document.getElementById('email-input').classList.add('error-border');
          showValidationError('some error');

          clearForm();

          expect(document.getElementById('email-input').value).toBe('');
          expect(document.getElementById('draft-content').textContent).toBe(DRAFT_PLACEHOLDER);
          expect(document.getElementById('email-input').classList.contains('error-border')).toBe(false);
          expect(document.getElementById('error-msg').hasAttribute('hidden')).toBe(true);
        }
      )
    );
  });

  // Feature: ai-email-reply-generator-phase3, Property 5: setLoadingState(true) shows skeleton and hides draft content
  it('P5: setLoadingState(true) removes hidden from skeleton-loader and adds hidden to draft-content', () => {
    // **Validates: Requirements 4.1**
    fc.assert(
      fc.property(fc.constant(null), () => {
        setupDOM();
        setLoadingState(true);
        expect(document.getElementById('skeleton-loader').hasAttribute('hidden')).toBe(false);
        expect(document.getElementById('draft-content').hasAttribute('hidden')).toBe(true);
      })
    );
  });

  // Feature: ai-email-reply-generator-phase3, Property 6: setLoadingState round-trip restores draft content visibility
  it('P6: setLoadingState(true) then setLoadingState(false) restores skeleton hidden and draft visible', () => {
    // **Validates: Requirements 4.3**
    fc.assert(
      fc.property(fc.constant(null), () => {
        setupDOM();
        setLoadingState(true);
        setLoadingState(false);
        expect(document.getElementById('skeleton-loader').hasAttribute('hidden')).toBe(true);
        expect(document.getElementById('draft-content').hasAttribute('hidden')).toBe(false);
      })
    );
  });

  // Feature: ai-email-reply-generator-phase3, Property 7: fade-in class lifecycle across clear and display
  it('P7: fade-in present after displayReply, absent after clearForm, present again after displayReply', () => {
    // **Validates: Requirements 5.3**
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (s) => {
        setupDOM();
        displayReply(s);
        expect(document.getElementById('draft-content').classList.contains('fade-in')).toBe(true);

        clearForm();
        expect(document.getElementById('draft-content').classList.contains('fade-in')).toBe(false);

        displayReply(s);
        expect(document.getElementById('draft-content').classList.contains('fade-in')).toBe(true);
      })
    );
  });

  // Feature: ai-email-reply-generator-phase3, Property 8: empty input validation applies error-border and shows error-msg
  it('P8: whitespace-only email input causes error-border and visible error-msg', async () => {
    // **Validates: Requirements 6.1, 6.2**
    await fc.assert(
      fc.asyncProperty(
        fc.string().map((s) => (s.trim() === '' ? s : '   ')),
        async (whitespace) => {
          setupDOM();
          document.getElementById('email-input').value = whitespace;
          const mockEvent = { preventDefault: vi.fn() };
          await handleGenerateClick(mockEvent);

          expect(document.getElementById('email-input').classList.contains('error-border')).toBe(true);
          expect(document.getElementById('error-msg').hasAttribute('hidden')).toBe(false);
        }
      )
    );
  });

  // Feature: ai-email-reply-generator-phase3, Property 9: typing into email input removes error-border
  it('P9: dispatching input event on email-input removes error-border', () => {
    // **Validates: Requirements 6.3**
    fc.assert(
      fc.property(fc.constant(null), () => {
        setupDOM();
        // Wire the input listener as the real DOMContentLoaded block would
        document.getElementById('email-input').addEventListener('input', removeErrorBorder);

        document.getElementById('email-input').classList.add('error-border');
        document.getElementById('email-input').dispatchEvent(new Event('input'));

        expect(document.getElementById('email-input').classList.contains('error-border')).toBe(false);
      })
    );
  });

  // Feature: ai-email-reply-generator-phase3, Property 10: successful reply generation removes error-border
  it('P10: displayReply with a non-empty string removes error-border from email-input', () => {
    // **Validates: Requirements 6.4**
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), (s) => {
        setupDOM();
        document.getElementById('email-input').classList.add('error-border');
        displayReply(s);
        expect(document.getElementById('email-input').classList.contains('error-border')).toBe(false);
      })
    );
  });
});
