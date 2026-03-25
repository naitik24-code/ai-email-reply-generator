# Requirements Document

## Introduction

Phase 3 of the AI Email Reply Generator focuses on UX and response display improvements. Building on the working Phase 2 frontend-to-backend integration, this phase replaces the plain reply textarea with a styled Draft Window, adds Copy and Clear utility buttons, introduces a CSS skeleton loader and fade-in animation for the AI response, applies red-border validation feedback on the email input, and ensures the layout stacks correctly on mobile viewports.

## Glossary

- **UI**: The browser-rendered interface composed of `index.html`, `style.css`, and `script.js`
- **Draft_Window**: The styled reply display area that replaces the plain `#reply-output` textarea, visually resembling an email composer
- **Copy_Button**: The button element that copies the current Draft_Window content to the system clipboard using the `navigator.clipboard` API
- **Clear_Button**: The button element that resets both `#email-input` and the Draft_Window to their empty/placeholder states
- **Skeleton_Loader**: The CSS shimmer animation element shown inside the Draft_Window while a reply is being generated
- **Fade_Animation**: The CSS transition applied to the Draft_Window content when a new AI reply is injected
- **Validator**: The existing `validateInputs` JavaScript function in `script.js`
- **Error_Border**: The red CSS border applied to `#email-input` when validation fails due to empty input
- **Loading_State**: The in-flight state managed by `setLoadingState` during a fetch request

---

## Requirements

### Requirement 1: Draft Window Display

**User Story:** As a user, I want the generated reply to appear in a styled Draft Window that looks like an email composer, so that the output feels polished and easy to read.

#### Acceptance Criteria

1. THE UI SHALL replace the plain `#reply-output` textarea with a Draft_Window element that uses a clean sans-serif font for all generated text.
2. THE Draft_Window SHALL be visually distinct from the `#email-input` area through styling differences such as background colour, border, or padding.
3. WHEN no reply has been generated, THE Draft_Window SHALL display a placeholder message to guide the user.
4. WHEN `displayReply(replyText)` is called with a non-empty string, THE Draft_Window SHALL render that string as its content.
5. THE Draft_Window SHALL be read-only so that users cannot accidentally edit the generated reply.

---

### Requirement 2: Copy to Clipboard

**User Story:** As a user, I want a Copy button that copies the generated reply to my clipboard, so that I can paste it directly into my email client.

#### Acceptance Criteria

1. THE UI SHALL render a Copy_Button adjacent to the Draft_Window.
2. WHEN the Copy_Button is clicked and the Draft_Window contains text, THE Copy_Button SHALL write the Draft_Window content to the system clipboard using `navigator.clipboard.writeText`.
3. WHEN the clipboard write succeeds, THE Copy_Button SHALL update its label to a confirmation string (e.g. `"Copied!"`) for at least 1500 milliseconds before reverting to its original label.
4. IF `navigator.clipboard` is unavailable in the current browser context, THEN THE Copy_Button SHALL display an inline error message indicating that copying is not supported.
5. WHEN the Draft_Window is empty, THE Copy_Button SHALL remain visible but SHALL NOT attempt a clipboard write.

---

### Requirement 3: Clear Form

**User Story:** As a user, I want a Clear button that resets the form, so that I can start a new reply without manually deleting my previous input.

#### Acceptance Criteria

1. THE UI SHALL render a Clear_Button adjacent to the Copy_Button or the generate button area.
2. WHEN the Clear_Button is clicked, THE Clear_Button SHALL set the `#email-input` value to an empty string.
3. WHEN the Clear_Button is clicked, THE Clear_Button SHALL clear the Draft_Window content and restore its placeholder state.
4. WHEN the Clear_Button is clicked, THE Clear_Button SHALL hide the `#error-msg` element and remove the Error_Border from `#email-input`.
5. WHILE a fetch request is in-flight, THE Clear_Button SHALL remain enabled so the user can still clear the form.

---

### Requirement 4: Skeleton Loader

**User Story:** As a user, I want to see a shimmer skeleton animation while the reply is being generated, so that I have a clear visual indication that the system is working.

#### Acceptance Criteria

1. WHEN `setLoadingState(true)` is called, THE Skeleton_Loader SHALL become visible inside the Draft_Window area and the Draft_Window content SHALL be hidden.
2. THE Skeleton_Loader SHALL display a CSS shimmer animation using a gradient that moves horizontally across placeholder lines to simulate loading content.
3. WHEN `setLoadingState(false)` is called, THE Skeleton_Loader SHALL be hidden and the Draft_Window content area SHALL become visible again.
4. THE Skeleton_Loader SHALL contain at least two shimmer lines to represent the expected shape of a multi-line reply.

---

### Requirement 5: Fade-in Animation

**User Story:** As a user, I want the generated reply to fade in smoothly when it appears, so that the transition feels polished rather than abrupt.

#### Acceptance Criteria

1. WHEN `displayReply(replyText)` is called, THE Fade_Animation SHALL transition the Draft_Window content from opacity 0 to opacity 1 over a duration of at least 300 milliseconds.
2. THE Fade_Animation SHALL be implemented using a CSS transition or CSS keyframe animation, not JavaScript-based timers for the opacity change.
3. WHEN the Draft_Window is cleared via the Clear_Button, THE Fade_Animation SHALL reset so that the next reply triggers the animation again.

---

### Requirement 6: Input Validation — Error Border

**User Story:** As a user, I want the email input to show a red border when I try to generate a reply without entering any text, so that I immediately know which field needs attention.

#### Acceptance Criteria

1. WHEN the generate button is clicked and `#email-input` is empty after trimming, THE UI SHALL apply the Error_Border (a red CSS border) to the `#email-input` element.
2. WHEN the generate button is clicked and `#email-input` is empty after trimming, THE UI SHALL also show the existing `#error-msg` element with a descriptive message.
3. WHEN the user types or pastes text into `#email-input` after an Error_Border has been applied, THE UI SHALL remove the Error_Border from `#email-input`.
4. WHEN a reply is successfully generated, THE UI SHALL remove the Error_Border from `#email-input`.

---

### Requirement 7: Responsive Layout

**User Story:** As a user on a mobile device, I want the layout to stack vertically and remain usable, so that I can generate replies from any screen size.

#### Acceptance Criteria

1. WHEN the viewport width is 480 pixels or less, THE UI SHALL stack all form elements — including the Draft_Window, Copy_Button, and Clear_Button — vertically in a single column.
2. WHEN the viewport width is greater than 480 pixels, THE UI SHALL maintain a horizontally centred single-column layout within a max-width container.
3. THE Copy_Button and Clear_Button SHALL each occupy full width on viewports of 480 pixels or less.
4. THE Draft_Window SHALL maintain a minimum height of 120 pixels on all viewport sizes to ensure the content area is always visible.
