# Implementation Plan: AI Email Reply Generator — Phase 3

## Overview

Upgrade the frontend presentation layer: replace the plain reply textarea with a Draft Window, add Copy/Clear buttons, skeleton loader, fade-in animation, and error-border validation feedback. All changes are confined to `frontend/index.html`, `frontend/style.css`, and `frontend/script.js`. Property-based tests go in `frontend/tests/phase3.test.js`.

## Tasks

- [x] 1. Update index.html — replace reply textarea with Draft Window structure
  - Remove `<label for="reply-output">` and `<textarea id="reply-output">` from `frontend/index.html`
  - Add `<div id="draft-window">` containing `<div id="skeleton-loader" hidden>` (with 3 `.skeleton-line` children) and `<div id="draft-content">` with placeholder text
  - Add `.btn-row` div containing `<button id="copy-btn">` and `<button id="clear-btn">` below the Draft Window
  - _Requirements: 1.1, 1.3, 1.5, 2.1, 3.1, 4.4_

- [x] 2. Update style.css — Draft Window, animations, and utility classes
  - [x] 2.1 Add `#draft-window` and `#draft-content` styles
    - Style `#draft-window` as visually distinct from `#email-input` (different background, border, padding, min-height 120 px)
    - Style `#draft-content` with read-only appearance (no cursor, user-select text only)
    - Remove or replace the existing `#reply-output` CSS rule
    - _Requirements: 1.1, 1.2, 1.5, 7.4_

  - [x] 2.2 Add skeleton loader styles and shimmer keyframe
    - Add `@keyframes shimmer` with a horizontal gradient sweep
    - Style `.skeleton-line` with the shimmer animation applied
    - Style `.skeleton-line--short` as a narrower variant
    - Add `#skeleton-loader[hidden]` display:none rule
    - _Requirements: 4.2, 4.4_

  - [x] 2.3 Add fadeIn keyframe and fade-in class
    - Add `@keyframes fadeIn` from `opacity: 0` to `opacity: 1` (≥ 300 ms duration)
    - Add `.fade-in` class that applies the `fadeIn` animation
    - _Requirements: 5.1, 5.2_

  - [x] 2.4 Add error-border utility class
    - Add `.error-border` class that applies a red border to the element
    - _Requirements: 6.1_

  - [x] 2.5 Add btn-row layout and responsive updates
    - Style `.btn-row` as a flex row with a gap between buttons
    - Style `#copy-btn` and `#clear-btn` with consistent sizing
    - In the existing `@media (max-width: 480px)` block: make `#copy-btn` and `#clear-btn` full-width, stack `.btn-row` vertically
    - _Requirements: 7.1, 7.3_

- [x] 3. Update script.js — new functions and updated functions
  - [x] 3.1 Add `showErrorBorder()` and `removeErrorBorder()`
    - `showErrorBorder()`: adds class `error-border` to `#email-input`
    - `removeErrorBorder()`: removes class `error-border` from `#email-input`
    - _Requirements: 6.1, 6.4_

  - [x] 3.2 Add `clearForm()`
    - Sets `#email-input` value to `""`
    - Sets `#draft-content` textContent to the placeholder string
    - Removes `fade-in` class from `#draft-content`
    - Calls `clearValidationError()` and `removeErrorBorder()`
    - Wire `#clear-btn` click listener in the `DOMContentLoaded` block
    - _Requirements: 3.2, 3.3, 3.4, 5.3_

  - [x] 3.3 Add `copyReply()`
    - Reads `#draft-content` textContent; returns early if empty or placeholder
    - Calls `navigator.clipboard.writeText(text)`; on success sets `#copy-btn` text to `"Copied!"` and reverts after 1500 ms
    - If `navigator.clipboard` is unavailable or the write is rejected, sets `#copy-btn` text to an inline error string
    - Wire `#copy-btn` click listener in the `DOMContentLoaded` block
    - _Requirements: 2.2, 2.3, 2.4, 2.5_

  - [x] 3.4 Update `displayReply(replyText)` with fade-in and error-border removal
    - Target `#draft-content` instead of `#reply-output`
    - Remove `fade-in` class, force reflow, set textContent, re-add `fade-in` class
    - Call `removeErrorBorder()`
    - Guard: if `replyText` is empty, restore placeholder without triggering fade-in
    - _Requirements: 1.4, 5.1, 5.3, 6.4_

  - [x] 3.5 Update `setLoadingState(isLoading)` for skeleton toggling
    - When `isLoading === true`: remove `hidden` from `#skeleton-loader`, set `hidden` on `#draft-content`
    - When `isLoading === false`: set `hidden` on `#skeleton-loader`, remove `hidden` from `#draft-content`
    - Existing button disable/enable logic unchanged
    - _Requirements: 4.1, 4.3_

  - [x] 3.6 Update `handleGenerateClick()` for error-border and input listener
    - On validation failure: call `showErrorBorder()` in addition to `showValidationError()`
    - On validation success: call `removeErrorBorder()`
    - In `DOMContentLoaded` block: add `input` event listener on `#email-input` that calls `removeErrorBorder()`
    - _Requirements: 6.1, 6.2, 6.3_

- [x] 4. Checkpoint — verify DOM wiring and manual smoke test
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Write property-based tests in `frontend/tests/phase3.test.js`
  - [x] 5.1 Write property test for Property 1: displayReply sets draft content
    - `// Feature: ai-email-reply-generator-phase3, Property 1: displayReply sets draft content`
    - Generator: `fc.string({ minLength: 1 })`
    - Assert `#draft-content` textContent equals the input string after `displayReply(s)`
    - **Validates: Requirements 1.4**

  - [x] 5.2 Write property test for Property 2: copyReply writes draft content to clipboard
    - `// Feature: ai-email-reply-generator-phase3, Property 2: copyReply writes draft content to clipboard`
    - Generator: `fc.string({ minLength: 1 })`
    - Mock `navigator.clipboard.writeText`; assert it is called with the exact draft text
    - **Validates: Requirements 2.2**

  - [x] 5.3 Write property test for Property 3: copyReply skips clipboard write when draft is empty
    - `// Feature: ai-email-reply-generator-phase3, Property 3: copyReply skips clipboard write when draft is empty`
    - Set `#draft-content` to empty string; assert `navigator.clipboard.writeText` is never called
    - **Validates: Requirements 2.5**

  - [x] 5.4 Write property test for Property 4: clearForm resets all mutable UI state
    - `// Feature: ai-email-reply-generator-phase3, Property 4: clearForm resets all mutable UI state`
    - Generator: `fc.record({ email: fc.string(), draft: fc.string() })`
    - Set up arbitrary state, call `clearForm()`, assert all four reset conditions hold
    - **Validates: Requirements 3.2, 3.3, 3.4**

  - [x] 5.5 Write property test for Property 5: setLoadingState(true) shows skeleton and hides draft content
    - `// Feature: ai-email-reply-generator-phase3, Property 5: setLoadingState(true) shows skeleton and hides draft content`
    - Call `setLoadingState(true)`; assert `#skeleton-loader` lacks `hidden` and `#draft-content` has `hidden`
    - **Validates: Requirements 4.1**

  - [x] 5.6 Write property test for Property 6: setLoadingState round-trip restores draft content visibility
    - `// Feature: ai-email-reply-generator-phase3, Property 6: setLoadingState round-trip restores draft content visibility`
    - Call `setLoadingState(true)` then `setLoadingState(false)`; assert `#skeleton-loader` has `hidden` and `#draft-content` lacks `hidden`
    - **Validates: Requirements 4.3**

  - [x] 5.7 Write property test for Property 7: fade-in class lifecycle across clear and display
    - `// Feature: ai-email-reply-generator-phase3, Property 7: fade-in class lifecycle across clear and display`
    - Generator: `fc.string({ minLength: 1 })`
    - After `displayReply(s)`: assert `fade-in` present; after `clearForm()`: assert absent; after second `displayReply(s)`: assert present again
    - **Validates: Requirements 5.3**

  - [x] 5.8 Write property test for Property 8: empty input validation applies error-border and shows error-msg
    - `// Feature: ai-email-reply-generator-phase3, Property 8: empty input validation applies error-border and shows error-msg`
    - Generator: whitespace-only strings via `fc.string().map(s => s.trim() === '' ? s : '   ')`
    - Set `#email-input` value to generated string, call `handleGenerateClick` with a mock event; assert `error-border` class present and `#error-msg` not hidden
    - **Validates: Requirements 6.1, 6.2**

  - [x] 5.9 Write property test for Property 9: typing into email input removes error-border
    - `// Feature: ai-email-reply-generator-phase3, Property 9: typing into email input removes error-border`
    - Apply `error-border` to `#email-input`, dispatch `input` event; assert `error-border` class absent
    - **Validates: Requirements 6.3**

  - [x] 5.10 Write property test for Property 10: successful reply generation removes error-border
    - `// Feature: ai-email-reply-generator-phase3, Property 10: successful reply generation removes error-border`
    - Generator: `fc.string({ minLength: 1 })`
    - Apply `error-border` to `#email-input`, call `displayReply(s)`; assert `error-border` class absent
    - **Validates: Requirements 6.4**

- [x] 6. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- All changes are confined to `frontend/index.html`, `frontend/style.css`, and `frontend/script.js`
- Property tests live in `frontend/tests/phase3.test.js` and use the `fast-check` library
- Each property test is tagged with a comment referencing the design property number
- The backend (`backend/app.py`) is untouched; all Phase 1/2 tests remain valid
