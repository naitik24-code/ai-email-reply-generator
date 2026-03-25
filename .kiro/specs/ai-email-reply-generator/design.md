# Design Document: AI Email Reply Generator — Phase 1: UI & Input System

## Overview

Phase 1 establishes the frontend UI and input capture system for the AI Email Reply Generator. The goal is to build a clean, responsive web interface that collects the original email text and desired tone, then wires up the JavaScript logic to capture and validate those inputs before the AI backend is connected in a later phase.

The system is split into a static frontend (HTML/CSS/JS) and a Flask backend stub. Phase 1 focuses entirely on the frontend layer and the Flask boilerplate, with no live AI calls yet — the JS layer logs captured values to the console to verify the form pipeline is working correctly.

## Architecture

```mermaid
graph TD
    A[Browser - index.html] --> B[style.css]
    A --> C[script.js]
    C --> D[Form Input Capture]
    D --> E[Console Log - Phase 1]
    D --> F[Future: POST /api/generate]
    F --> G[backend/app.py - Flask]
    G --> H[Future: AI Service]
```

## Sequence Diagrams

### Phase 1 — Form Submission Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as index.html Form
    participant J as script.js
    participant C as Browser Console

    U->>F: Pastes email text into textarea
    U->>F: Selects tone from dropdown
    U->>F: Clicks "Generate Reply"
    F->>J: click event fires
    J->>J: captureInputs()
    J->>J: validateInputs(emailText, tone)
    J->>C: console.log({ emailText, tone })
    J->>F: Show loading state on button (stub)
```

### Future Phase 2 — AI Integration Flow

```mermaid
sequenceDiagram
    participant J as script.js
    participant B as Flask /api/generate
    participant AI as AI Service

    J->>B: POST { emailText, tone }
    B->>AI: prompt(emailText, tone)
    AI-->>B: generatedReply
    B-->>J: { reply: string }
    J->>J: displayReply(reply)
```

## Components and Interfaces

### Component 1: Email Input Textarea

**Purpose**: Accepts the raw email text the user wants to reply to.

**Interface**:
```html
<textarea id="email-input" placeholder="Paste the email you want to reply to..."></textarea>
```

**Responsibilities**:
- Accept multi-line text input
- Provide visible placeholder guidance
- Be readable with high-contrast text styling

### Component 2: Tone Selector Dropdown

**Purpose**: Lets the user choose the tone for the generated reply.

**Interface**:
```html
<select id="tone-select">
  <option value="formal">Formal</option>
  <option value="casual">Casual</option>
  <option value="professional">Professional</option>
</select>
```

**Responsibilities**:
- Present exactly three tone options
- Default to a sensible initial selection
- Return a string value on read

### Component 3: Generate Reply Button

**Purpose**: Triggers the input capture and (later) the AI call.

**Interface**:
```html
<button id="generate-btn">Generate Reply</button>
```

**Responsibilities**:
- Fire the click event handler in `script.js`
- Provide visual feedback (loading state) during async operations
- Be disabled while a request is in-flight (Phase 2)

### Component 4: Response Display Area

**Purpose**: Renders the AI-generated reply text.

**Interface**:
```html
<textarea id="reply-output" readonly placeholder="Your generated reply will appear here..."></textarea>
```

**Responsibilities**:
- Display generated reply text (read-only)
- Remain empty/placeholder until a reply is available
- Be visually distinct from the input area

### Component 5: Flask Backend Stub

**Purpose**: Provides the server entry point for Phase 2 AI integration.

**Interface**:
```python
@app.route('/api/generate', methods=['POST'])
def generate_reply():
    data = request.get_json()
    email_text = data.get('emailText', '')
    tone = data.get('tone', 'professional')
    # Phase 2: call AI service here
    return jsonify({'reply': ''})
```

**Responsibilities**:
- Accept POST requests with JSON body
- Parse `emailText` and `tone` fields
- Return a JSON response with a `reply` field

## Data Models

### Model 1: FormPayload

Represents the data captured from the UI before sending to the backend.

```javascript
/**
 * @typedef {Object} FormPayload
 * @property {string} emailText - The raw email text pasted by the user (non-empty)
 * @property {'formal'|'casual'|'professional'} tone - Selected tone
 */
```

**Validation Rules**:
- `emailText` must be a non-empty string after trimming whitespace
- `tone` must be one of the three allowed enum values
- Both fields are required before submission proceeds

### Model 2: APIResponse (Phase 2 contract, defined now)

```javascript
/**
 * @typedef {Object} APIResponse
 * @property {string} reply - The AI-generated reply text
 * @property {string} [error] - Error message if generation failed
 */
```

**Validation Rules**:
- `reply` is a string (may be empty on error)
- `error` is optional; presence indicates failure

## Algorithmic Pseudocode

### Main Input Capture Algorithm

```pascal
PROCEDURE handleGenerateClick(event)
  INPUT: DOM click event
  OUTPUT: side-effect (console.log in Phase 1, API call in Phase 2)

  BEGIN
    event.preventDefault()

    emailText ← document.getElementById("email-input").value.trim()
    tone      ← document.getElementById("tone-select").value

    isValid ← validateInputs(emailText, tone)

    IF isValid = false THEN
      showValidationError("Please paste an email before generating a reply.")
      RETURN
    END IF

    // Phase 1: verify capture
    console.log({ emailText, tone })

    // Phase 2 stub (not active yet)
    // result ← await sendToBackend(emailText, tone)
    // displayReply(result.reply)
  END
END PROCEDURE
```

**Preconditions**:
- DOM is fully loaded
- `email-input` and `tone-select` elements exist in the document

**Postconditions**:
- If valid: `{ emailText, tone }` is logged to console
- If invalid: user sees an error message; no log occurs
- No mutations to DOM reply area in Phase 1

**Loop Invariants**: N/A (no loops in this procedure)

### Validation Algorithm

```pascal
FUNCTION validateInputs(emailText, tone)
  INPUT: emailText: String, tone: String
  OUTPUT: isValid: Boolean

  BEGIN
    ALLOWED_TONES ← ["formal", "casual", "professional"]

    IF emailText = "" OR emailText = null THEN
      RETURN false
    END IF

    IF tone NOT IN ALLOWED_TONES THEN
      RETURN false
    END IF

    RETURN true
  END
END FUNCTION
```

**Preconditions**:
- `emailText` is a string (possibly empty)
- `tone` is a string (possibly invalid)

**Postconditions**:
- Returns `true` if and only if both fields pass validation
- No side effects

**Loop Invariants**: N/A

### Display Reply Algorithm (Phase 2 stub)

```pascal
PROCEDURE displayReply(replyText)
  INPUT: replyText: String
  OUTPUT: side-effect (updates DOM)

  BEGIN
    replyOutput ← document.getElementById("reply-output")
    replyOutput.value ← replyText
  END
END PROCEDURE
```

**Preconditions**:
- `reply-output` element exists in the DOM
- `replyText` is a string

**Postconditions**:
- `reply-output` textarea displays `replyText`

## Key Functions with Formal Specifications

### `handleGenerateClick(event)`

```javascript
function handleGenerateClick(event) { ... }
```

**Preconditions**:
- `event` is a valid DOM MouseEvent
- `#email-input` and `#tone-select` elements are present

**Postconditions**:
- Calls `validateInputs()` with trimmed email text and selected tone
- On valid input: logs `{ emailText, tone }` to console
- On invalid input: calls `showValidationError()` and returns early

### `validateInputs(emailText, tone)`

```javascript
function validateInputs(emailText, tone) { ... }
```

**Preconditions**:
- Both parameters are strings

**Postconditions**:
- Returns `true` iff `emailText.length > 0` and `tone` is in `['formal', 'casual', 'professional']`
- Pure function — no side effects

### `showValidationError(message)`

```javascript
function showValidationError(message) { ... }
```

**Preconditions**:
- `message` is a non-empty string
- A validation error display element exists in the DOM

**Postconditions**:
- Error message is visible to the user
- Error clears on next successful validation or input change

### `displayReply(replyText)` *(Phase 2 stub)*

```javascript
function displayReply(replyText) { ... }
```

**Preconditions**:
- `#reply-output` element exists
- `replyText` is a string

**Postconditions**:
- `#reply-output` value equals `replyText`

## Example Usage

```javascript
// Phase 1 — wiring the button click
document.getElementById('generate-btn').addEventListener('click', handleGenerateClick);

// handleGenerateClick internals (Phase 1 behavior)
function handleGenerateClick(event) {
  const emailText = document.getElementById('email-input').value.trim();
  const tone = document.getElementById('tone-select').value;

  if (!validateInputs(emailText, tone)) {
    showValidationError('Please paste an email before generating a reply.');
    return;
  }

  // Phase 1: confirm capture
  console.log({ emailText, tone });
}

// validateInputs
function validateInputs(emailText, tone) {
  const allowedTones = ['formal', 'casual', 'professional'];
  return emailText.length > 0 && allowedTones.includes(tone);
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Whitespace-only email is always invalid

For any string `s` where `s.trim() === ''`, `validateInputs(s, tone)` returns `false` regardless of the tone value.

**Validates: Requirements 4.1, 4.2**

### Property 2: Invalid tone is always rejected

For any string `t` not in `['formal', 'casual', 'professional']`, `validateInputs(emailText, t)` returns `false` regardless of the email text value.

**Validates: Requirements 4.3**

### Property 3: Valid inputs always pass validation

For any non-empty string `emailText` (after trimming) and any `tone` in `['formal', 'casual', 'professional']`, `validateInputs(emailText, tone)` returns `true`.

**Validates: Requirements 4.4**

### Property 4: Valid submission logs exactly the captured payload

For any valid `(emailText, tone)` pair, invoking `handleGenerateClick` logs exactly one object to the console whose `emailText` equals the trimmed input and whose `tone` equals the selected value.

**Validates: Requirements 6.1, 6.2**

### Property 5: displayReply sets output to exactly the provided string

For any string `replyText`, calling `displayReply(replyText)` sets the `#reply-output` element's value to exactly `replyText`.

**Validates: Requirements 7.3**

### Property 6: Backend always returns a reply key for valid requests

For any valid JSON request body sent to `POST /api/generate`, the response is a JSON object that contains a `reply` key.

**Validates: Requirements 8.2, 8.5**

## Error Handling

### Error Scenario 1: Empty Email Input

**Condition**: User clicks "Generate Reply" without pasting any email text
**Response**: `showValidationError()` displays an inline message; no console log or API call occurs
**Recovery**: User pastes text and clicks again; error message clears

### Error Scenario 2: Invalid Tone Value

**Condition**: `tone-select` returns a value outside the allowed set (e.g., DOM manipulation)
**Response**: `validateInputs` returns `false`; error message shown
**Recovery**: User selects a valid option from the dropdown

### Error Scenario 3: DOM Elements Missing

**Condition**: Script runs before DOM is ready, or element IDs are mismatched
**Response**: `null` reference error in console; button handler fails silently
**Recovery**: Ensure `script.js` is loaded with `defer` attribute or inside `DOMContentLoaded`

## Testing Strategy

### Unit Testing Approach

Test `validateInputs` in isolation with boundary cases:
- Empty string → `false`
- Whitespace-only string → `false` (after trim)
- Valid text + valid tone → `true`
- Valid text + invalid tone → `false`

### Property-Based Testing Approach

**Property Test Library**: fast-check

- For any string `s` where `s.trim() === ''`, `validateInputs(s, 'formal')` returns `false`
- For any string `t` not in the allowed set, `validateInputs('some email', t)` returns `false`
- For any non-empty `emailText` and valid `tone`, `validateInputs` returns `true`

### Integration Testing Approach

- Simulate button click with valid inputs → assert console.log called with correct payload
- Simulate button click with empty textarea → assert error message visible, console.log not called
- Flask stub: POST `{ emailText: 'test', tone: 'formal' }` → assert 200 response with `{ reply: '' }`

## Performance Considerations

Phase 1 has no async operations or heavy computation. All interactions are synchronous DOM reads. No performance concerns at this stage.

## Security Considerations

- In Phase 2, `emailText` sent to the backend must be sanitized before being included in AI prompts to prevent prompt injection
- The Flask backend should validate and sanitize all incoming JSON fields server-side
- CORS should be configured on the Flask app to restrict origins in production

## Dependencies

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+) — no framework dependencies
- **Backend**: Python 3.x, Flask
- **Phase 2 (future)**: OpenAI API or equivalent AI service SDK
