# Requirements Document

## Introduction

Phase 2 of the AI Email Reply Generator wires the existing Phase 1 frontend to a live AI backend. The Flask stub is upgraded to a real `/generate-reply` endpoint that validates inputs, constructs a prompt, calls the Gemini API, and returns the generated reply as JSON. The frontend `script.js` is updated to send a `fetch` request, manage a loading state, and inject the result into the reply output area. Secrets are managed via `python-dotenv`, cross-origin requests are enabled via `Flask-CORS`, and structured error handling is applied on both sides.

## Glossary

- **Flask_App**: The Python Flask web application defined in `backend/app.py`
- **Endpoint**: The `/generate-reply` POST route handler within Flask_App
- **Prompt_Builder**: The `build_prompt(email_text, tone)` pure function that constructs the Gemini prompt string
- **Gemini_SDK**: The `google-generativeai` Python library used to call the Gemini API
- **CORS_Config**: The `Flask-CORS` configuration applied to Flask_App
- **Frontend**: The browser-side JavaScript in `frontend/script.js`
- **Loading_State**: The visual and interactive state of the generate button during an in-flight request
- **GenerateRequest**: The JSON body `{ email_text: str, tone: str }` sent to the Endpoint
- **GenerateResponse**: The JSON body `{ reply: str }` or `{ error: str }` returned by the Endpoint

---

## Requirements

### Requirement 1: Environment Configuration

**User Story:** As a developer, I want the application to load the Gemini API key from a `.env` file at startup, so that secrets are never hard-coded in source code.

#### Acceptance Criteria

1. WHEN Flask_App starts, THE Flask_App SHALL load `GEMINI_API_KEY` from the `.env` file using `python-dotenv` before accepting any requests.
2. IF `GEMINI_API_KEY` is absent or empty after loading, THEN THE Flask_App SHALL raise a startup error and refuse to serve requests.
3. THE Flask_App SHALL configure the Gemini_SDK with the loaded `GEMINI_API_KEY` at module initialisation time.

---

### Requirement 2: POST /generate-reply Endpoint — Input Validation

**User Story:** As a frontend developer, I want the backend to validate all incoming fields and return descriptive errors, so that malformed requests are rejected before reaching the AI layer.

#### Acceptance Criteria

1. WHEN a POST request is received at `/generate-reply` with a missing or malformed JSON body, THE Endpoint SHALL return HTTP 400 with a JSON body containing an `error` key.
2. WHEN a POST request is received where `email_text` is absent or empty after stripping whitespace, THE Endpoint SHALL return HTTP 400 with a JSON body containing an `error` key.
3. WHEN a POST request is received where `tone` is not one of `"formal"`, `"casual"`, or `"professional"`, THE Endpoint SHALL return HTTP 400 with a JSON body containing an `error` key.

---

### Requirement 3: POST /generate-reply Endpoint — AI Integration

**User Story:** As a user, I want the backend to call the Gemini API with my email and chosen tone, so that I receive a contextually appropriate AI-generated reply.

#### Acceptance Criteria

1. WHEN a POST request is received with a non-empty `email_text` and a valid `tone`, THE Endpoint SHALL invoke the Gemini_SDK with a prompt constructed by Prompt_Builder and return HTTP 200 with a JSON body containing a `reply` key holding the generated text.
2. IF the Gemini_SDK raises any exception during content generation, THEN THE Endpoint SHALL return HTTP 500 with a JSON body containing an `error` key and SHALL NOT allow the exception to propagate to the WSGI layer.

---

### Requirement 4: Prompt Construction

**User Story:** As a developer, I want prompt construction to be isolated in a pure function, so that it is independently testable and free of side effects.

#### Acceptance Criteria

1. THE Prompt_Builder SHALL accept `email_text` and `tone` as inputs and return a single string that contains both values interpolated into the prompt template.
2. THE Prompt_Builder SHALL be deterministic: for any fixed `(email_text, tone)` pair, repeated calls SHALL return an identical string with no observable side effects.

---

### Requirement 5: CORS Configuration

**User Story:** As a frontend developer, I want the Flask backend to allow cross-origin requests during local development, so that the browser can call the API without CORS errors.

#### Acceptance Criteria

1. WHEN Flask_App starts, THE CORS_Config SHALL apply `Access-Control-Allow-Origin` headers to all responses served by Flask_App.
2. THE CORS_Config SHALL permit preflight requests that include `Content-Type: application/json`.

---

### Requirement 6: Frontend Fetch Integration

**User Story:** As a user, I want the generate button to send my email and tone to the backend and display the reply, so that I can get an AI-generated response without leaving the page.

#### Acceptance Criteria

1. WHEN the generate button is clicked with a non-empty email and a valid tone, THE Frontend SHALL send a POST request to `/generate-reply` with a JSON body containing `email_text` and `tone`.
2. WHEN the generate button is clicked, THE Frontend SHALL call `setLoadingState(true)` before initiating the fetch request.
3. WHEN the fetch request completes — whether successfully or with an error — THE Frontend SHALL call `setLoadingState(false)` before returning control.
4. WHEN the fetch response is HTTP 200 with `{ reply: R }`, THE Frontend SHALL call `displayReply(R)` and set the `#reply-output` textarea value to `R`.
5. IF the fetch response is non-2xx or a network error occurs, THEN THE Frontend SHALL call `showValidationError` with a descriptive message and SHALL call `setLoadingState(false)`.

---

### Requirement 7: Loading State Management

**User Story:** As a user, I want the generate button to be disabled and show a loading indicator while a request is in flight, so that I cannot accidentally submit duplicate requests.

#### Acceptance Criteria

1. WHEN `setLoadingState(true)` is called, THE Loading_State SHALL disable the generate button, set its text content to `"Generating..."`, and add the CSS class `loading` to the button element.
2. WHEN `setLoadingState(false)` is called, THE Loading_State SHALL enable the generate button, set its text content to `"Generate Reply"`, and remove the CSS class `loading` from the button element.
3. WHILE a fetch request is in flight, THE Frontend SHALL keep the generate button disabled to prevent duplicate submissions.
