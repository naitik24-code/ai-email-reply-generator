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

// Task 4.6 — Display the generated reply
function displayReply(replyText) {
  document.getElementById('reply-output').value = replyText;
}

// Task 5.1 — Toggle loading state on the generate button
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

// Task 5.3 — Async fetch wrapper for /generate-reply
const BACKEND_URL = 'http://127.0.0.1:5000';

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

// Task 5.4 — Handle generate button click (async)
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
    console.error('Generate reply error:', error);
    showValidationError(`Failed to generate reply: ${error.message}`);
  } finally {
    setLoadingState(false);
  }
}

// Wire click listener after DOM is ready
document.addEventListener('DOMContentLoaded', function () {
  document.getElementById('generate-btn').addEventListener('click', handleGenerateClick);
});
