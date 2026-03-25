# Implementation Plan: AI Email Reply Generator — Phase 2

## Overview

Upgrade the Phase 1 stub into a fully functional AI-powered email reply generator. The backend gets real Gemini SDK integration with input validation and error handling; the frontend gets async fetch, loading state management, and reply display.

## Tasks

- [x] 1. Create environment and dependency files
  - Create `.env` with `GEMINI_API_KEY=your-api-key-here` placeholder
  - Create `.gitignore` with `.env` entry to prevent secret leakage
  - Create `backend/requirements.txt` listing `flask`, `flask-cors`, `python-dotenv`, `google-generativeai`
  - _Requirements: 1.1, 5.1_

- [x] 2. Upgrade `backend/app.py` with environment loading and CORS
  - [x] 2.1 Add dotenv loading, CORS, and Gemini SDK initialisation
    - Replace the Phase 1 stub imports with `load_dotenv`, `CORS`, and `google.generativeai`
    - Call `load_dotenv()` at module top, then assert `GEMINI_API_KEY` is set before configuring the SDK
    - Apply `CORS(app)` immediately after `app = Flask(__name__)`
    - Initialise `model = genai.GenerativeModel('gemini-pro')` at module level
    - _Requirements: 1.1, 1.2, 1.3, 5.1, 5.2_

  - [x] 2.2 Write property test for startup key assertion (hypothesis)
    - **Property 1: Empty email_text always returns 400**
    - **Property 2: Invalid tone always returns 400**
    - **Validates: Requirements 1.2, 2.2, 2.3**

- [x] 3. Implement `build_prompt()` and `/generate-reply` endpoint
  - [x] 3.1 Implement `build_prompt(email_text, tone)` pure function
    - Define `PROMPT_TEMPLATE` constant string with `{tone}` and `{email_text}` placeholders
    - Implement `build_prompt` to return `PROMPT_TEMPLATE.format(tone=tone, email_text=email_text)`
    - _Requirements: 4.1, 4.2_

  - [x] 3.2 Write property test for `build_prompt` (hypothesis)
    - **Property 7: build_prompt is deterministic and contains both inputs**
    - **Validates: Requirements 4.1, 4.2**
    - Use `hypothesis` strategies to generate arbitrary non-empty strings and valid tones
    - Assert the returned string contains both `email_text` and `tone`
    - Assert repeated calls with the same inputs return identical strings

  - [x] 3.3 Implement `/generate-reply` POST endpoint with validation and AI call
    - Replace the old `/api/generate` stub route with `/generate-reply`
    - Parse JSON body with `request.get_json(silent=True)`; return 400 if `None`
    - Validate `email_text` (non-empty after strip) and `tone` (one of three values); return 400 with `error` key on failure
    - Call `build_prompt(email_text, tone)`, then `model.generate_content(prompt)`
    - Return `jsonify({'reply': response.text}), 200` on success
    - Wrap the SDK call in `try/except Exception as e` and return `jsonify({'error': str(e)}), 500`
    - _Requirements: 2.1, 2.2, 2.3, 3.1, 3.2_

  - [x] 3.4 Write unit tests for `/generate-reply` endpoint (pytest + pytest-mock)
    - Test 400 on missing JSON body
    - Test 400 on empty `email_text`
    - Test 400 on invalid `tone`
    - Test 200 + `reply` key with mocked `model.generate_content`
    - Test 500 + `error` key when `model.generate_content` raises `Exception`
    - _Requirements: 2.1, 2.2, 2.3, 3.1, 3.2_

- [x] 4. Checkpoint — Ensure all backend tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Update `frontend/script.js` with fetch integration and loading state
  - [x] 5.1 Implement `setLoadingState(isLoading)` function
    - Add `setLoadingState` that gets `#generate-btn` and toggles `disabled`, `textContent`, and `.loading` class based on `isLoading`
    - `true` → disabled, text `"Generating..."`, add class `loading`
    - `false` → enabled, text `"Generate Reply"`, remove class `loading`
    - _Requirements: 7.1, 7.2, 7.3_

  - [x] 5.2 Write property test for `setLoadingState` round-trip (fast-check)
    - **Property 8: Loading state round-trip**
    - **Validates: Requirements 7.1, 7.2**
    - Use `fast-check` to assert that `setLoadingState(true)` then `setLoadingState(false)` always leaves the button enabled with text `"Generate Reply"` and no `.loading` class

  - [x] 5.3 Implement `generateReply(emailText, tone)` async fetch wrapper
    - Add `async function generateReply(emailText, tone)` that POSTs `{ email_text, tone }` as JSON to `/generate-reply`
    - If `response.ok` is false, parse the error body and throw `new Error(errorData.error || 'Request failed')`
    - Otherwise parse and return the JSON data
    - _Requirements: 6.1_

  - [x] 5.4 Update `handleGenerateClick` to be async with fetch and loading state
    - Convert `handleGenerateClick` to `async function`
    - After `clearValidationError()`, call `setLoadingState(true)`
    - In a `try` block, `await generateReply(emailText, tone)` and call `displayReply(data.reply)`
    - In the `catch` block, call `showValidationError('Failed to generate reply. Please try again.')`
    - In the `finally` block, call `setLoadingState(false)`
    - _Requirements: 6.2, 6.3, 6.4, 6.5_

  - [x] 5.5 Write unit tests for `generateReply` and `handleGenerateClick` (jest or vitest)
    - Test `generateReply` resolves with `{ reply }` when fetch returns 200
    - Test `generateReply` rejects with error message when fetch returns 500
    - Test `handleGenerateClick` calls `setLoadingState(false)` in both success and error paths
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

- [x] 6. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at the backend/frontend boundary
- Property tests use `hypothesis` (Python) and `fast-check` (JavaScript)
- Unit tests use `pytest` + `pytest-mock` (backend) and `jest`/`vitest` (frontend)
