const BACKEND_URL = 'http://127.0.0.1:5000';
const DRAFT_PLACEHOLDER = 'Your generated reply will appear here...';

// Task 4.1 — Pure validation function, no side effects
function validateInputs(emailText, tone) {
  const allowedTones = ['formal', 'casual', 'professional'];
  return emailText.trim().length > 0 && allowedTones.includes(tone);
}

// Task 4.5 — Validation error display helpers
function showValidationError(message) {
  const errorMsg = document.getElementById('error-msg');
  errorMsg.textContent = message;
  errorMsg.removeAttribute('hidden');
}

function clearValidationError() {
  const errorMsg = document.getElementById('error-msg');
  errorMsg.setAttribute('hidden', '');
}

// Task 3.1 — Error border helpers
function showErrorBorder() {
  document.getElementById('email-input').classList.add('error-border');
}

function removeErrorBorder() {
  document.getElementById('email-input').classList.remove('error-border');
}

// Task 3.2 — Clear form
function clearForm() {
  document.getElementById('email-input').value = '';
  document.getElementById('draft-content').textContent = DRAFT_PLACEHOLDER;
  document.getElementById('draft-content').classList.remove('fade-in');
  clearValidationError();
  removeErrorBorder();
}

// Task 3.3 — Copy reply to clipboard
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

// Task 3.4 — Display the generated reply with fade-in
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

// Task 3.5 — Toggle loading state with skeleton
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

// Task 5.3 — Async fetch wrapper for /generate-reply
async function generateReply(emailText, tone) {
  const response = await fetch(`${BACKEND_URL}/generate-reply`, {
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

// Task 3.6 — Handle generate button click (async)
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
    const data = await generateReply(emailText, tone);
    displayReply(data.reply);
  } catch (error) {
    console.error('Generate reply error:', error);
    showValidationError(`Failed to generate reply: ${error.message}`);
  } finally {
    setLoadingState(false);
  }
}

// Wire event listeners after DOM is ready
document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('generate-btn').addEventListener('click', handleGenerateClick);
  document.getElementById('copy-btn').addEventListener('click', copyReply);
  document.getElementById('clear-btn').addEventListener('click', clearForm);
  document.getElementById('email-input').addEventListener('input', removeErrorBorder);
});
