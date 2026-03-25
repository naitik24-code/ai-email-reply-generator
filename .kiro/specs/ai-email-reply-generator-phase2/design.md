# Design Document: AI Email Reply Generator — Phase 2: AI & Backend Integration

## Overview

Phase 2 wires the existing Phase 1 frontend to a live AI backend. The Flask stub at `backend/app.py` is upgraded to a real `/generate-reply` endpoint that accepts an email and tone, constructs a prompt, calls the Gemini API, and returns the generated reply. The frontend `script.js` is updated to send a `fetch` request, manage a loading state, and inject the result into the reply output area.

The system uses `python-dotenv` to load the Gemini API key from a `.env` file, `Flask-CORS` to allow cross-origin requests during development, and structured error handling on both the backend (try/except) and frontend (fetch error path) to surface failures gracefully.

The language used throughout this document is Python (backend) and JavaScript (frontend), matching the existing Phase 1 codebase.

## Architecture

```mermaid
graph TD
    A[Browser - index.html] --> B[script.js]
    B -->|POST /generate-reply| C[Flask - app.py]
    C --> D[python-dotenv - .env]
    C --> E[Gemini SDK - google-generativeai]
    E -->|generateContent| F[Gemini API]
    F -->|reply text| E
    E --> C
    C -->|JSON reply| B
    B --> G[#reply-output textarea]
```

## Sequence Diagrams

### Happy Path — Generate Reply

```mermaid
sequenceDiagram
    participant U as User
    participant JS as script.js
    participant FL as Flask /generate-reply
    participant GM as Gemini API

    U->>JS: Clicks "Generate Reply"
    JS->>JS: validateInputs(emailText, tone)
    JS->>JS: setLoadingState(true)
    JS->>FL: POST { email_text, tone }
    FL->>FL: validate + sanitize fields
    FL->>GM: model.generate_content(prompt)
    GM-->>FL: generated reply text
    FL-->>JS: { reply: "..." }
    JS->>JS: setLoadingState(false)
    JS->>JS: displayReply(reply)
    JS->>U: Reply visible in #reply-output
```

### Error Path — API Failure

```mermaid
sequenceDiagram
    participant JS as script.js
    participant FL as Flask /generate-reply
    participant GM as Gemini API

    JS->>FL: POST { email_text, tone }
    FL->>GM: model.generate_content(prompt)
    GM-->>FL: Timeout / Auth Error
    FL->>FL: except Exception as e
    FL-->>JS: { error: "..." } 500
    JS->>JS: setLoadingState(false)
    JS->>JS: showValidationError(message)
```

## Components and Interfaces

### Component 1: Flask `/generate-reply` Endpoint

**Purpose**: Accepts email text and tone, constructs a Gemini prompt, returns the AI-generated reply.

**Interface**:
```python
@app.route('/generate-reply', methods=['POST'])
def generate_reply() -> Response:
    # Request body: { "email_text": str, "tone": str }
    # Success:      200 { "reply": str }
    # Client error: 400 { "error": str }
    # Server error: 500 { "error": str }
```

**Responsibilities**:
- Parse and validate `email_text` and `tone` from JSON body
- Build the system prompt string
- Call Gemini SDK and return the reply text
- Catch and surface API errors with a 500 response

### Component 2: Gemini SDK Integration

**Purpose**: Wraps `google-generativeai` to send prompts and receive completions.

**Interface**:
```python
import google.generativeai as genai

genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-pro')

response = model.generate_content(prompt)
reply_text: str = response.text
```

**Responsibilities**:
- Configure the SDK with the API key loaded from `.env`
- Construct the full prompt string
- Return raw text from the response object

### Component 3: Environment Configuration

**Purpose**: Loads secrets from `.env` so the API key is never hard-coded.

**Interface**:
```python
from dotenv import load_dotenv
import os

load_dotenv()
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
```

**Responsibilities**:
- Load `.env` at application startup
- Expose `GEMINI_API_KEY` as an environment variable
- Fail fast if the key is missing (raise at startup, not at request time)

### Component 4: Flask-CORS Configuration

**Purpose**: Allows the browser frontend to call the Flask backend during local development.

**Interface**:
```python
from flask_cors import CORS
CORS(app)
```

**Responsibilities**:
- Add `Access-Control-Allow-Origin` headers to all responses
- Permit `Content-Type: application/json` preflight requests

### Component 5: Frontend Fetch Integration (`script.js`)

**Purpose**: Sends the validated form payload to the backend and handles the response lifecycle.

**Interface**:
```javascript
async function generateReply(emailText, tone) {
  // Returns: { reply: string } | { error: string }
}

function setLoadingState(isLoading) {
  // Toggles button disabled state and label text
}
```

**Responsibilities**:
- POST `{ email_text, tone }` to `/generate-reply`
- Manage button loading state (disable + label change)
- Call `displayReply()` on success
- Call `showValidationError()` on failure

## Data Models

### Model 1: GenerateRequest (Backend — incoming)

```python
# Expected JSON body on POST /generate-reply
{
    "email_text": str,   # non-empty, the original email
    "tone": str          # one of: "formal", "casual", "professional"
}
```

**Validation Rules**:
- `email_text` must be present and non-empty after stripping
- `tone` must be one of the three allowed values
- Missing or malformed JSON → 400 response

### Model 2: GenerateResponse (Backend — outgoing)

```python
# Success
{ "reply": str }

# Error
{ "error": str }
```

### Model 3: FetchPayload (Frontend — outgoing)

```javascript
// Sent as JSON body to /generate-reply
{
  email_text: string,  // trimmed, non-empty
  tone: string         // "formal" | "casual" | "professional"
}
```

### Model 4: PromptTemplate

```python
PROMPT_TEMPLATE = (
    "You are an expert email assistant. "
    "Generate a highly effective {tone} reply to the following email: {email_text}. "
    "Ensure the output is only the reply text itself."
)
```

## Algorithmic Pseudocode

### Backend: generate_reply() Algorithm

```python
ALGORITHM generate_reply()
INPUT:  HTTP POST request with JSON body { email_text, tone }
OUTPUT: HTTP JSON response { reply } or { error }

BEGIN
  data = request.get_json(silent=True)

  IF data is None THEN
    RETURN jsonify({ "error": "Invalid JSON" }), 400
  END IF

  email_text = data.get("email_text", "").strip()
  tone       = data.get("tone", "").strip()

  IF email_text = "" THEN
    RETURN jsonify({ "error": "email_text is required" }), 400
  END IF

  IF tone NOT IN ["formal", "casual", "professional"] THEN
    RETURN jsonify({ "error": "Invalid tone value" }), 400
  END IF

  prompt = build_prompt(email_text, tone)

  TRY
    response  = model.generate_content(prompt)
    reply_text = response.text
    RETURN jsonify({ "reply": reply_text }), 200
  EXCEPT Exception as e
    RETURN jsonify({ "error": str(e) }), 500
  END TRY
END
```

**Preconditions**:
- `GEMINI_API_KEY` is loaded and non-empty at startup
- `model` is a configured `GenerativeModel` instance

**Postconditions**:
- On success: response body contains `reply` key with non-empty string
- On client error: 400 with descriptive `error` key
- On API error: 500 with `error` key; no unhandled exception propagates

**Loop Invariants**: N/A

### Backend: build_prompt() Algorithm

```python
ALGORITHM build_prompt(email_text, tone)
INPUT:  email_text: str, tone: str
OUTPUT: prompt: str

BEGIN
  RETURN PROMPT_TEMPLATE.format(tone=tone, email_text=email_text)
END
```

**Preconditions**:
- `email_text` is non-empty
- `tone` is one of the three allowed values

**Postconditions**:
- Returns a single string containing both values interpolated into the template
- No side effects

### Frontend: generateReply() Algorithm

```javascript
ALGORITHM generateReply(emailText, tone)
INPUT:  emailText: string, tone: string
OUTPUT: Promise<{ reply: string } | { error: string }>

BEGIN
  response = await fetch("/generate-reply", {
    method:  "POST",
    headers: { "Content-Type": "application/json" },
    body:    JSON.stringify({ email_text: emailText, tone: tone })
  })

  IF response.ok = false THEN
    errorData = await response.json()
    THROW Error(errorData.error OR "Request failed")
  END IF

  data = await response.json()
  RETURN data
END
```

**Preconditions**:
- `emailText` is non-empty and trimmed
- `tone` is a valid value
- Flask server is running and reachable

**Postconditions**:
- On success: resolves with `{ reply: string }`
- On HTTP error: rejects with descriptive error message
- On network error: rejects with fetch network error

### Frontend: handleGenerateClick() Updated Algorithm

```javascript
ALGORITHM handleGenerateClick(event)
INPUT:  DOM click event
OUTPUT: side-effects (loading state, reply display, error display)

BEGIN
  event.preventDefault()

  emailText = document.getElementById("email-input").value.trim()
  tone      = document.getElementById("tone-select").value

  IF validateInputs(emailText, tone) = false THEN
    showValidationError("Please paste an email before generating a reply.")
    RETURN
  END IF

  clearValidationError()
  setLoadingState(true)

  TRY
    data = await generateReply(emailText, tone)
    displayReply(data.reply)
  CATCH error
    showValidationError("Failed to generate reply. Please try again.")
  FINALLY
    setLoadingState(false)
  END TRY
END
```

**Preconditions**:
- DOM is fully loaded
- All required element IDs exist in the document

**Postconditions**:
- On success: `#reply-output` contains the generated reply; button re-enabled
- On failure: error message shown; button re-enabled
- Loading state is always cleared in the `finally` block

### Frontend: setLoadingState() Algorithm

```javascript
ALGORITHM setLoadingState(isLoading)
INPUT:  isLoading: boolean
OUTPUT: side-effects (button DOM mutations)

BEGIN
  btn = document.getElementById("generate-btn")

  IF isLoading = true THEN
    btn.disabled    = true
    btn.textContent = "Generating..."
    btn.classList.add("loading")
  ELSE
    btn.disabled    = false
    btn.textContent = "Generate Reply"
    btn.classList.remove("loading")
  END IF
END
```

**Preconditions**:
- `#generate-btn` exists in the DOM

**Postconditions**:
- `isLoading = true`: button is disabled, shows "Generating...", has `.loading` class
- `isLoading = false`: button is enabled, shows "Generate Reply", `.loading` class removed

## Key Functions with Formal Specifications

### `generate_reply()` — Flask route handler

```python
@app.route('/generate-reply', methods=['POST'])
def generate_reply() -> Response:
```

**Preconditions**:
- Request `Content-Type` is `application/json`
- `GEMINI_API_KEY` env var is set and valid
- `model` is initialized at module level

**Postconditions**:
- Returns 200 + `{ reply: str }` when Gemini responds successfully
- Returns 400 + `{ error: str }` for missing/invalid fields
- Returns 500 + `{ error: str }` for any Gemini SDK exception
- Never raises an unhandled exception

### `build_prompt(email_text, tone)` — pure function

```python
def build_prompt(email_text: str, tone: str) -> str:
```

**Preconditions**:
- `email_text` is a non-empty string
- `tone` ∈ `{"formal", "casual", "professional"}`

**Postconditions**:
- Returns a string containing both `tone` and `email_text` interpolated into the template
- Pure — no side effects, no I/O

### `generateReply(emailText, tone)` — async fetch wrapper

```javascript
async function generateReply(emailText, tone)
```

**Preconditions**:
- `emailText` is non-empty string
- `tone` is valid string
- Network is available

**Postconditions**:
- Resolves with `{ reply: string }` on HTTP 200
- Rejects with `Error` on non-2xx response or network failure

### `setLoadingState(isLoading)` — pure DOM mutation

```javascript
function setLoadingState(isLoading)
```

**Preconditions**:
- `#generate-btn` exists in DOM

**Postconditions**:
- `isLoading === true` → button disabled, text = "Generating...", class `.loading` added
- `isLoading === false` → button enabled, text = "Generate Reply", class `.loading` removed

## Example Usage

```python
# backend/app.py — startup sequence
from dotenv import load_dotenv
import os
import google.generativeai as genai
from flask import Flask, request, jsonify
from flask_cors import CORS

load_dotenv()

app = Flask(__name__)
CORS(app)

genai.configure(api_key=os.getenv('GEMINI_API_KEY'))
model = genai.GenerativeModel('gemini-pro')

@app.route('/generate-reply', methods=['POST'])
def generate_reply():
    data = request.get_json(silent=True)
    if not data:
        return jsonify({'error': 'Invalid JSON'}), 400

    email_text = data.get('email_text', '').strip()
    tone = data.get('tone', '').strip()

    if not email_text:
        return jsonify({'error': 'email_text is required'}), 400
    if tone not in ('formal', 'casual', 'professional'):
        return jsonify({'error': 'Invalid tone value'}), 400

    prompt = build_prompt(email_text, tone)

    try:
        response = model.generate_content(prompt)
        return jsonify({'reply': response.text}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500
```

```javascript
// frontend/script.js — updated handleGenerateClick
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
    const res = await fetch('/generate-reply', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email_text: emailText, tone })
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Request failed');
    }

    const data = await res.json();
    displayReply(data.reply);
  } catch (err) {
    showValidationError('Failed to generate reply. Please try again.');
  } finally {
    setLoadingState(false);
  }
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Empty email_text always returns 400

*For any* POST request to `/generate-reply` where `email_text` is absent or composed entirely of whitespace, the response status is 400 and the body contains an `error` key.

**Validates: Requirements 2.2**

### Property 2: Invalid tone always returns 400

*For any* POST request where `tone` is not in `{"formal", "casual", "professional"}`, the response status is 400 and the body contains an `error` key.

**Validates: Requirements 2.3**

### Property 3: Valid request always returns reply key

*For any* POST request with non-empty `email_text` and valid `tone`, when the Gemini API responds successfully, the response status is 200 and the body contains a `reply` key with a non-empty string.

**Validates: Requirements 3.1**

### Property 4: API exceptions never propagate unhandled

*For any* Gemini SDK exception (timeout, auth error, rate limit), the endpoint returns a 500 response with an `error` key — no unhandled exception reaches the WSGI layer.

**Validates: Requirements 3.2**

### Property 5: Loading state is always cleared

*For any* invocation of `handleGenerateClick`, regardless of whether the fetch succeeds or fails, `setLoadingState(false)` is called before the function returns.

**Validates: Requirements 6.3, 6.5**

### Property 6: Reply output reflects exactly the API response

*For any* successful API response `{ reply: R }`, calling `displayReply(R)` sets `#reply-output.value === R`.

**Validates: Requirements 6.4**

### Property 7: build_prompt is deterministic and contains both inputs

*For any* non-empty `email_text` and valid `tone`, `build_prompt(email_text, tone)` always returns the same string containing both `email_text` and `tone`, with no observable side effects.

**Validates: Requirements 4.1, 4.2**

### Property 8: Loading state round-trip

*For any* DOM state, calling `setLoadingState(true)` followed by `setLoadingState(false)` leaves the button enabled, with text `"Generate Reply"`, and without the `.loading` class.

**Validates: Requirements 7.1, 7.2**

## Error Handling

### Error Scenario 1: Missing or malformed JSON body

**Condition**: Client sends a request with no body or invalid JSON
**Response**: 400 `{ "error": "Invalid JSON" }`
**Recovery**: Client corrects the request format

### Error Scenario 2: Empty email_text

**Condition**: `email_text` field is absent or empty after stripping
**Response**: 400 `{ "error": "email_text is required" }`
**Recovery**: Client provides a non-empty email text

### Error Scenario 3: Invalid tone value

**Condition**: `tone` is not one of the three allowed values
**Response**: 400 `{ "error": "Invalid tone value" }`
**Recovery**: Client sends a valid tone string

### Error Scenario 4: Gemini API authentication failure

**Condition**: `GEMINI_API_KEY` is invalid or expired
**Response**: 500 `{ "error": "<SDK error message>" }`
**Recovery**: Update `.env` with a valid API key and restart the server

### Error Scenario 5: Gemini API timeout

**Condition**: Gemini API does not respond within the SDK timeout window
**Response**: 500 `{ "error": "<timeout message>" }`
**Recovery**: Frontend shows error message; user can retry

### Error Scenario 6: Network failure on frontend

**Condition**: `fetch` call fails due to network error (server unreachable)
**Response**: `catch` block fires; `showValidationError` displays message
**Recovery**: User retries once the server is available

### Error Scenario 7: Missing GEMINI_API_KEY at startup

**Condition**: `.env` file is absent or `GEMINI_API_KEY` is not set
**Response**: `genai.configure(api_key=None)` — SDK will raise on first call
**Recovery**: Create `.env` with a valid key and restart; consider adding a startup assertion

## Testing Strategy

### Unit Testing Approach

**Backend**:
- `build_prompt(email_text, tone)` → assert correct string interpolation for all three tones
- `generate_reply()` with mocked `model.generate_content` → assert 200 + reply key
- `generate_reply()` with missing fields → assert 400 responses
- `generate_reply()` with `model.generate_content` raising `Exception` → assert 500

**Frontend**:
- `setLoadingState(true)` → assert button disabled, text = "Generating...", `.loading` class present
- `setLoadingState(false)` → assert button enabled, text = "Generate Reply", `.loading` class absent
- `generateReply()` with mocked `fetch` returning 200 → assert resolves with reply
- `generateReply()` with mocked `fetch` returning 500 → assert rejects with error

### Property-Based Testing Approach

**Property Test Library**: hypothesis (Python backend), fast-check (JavaScript frontend)

- For any non-empty string `s` and valid tone `t`, `build_prompt(s, t)` contains both `s` and `t`
- For any string `s` where `s.strip() == ""`, `generate_reply()` returns 400
- For any string `t` not in the allowed set, `generate_reply()` returns 400
- For any boolean `b`, calling `setLoadingState(b)` followed by `setLoadingState(!b)` leaves the button in its original state

### Integration Testing Approach

- Start Flask dev server; POST valid payload → assert 200 + non-empty `reply`
- POST with missing `email_text` → assert 400
- POST with invalid `tone` → assert 400
- Simulate button click in browser with valid inputs → assert `#reply-output` is populated and button is re-enabled

## Performance Considerations

- Gemini API latency is typically 1–5 seconds; the loading state prevents duplicate submissions
- No streaming is implemented in Phase 2; the full reply is returned in one response
- For future phases, consider streaming the response to improve perceived performance

## Security Considerations

- `GEMINI_API_KEY` is loaded from `.env` and never hard-coded or committed to version control
- `.env` must be added to `.gitignore`
- `email_text` is passed directly into the prompt; in production, consider length limits and sanitization to mitigate prompt injection
- `Flask-CORS` is configured permissively (`CORS(app)`) for development; restrict to specific origins before deploying to production
- Server-side validation of `email_text` and `tone` prevents malformed data from reaching the AI SDK

## Dependencies

- **Backend**: `flask`, `flask-cors`, `python-dotenv`, `google-generativeai`
- **Frontend**: Vanilla JavaScript (ES2017+ async/await) — no new dependencies
- **Dev**: `pytest`, `pytest-mock` for backend unit tests; `hypothesis` for property-based tests
- **Environment**: `.env` file with `GEMINI_API_KEY=<your-key>`
