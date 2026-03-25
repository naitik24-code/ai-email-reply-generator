# Implementation Plan: AI Email Reply Generator — Phase 1

## Overview

Build the static frontend (HTML/CSS/JS) and Flask backend stub for the AI Email Reply Generator. Phase 1 covers project scaffolding, UI components, input validation logic, and the `/api/generate` endpoint stub — no live AI calls.

## Tasks

- [x] 1. Scaffold project structure
  - Create `frontend/` and `backend/` directories with placeholder files
  - Add `frontend/index.html`, `frontend/style.css`, `frontend/script.js`, and `backend/app.py`
  - _Requirements: 1.1, 2.1, 3.1, 7.1, 8.1_

- [x] 2. Build HTML UI (`frontend/index.html`)
  - [x] 2.1 Implement form markup
    - Add `<textarea id="email-input">` with placeholder text
    - Add `<select id="tone-select">` with exactly three options: `formal`, `casual`, `professional`; default to `professional`
    - Add `<button id="generate-btn">Generate Reply</button>`
    - Add `<textarea id="reply-output" readonly>` with placeholder text, visually distinct from input
    - Add an inline error display element (e.g. `<p id="error-msg">`)
    - Load `style.css` and `script.js` (with `defer`) from the same `frontend/` directory
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 3.1, 5.1, 7.1, 7.2, 7.4_

- [x] 3. Style the UI (`frontend/style.css`)
  - [x] 3.1 Implement responsive, centered layout
    - Center the form container on the page using flexbox or CSS grid
    - Ensure layout is usable on both desktop and mobile viewports
    - Apply high-contrast text styling to `#email-input` and `#reply-output`
    - Style `#reply-output` to be visually distinct from `#email-input` (e.g. different background)
    - Style `#error-msg` to be visible and clearly an error (e.g. red text, hidden by default)
    - Style `#generate-btn` with a professional appearance and a disabled/loading state class
    - _Requirements: 1.4, 3.4, 7.4_

- [x] 4. Implement JavaScript logic (`frontend/script.js`)
  - [x] 4.1 Implement `validateInputs(emailText, tone)`
    - Return `false` when `emailText` is empty or whitespace-only
    - Return `false` when `tone` is not in `['formal', 'casual', 'professional']`
    - Return `true` when both fields are valid
    - Pure function — no side effects
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [x] 4.2 Write property test for `validateInputs` — Property 1: Whitespace-only email is always invalid
    - **Property 1: Whitespace-only email is always invalid**
    - Use fast-check `fc.string()` filtered to strings where `s.trim() === ''`
    - Assert `validateInputs(s, 'formal')` returns `false` for all such strings
    - **Validates: Requirements 4.1, 4.2**

  - [x] 4.3 Write property test for `validateInputs` — Property 2: Invalid tone is always rejected
    - **Property 2: Invalid tone is always rejected**
    - Use fast-check `fc.string()` filtered to strings not in the allowed tone set
    - Assert `validateInputs('some email', t)` returns `false` for all such strings
    - **Validates: Requirements 4.3**

  - [x] 4.4 Write property test for `validateInputs` — Property 3: Valid inputs always pass
    - **Property 3: Valid inputs always pass validation**
    - Use fast-check `fc.string({ minLength: 1 })` for email and `fc.constantFrom('formal', 'casual', 'professional')` for tone
    - Assert `validateInputs(emailText, tone)` returns `true` for all such pairs
    - **Validates: Requirements 4.4**

  - [x] 4.5 Implement `showValidationError(message)` and `clearValidationError()`
    - `showValidationError` sets `#error-msg` text content and makes it visible
    - `clearValidationError` hides `#error-msg`
    - _Requirements: 5.1, 5.4_

  - [x] 4.6 Implement `displayReply(replyText)`
    - Sets `#reply-output` value to exactly `replyText`
    - _Requirements: 7.3_

  - [x] 4.7 Implement `handleGenerateClick(event)`
    - Call `event.preventDefault()`
    - Read and trim `#email-input` value; read `#tone-select` value
    - Call `validateInputs`; on failure call `showValidationError` and return early (no console log)
    - On success: clear error, construct `FormPayload { emailText, tone }`, log exactly one object to console
    - Wire button click listener inside a `DOMContentLoaded` listener (or use `defer`)
    - _Requirements: 5.2, 5.3, 6.1, 6.2, 6.3, 6.4_

- [x] 5. Checkpoint — Verify frontend pipeline
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Implement Flask backend stub (`backend/app.py`)
  - [x] 6.1 Create `/api/generate` POST endpoint
    - Parse JSON body; extract `emailText` (default `''`) and `tone` (default `'professional'`)
    - Return `jsonify({'reply': ''})` with HTTP 200 for valid requests
    - Return HTTP 400 for missing or malformed JSON body
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

  - [x] 6.2 Write unit tests for Flask stub
    - POST valid JSON → assert 200 and `reply` key present in response
    - POST missing body → assert 400 response
    - POST body missing `emailText` → assert defaults applied and 200 returned
    - _Requirements: 8.2, 8.3, 8.4, 8.5, 8.6_

- [x] 7. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Property tests (4.2, 4.3, 4.4) use [fast-check](https://github.com/dubzzz/fast-check) and should live in `frontend/tests/validateInputs.test.js`
- Each task references specific requirements for traceability
- No AI calls are made in Phase 1 — the backend stub returns an empty `reply` string
