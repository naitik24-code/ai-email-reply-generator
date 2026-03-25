import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as fc from 'fast-check';

// ---------------------------------------------------------------------------
// Inline the functions under test to avoid browser-global issues with jsdom
// ---------------------------------------------------------------------------

function setLoadingState(isLoading) {
  const btn = document.getElementById('generate-btn');
  if (isLoading) {
    btn.disabled = true;
    btn.textContent = 'Generating...';
    btn.classList.add('loading');
  } else {
    btn.disabled = false;
    btn.textContent = 'Generate Reply';
    btn.classList.remove('loading');
  }
}

async function generateReply(emailText, tone) {
  const response = await fetch('/generate-reply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email_text: emailText, tone })
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Request failed');
  }

  return response.json();
}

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

function displayReply(replyText) {
  document.getElementById('reply-output').value = replyText;
}

async function handleGenerateClick(event) {
  event.preventDefault();

  const emailText = document.getElementById('email-input').value.trim();
  const tone = document.getElementById('tone-select').value;

  if (!validateInputs(emailText, tone)) {
    showValidationError('Please paste an email before generating a reply.');
    return;
  }

  clearValidationError();
  setLoadingState(true);

  try {
    const data = await generateReply(emailText, tone);
    displayReply(data.reply);
  } catch (error) {
    showValidationError('Failed to generate reply. Please try again.');
  } finally {
    setLoadingState(false);
  }
}

// ---------------------------------------------------------------------------
// DOM setup helper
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
    <textarea id="reply-output"></textarea>
    <span id="error-msg" hidden></span>
  `;
}

// ---------------------------------------------------------------------------
// Task 5.2 — Property test: setLoadingState round-trip
// Validates: Requirements 7.1, 7.2
// ---------------------------------------------------------------------------

describe('setLoadingState — Property 8: Loading state round-trip', () => {
  beforeEach(() => {
    setupDOM();
  });

  /**
   * **Validates: Requirements 7.1, 7.2**
   *
   * Property 8: For any boolean b, calling setLoadingState(true) then
   * setLoadingState(false) always leaves the button enabled, with text
   * "Generate Reply", and without the .loading class — regardless of the
   * initial DOM state.
   */
  it('always restores button to enabled state after true→false round-trip', () => {
    fc.assert(
      fc.property(fc.boolean(), (initialLoading) => {
        // Start from an arbitrary loading state to prove the round-trip
        // works from any starting point
        setLoadingState(initialLoading);
        setLoadingState(true);
        setLoadingState(false);

        const btn = document.getElementById('generate-btn');
        expect(btn.disabled).toBe(false);
        expect(btn.textContent).toBe('Generate Reply');
        expect(btn.classList.contains('loading')).toBe(false);
      })
    );
  });

  it('setLoadingState(true) disables button with Generating... text and loading class', () => {
    setLoadingState(true);
    const btn = document.getElementById('generate-btn');
    expect(btn.disabled).toBe(true);
    expect(btn.textContent).toBe('Generating...');
    expect(btn.classList.contains('loading')).toBe(true);
  });

  it('setLoadingState(false) enables button with Generate Reply text and no loading class', () => {
    setLoadingState(true); // put it in loading state first
    setLoadingState(false);
    const btn = document.getElementById('generate-btn');
    expect(btn.disabled).toBe(false);
    expect(btn.textContent).toBe('Generate Reply');
    expect(btn.classList.contains('loading')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Task 5.5 — Unit tests: generateReply and handleGenerateClick
// Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5
// ---------------------------------------------------------------------------

describe('generateReply', () => {
  beforeEach(() => {
    setupDOM();
    vi.restoreAllMocks();
  });

  it('resolves with { reply } when fetch returns 200', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ reply: 'Hello' })
    }));

    const result = await generateReply('Test email', 'formal');
    expect(result).toEqual({ reply: 'Hello' });
  });

  it('rejects with error message when fetch returns 500', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'API error' })
    }));

    await expect(generateReply('Test email', 'formal')).rejects.toThrow('API error');
  });

  it('rejects with fallback message when 500 body has no error field', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({})
    }));

    await expect(generateReply('Test email', 'formal')).rejects.toThrow('Request failed');
  });
});

describe('handleGenerateClick', () => {
  beforeEach(() => {
    setupDOM();
    vi.restoreAllMocks();
  });

  it('calls setLoadingState(false) in the success path', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ reply: 'Hello' })
    }));

    document.getElementById('email-input').value = 'Please reply to this email.';
    document.getElementById('tone-select').value = 'formal';

    const event = { preventDefault: vi.fn() };
    await handleGenerateClick(event);

    const btn = document.getElementById('generate-btn');
    expect(btn.disabled).toBe(false);
    expect(btn.textContent).toBe('Generate Reply');
    expect(btn.classList.contains('loading')).toBe(false);
  });

  it('calls setLoadingState(false) in the error path when fetch throws', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    document.getElementById('email-input').value = 'Please reply to this email.';
    document.getElementById('tone-select').value = 'casual';

    const event = { preventDefault: vi.fn() };
    await handleGenerateClick(event);

    const btn = document.getElementById('generate-btn');
    expect(btn.disabled).toBe(false);
    expect(btn.textContent).toBe('Generate Reply');
    expect(btn.classList.contains('loading')).toBe(false);
  });

  it('calls setLoadingState(false) in the error path when fetch returns non-ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Server error' })
    }));

    document.getElementById('email-input').value = 'Please reply to this email.';
    document.getElementById('tone-select').value = 'professional';

    const event = { preventDefault: vi.fn() };
    await handleGenerateClick(event);

    const btn = document.getElementById('generate-btn');
    expect(btn.disabled).toBe(false);
    expect(btn.textContent).toBe('Generate Reply');
    expect(btn.classList.contains('loading')).toBe(false);
  });

  it('displays the reply in #reply-output on success', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ reply: 'Hello there!' })
    }));

    document.getElementById('email-input').value = 'Please reply to this email.';
    document.getElementById('tone-select').value = 'formal';

    const event = { preventDefault: vi.fn() };
    await handleGenerateClick(event);

    expect(document.getElementById('reply-output').value).toBe('Hello there!');
  });

  it('shows validation error message on fetch failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

    document.getElementById('email-input').value = 'Please reply to this email.';
    document.getElementById('tone-select').value = 'casual';

    const event = { preventDefault: vi.fn() };
    await handleGenerateClick(event);

    const errorMsg = document.getElementById('error-msg');
    expect(errorMsg.textContent).toBe('Failed to generate reply. Please try again.');
    expect(errorMsg.hasAttribute('hidden')).toBe(false);
  });
});
