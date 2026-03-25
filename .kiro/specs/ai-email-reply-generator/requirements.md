# Requirements Document

## Introduction

This document defines the requirements for Phase 1 of the AI Email Reply Generator. The system provides a web-based interface that captures an original email and a desired reply tone, validates those inputs, and prepares the data pipeline for AI-powered reply generation in a future phase. Phase 1 covers the frontend UI (HTML/CSS/JS) and a Flask backend stub — no live AI calls are made yet.

## Glossary

- **System**: The AI Email Reply Generator web application (frontend + backend stub)
- **UI**: The browser-rendered interface composed of `index.html`, `style.css`, and `script.js`
- **Form**: The HTML form containing the email textarea, tone dropdown, and generate button
- **Validator**: The `validateInputs` JavaScript function responsible for checking form field values
- **Handler**: The `handleGenerateClick` JavaScript function that orchestrates form submission
- **ErrorDisplay**: The inline UI element that surfaces validation error messages to the user
- **ReplyOutput**: The read-only `#reply-output` textarea that will display generated replies
- **Backend**: The Flask application (`backend/app.py`) that exposes the `/api/generate` endpoint
- **FormPayload**: The data object `{ emailText, tone }` captured from the form before submission
- **APIResponse**: The JSON object `{ reply, error? }` returned by the Backend

---

## Requirements

### Requirement 1: Email Text Input

**User Story:** As a user, I want to paste the email I need to reply to into a text area, so that the system can use it as the basis for generating a reply.

#### Acceptance Criteria

1. THE UI SHALL render a multi-line textarea with the id `email-input`
2. THE UI SHALL display a visible placeholder text inside the textarea to guide the user
3. WHEN a user pastes or types text into the textarea, THE UI SHALL accept multi-line input without restriction
4. WHEN the textarea is rendered, THE UI SHALL apply high-contrast text styling to ensure readability

---

### Requirement 2: Tone Selection

**User Story:** As a user, I want to choose the tone of the generated reply, so that the output matches the context of my communication.

#### Acceptance Criteria

1. THE UI SHALL render a dropdown with the id `tone-select` containing exactly three options: `formal`, `casual`, and `professional`
2. WHEN the page loads, THE UI SHALL present a default selected tone in the dropdown
3. WHEN a user selects a tone, THE UI SHALL return a string value matching one of the three allowed options

---

### Requirement 3: Generate Reply Button

**User Story:** As a user, I want to click a button to trigger reply generation, so that I control when the system processes my input.

#### Acceptance Criteria

1. THE UI SHALL render a button with the id `generate-btn` labelled "Generate Reply"
2. WHEN the button is clicked, THE UI SHALL fire the `handleGenerateClick` event handler
3. WHILE an async request is in-flight (Phase 2), THE UI SHALL disable the button to prevent duplicate submissions
4. WHILE an async request is in-flight (Phase 2), THE UI SHALL display a visual loading state on the button

---

### Requirement 4: Input Validation

**User Story:** As a user, I want the system to validate my input before processing, so that I receive clear feedback when something is missing or incorrect.

#### Acceptance Criteria

1. WHEN the Handler is invoked, THE Validator SHALL trim whitespace from `emailText` before evaluating it
2. WHEN `emailText` is empty after trimming, THE Validator SHALL return `false`
3. WHEN `tone` is not one of `formal`, `casual`, or `professional`, THE Validator SHALL return `false`
4. WHEN both `emailText` is non-empty after trimming and `tone` is a valid value, THE Validator SHALL return `true`
5. THE Validator SHALL be a pure function with no side effects

---

### Requirement 5: Validation Error Display

**User Story:** As a user, I want to see an inline error message when my input is invalid, so that I know what to fix before retrying.

#### Acceptance Criteria

1. WHEN the Validator returns `false`, THE ErrorDisplay SHALL show an inline error message to the user
2. WHEN the Validator returns `false`, THE Handler SHALL not log any payload to the console
3. WHEN the Validator returns `false`, THE Handler SHALL return early without making any API call
4. WHEN the user corrects the input and submits again successfully, THE ErrorDisplay SHALL clear the error message

---

### Requirement 6: Form Submission and Payload Capture

**User Story:** As a developer, I want the system to capture and log the form payload on valid submission, so that I can verify the input pipeline is working before AI integration.

#### Acceptance Criteria

1. WHEN the Handler is invoked with valid inputs, THE Handler SHALL construct a FormPayload object containing the trimmed `emailText` and selected `tone`
2. WHEN a valid FormPayload is constructed, THE Handler SHALL log exactly one object to the browser console containing `emailText` and `tone`
3. WHEN the Handler is invoked, THE Handler SHALL call `event.preventDefault()` to suppress default form submission behaviour
4. IF the DOM is not fully loaded when the script executes, THEN THE System SHALL defer script execution using the `defer` attribute or a `DOMContentLoaded` listener

---

### Requirement 7: Reply Output Area

**User Story:** As a user, I want to see the generated reply displayed in a dedicated area, so that I can read and copy it easily.

#### Acceptance Criteria

1. THE UI SHALL render a read-only textarea with the id `reply-output`
2. WHEN no reply has been generated, THE ReplyOutput SHALL display a placeholder message
3. WHEN `displayReply(replyText)` is called with a string, THE ReplyOutput SHALL display exactly that string as its value
4. THE ReplyOutput SHALL be visually distinct from the `email-input` textarea

---

### Requirement 8: Flask Backend Stub

**User Story:** As a developer, I want a Flask backend stub in place, so that Phase 2 AI integration can be added without restructuring the server.

#### Acceptance Criteria

1. THE Backend SHALL expose a POST endpoint at `/api/generate`
2. WHEN a POST request is received at `/api/generate`, THE Backend SHALL parse the JSON body and extract `emailText` and `tone` fields
3. WHEN `emailText` is absent from the request body, THE Backend SHALL default `emailText` to an empty string
4. WHEN `tone` is absent from the request body, THE Backend SHALL default `tone` to `"professional"`
5. WHEN a valid request is received, THE Backend SHALL return a JSON response containing a `reply` key
6. IF an invalid or malformed JSON body is received, THEN THE Backend SHALL return an appropriate HTTP error response

---

### Requirement 9: Security and Input Sanitization

**User Story:** As a developer, I want the system to handle input safely, so that it is protected against injection attacks when AI integration is added.

#### Acceptance Criteria

1. WHERE Phase 2 AI integration is active, THE Backend SHALL sanitize `emailText` before including it in any AI prompt to prevent prompt injection
2. THE Backend SHALL validate all incoming JSON fields server-side before processing
3. WHERE the application is deployed to production, THE Backend SHALL configure CORS to restrict allowed origins
