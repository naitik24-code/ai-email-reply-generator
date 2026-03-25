# Design Document

## Overview

Phase 3 upgrades the AI Email Reply Generator's frontend from a plain textarea output to a polished Draft Window experience. The changes are entirely contained within `frontend/index.html`, `frontend/style.css`, and `frontend/script.js` — no build tools, no frameworks, no new dependencies.

The core changes are:
- Replace `<textarea id="reply-output">` with a `<div id="draft-window">` containing `<div id="draft-content">` and `<div id="skeleton-loader">`
- Add `#copy-btn` and `#clear-btn` in a button row below the Draft Window
- Add CSS keyframe animations (`shimmer`, `fadeIn`) and an `error-border` utility class
- Add JS functions: `copyReply()`, `clearForm()`, `showErrorBorder()`, `removeErrorBorder()`
- Update `displayReply()` to target `#draft-content` with a fade-in trigger
- Update `setLoadingState()` to toggle skeleton visibility

The backend (`backend/app.py`) is unchanged. All existing Phase 1/2 tests remain valid.

---

## Architecture

The application remains a single-page static frontend calling a Flask backend. Phase 3 touches only the presentation layer.

```
┌─────────────────────────────────────────────┐
│                  Browser                    │
│                                             │
│  index.html  ──►  style.css                 │
│       │                                     │
│       └──►  script.js                       │
│              │                              │
│              ├── validateInputs()           │
│              ├── handleGenerateClick()      │
│              ├── generateReply()  ──► Flask │
│              ├── displayReply()   (updated) │
│              ├── setLoadingState()(updated) │
│              ├── copyReply()      (new)     │
│              ├── clearForm()      (new)     │
│              ├── showErrorBorder()(new)     │
│              └── removeErrorBorder()(new)   │
└─────────────────────────────────────────────┘
```

No new files are introduced. The config file already exists at `.kiro/specs/ai-email-reply-generator-phase3/.config.kiro`.

---

## Components and Interfaces

### HTML Structure Changes

Replace the existing `<label for="reply-output">` / `<textarea id="reply-output">` block with:

```html
<div id="draft-window">
  <div id="skeleton-loader" hidden>
    <div class="skeleton-line"></div>
    <div class="skeleton-line skeleton-line--short"></div>
    <div class="skeleton-line"></div>
  </div>
  <div id="draft-content">Your generated reply will appear here...</div>
</div>

<div class="btn-row">
  <button id="copy-btn" type="button">Copy</button>
  <button id="clear-btn" type="button">Clear</button>
</div>
```

The `#draft-content` div holds the placeholder text initially. The `#skeleton-loader` is hidden by default. Both are toggled by JS.

### JavaScript Function Interfaces

#### `copyReply()` (new)
```js
async function copyReply()
```
- Reads `#draft-content` text content
- If empty, returns early without calling clipboard API
- Calls `navigator.clipboard.writeText(text)`
- On success: sets `#copy-btn` text to `"Copied!"`, reverts after 1500 ms
- If `navigator.clipboard` is unavailable: shows inline error on the button

#### `clearForm()` (new)
```js
function clearForm()
```
- Sets `#email-input` value to `""`
- Sets `#draft-content` textContent to placeholder string
- Removes `fade-in` class from `#draft-content` (resets animation)
- Hides `#error-msg`
- Calls `removeErrorBorder()`

#### `showErrorBorder()` (new)
```js
function showErrorBorder()
```
- Adds class `error-border` to `#email-input`

#### `removeErrorBorder()` (new)
```js
function removeErrorBorder()
```
- Removes class `error-border` from `#email-input`

#### `displayReply(replyText)` (updated)
```js
function displayReply(replyText)
```
- Removes `fade-in` class from `#draft-content` (force reflow)
- Sets `#draft-content` textContent to `replyText`
- Re-adds `fade-in` class to trigger animation
- Calls `removeErrorBorder()`

#### `setLoadingState(isLoading)` (updated)
```js
function setLoadingState(isLoading)
```
- Existing button disable/enable logic unchanged
- When `isLoading === true`: sets `#skeleton-loader` `hidden` attribute removed, sets `#draft-content` `hidden` attribute
- When `isLoading === false`: sets `#skeleton-loader` `hidden`, removes `#draft-content` `hidden`

#### `handleGenerateClick(event)` (updated)
```js
async function handleGenerateClick(event)
```
- On validation failure: calls `showErrorBorder()` in addition to existing `showValidationError()`
- On validation success: calls `removeErrorBorder()`
- Wires `#email-input` `input` event listener (once, on DOMContentLoaded) to call `removeErrorBorder()`

---

## Data Models

No new data structures. The existing request/response shape is unchanged:

**Request** (POST `/generate-reply`):
```json
{ "email_text": "string", "tone": "formal|casual|professional" }
```

**Response**:
```json
{ "reply": "string" }
```

The Draft Window state is purely DOM-driven — no JS state object is needed. The presence/absence of the `fade-in` CSS class and the `hidden` HTML attribute on `#skeleton-loader` / `#draft-content` represent all necessary UI state.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: displayReply sets draft content

*For any* non-empty string passed to `displayReply(replyText)`, the `#draft-content` element's text content should equal that string after the call.

**Validates: Requirements 1.4**

---

### Property 2: copyReply writes draft content to clipboard

*For any* non-empty string present in `#draft-content`, clicking `#copy-btn` (or calling `copyReply()`) should invoke `navigator.clipboard.writeText` with exactly that string.

**Validates: Requirements 2.2**

---

### Property 3: copyReply skips clipboard write when draft is empty

*For any* state where `#draft-content` is empty or contains only the placeholder text, calling `copyReply()` should not invoke `navigator.clipboard.writeText`.

**Validates: Requirements 2.5**

---

### Property 4: clearForm resets all mutable UI state

*For any* combination of non-empty `#email-input` value, non-placeholder `#draft-content` text, visible `#error-msg`, and `error-border` class on `#email-input`, calling `clearForm()` should result in: `#email-input` value is `""`, `#draft-content` shows placeholder, `#error-msg` is hidden, and `error-border` class is absent from `#email-input`.

**Validates: Requirements 3.2, 3.3, 3.4**

---

### Property 5: setLoadingState(true) shows skeleton and hides draft content

*For any* call to `setLoadingState(true)`, `#skeleton-loader` should not have the `hidden` attribute and `#draft-content` should have the `hidden` attribute.

**Validates: Requirements 4.1**

---

### Property 6: setLoadingState round-trip restores draft content visibility

*For any* sequence of `setLoadingState(true)` followed by `setLoadingState(false)`, `#skeleton-loader` should have the `hidden` attribute and `#draft-content` should not have the `hidden` attribute.

**Validates: Requirements 4.3**

---

### Property 7: fade-in class lifecycle across clear and display

*For any* state where `displayReply` has been called, the `fade-in` class should be present on `#draft-content`. After `clearForm()` is called, the `fade-in` class should be absent. After a subsequent `displayReply` call, it should be present again.

**Validates: Requirements 5.3**

---

### Property 8: Empty input validation applies error-border and shows error-msg

*For any* whitespace-only or empty value in `#email-input`, triggering `handleGenerateClick` should result in the `error-border` class being present on `#email-input` and `#error-msg` not having the `hidden` attribute.

**Validates: Requirements 6.1, 6.2**

---

### Property 9: Typing into email input removes error-border

*For any* state where `error-border` is present on `#email-input`, dispatching an `input` event on `#email-input` should result in the `error-border` class being absent.

**Validates: Requirements 6.3**

---

### Property 10: Successful reply generation removes error-border

*For any* state where `error-border` is present on `#email-input`, calling `displayReply` with a non-empty string should result in the `error-border` class being absent from `#email-input`.

**Validates: Requirements 6.4**

---

## Error Handling

| Scenario | Handling |
|---|---|
| `navigator.clipboard` unavailable | `copyReply()` catches the missing API and sets `#copy-btn` text to an error string instead of throwing |
| Clipboard write rejected (permission denied) | `copyReply()` catches the rejected promise and displays an inline error on `#copy-btn` |
| `displayReply("")` called with empty string | Guard clause: no-op or show placeholder; does not trigger fade-in |
| `clearForm()` called during in-flight fetch | Safe — only resets DOM state, does not cancel the fetch; `setLoadingState(false)` in the `finally` block will still run |
| `#draft-content` missing from DOM | Defensive null-check in `copyReply()` and `clearForm()` to avoid null-reference errors |

---

## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are used. Unit tests cover specific examples, edge cases, and DOM structure assertions. Property-based tests verify universal behaviors across many generated inputs.

### Unit Tests (Vitest, existing `frontend/tests/` suite)

Focus areas:
- DOM structure: `#draft-window`, `#draft-content`, `#skeleton-loader`, `#copy-btn`, `#clear-btn` exist
- `#skeleton-loader` has at least 2 shimmer line children
- `#draft-window` does not have `contenteditable="true"`
- `#copy-btn` label reverts to original after 1500 ms (mock `setTimeout`)
- `#clear-btn` is not disabled during loading state
- `navigator.clipboard` unavailable path shows error on `#copy-btn`

### Property-Based Tests (fast-check, added to `frontend/tests/`)

Each property test runs a minimum of 100 iterations. Each test is tagged with a comment referencing the design property.

**Tag format:** `// Feature: ai-email-reply-generator-phase3, Property N: <property_text>`

| Property | Test description | Generator |
|---|---|---|
| P1 | `displayReply(s)` sets `#draft-content` text | `fc.string({ minLength: 1 })` |
| P2 | `copyReply()` calls `clipboard.writeText` with draft text | `fc.string({ minLength: 1 })` |
| P3 | `copyReply()` skips clipboard when draft is empty | constant empty string |
| P4 | `clearForm()` resets all state | `fc.record({ email: fc.string(), draft: fc.string() })` |
| P5 | `setLoadingState(true)` shows skeleton, hides draft | no generator needed (deterministic) |
| P6 | `setLoadingState` round-trip restores draft visibility | no generator needed (deterministic) |
| P7 | fade-in class lifecycle | `fc.string({ minLength: 1 })` |
| P8 | empty input → error-border + error-msg | `fc.string().map(s => s.trim() === '' ? s : '   ')` |
| P9 | input event removes error-border | no generator needed (deterministic) |
| P10 | `displayReply` removes error-border | `fc.string({ minLength: 1 })` |

### CSS / Visual

Responsive layout (Requirement 7) and animation timing (Requirements 4.2, 5.1, 5.2) are verified by manual browser testing at 480 px and 768 px breakpoints. These are not automated.
