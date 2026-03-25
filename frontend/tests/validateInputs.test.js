import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';

// Inline validateInputs — pure function under test
function validateInputs(emailText, tone) {
  const allowedTones = ['formal', 'casual', 'professional'];
  return emailText.trim().length > 0 && allowedTones.includes(tone);
}

const VALID_TONES = ['formal', 'casual', 'professional'];

// ---------------------------------------------------------------------------
// Task 4.2 — Property 1: Whitespace-only email is always invalid
// Validates: Requirements 4.1, 4.2
// ---------------------------------------------------------------------------
describe('validateInputs — Property 1: Whitespace-only email is always invalid', () => {
  it('returns false for any whitespace-only emailText regardless of tone', () => {
    fc.assert(
      fc.property(
        fc.stringOf(fc.constantFrom(' ', '\t', '\n', '\r')),
        fc.constantFrom(...VALID_TONES),
        (emailText, tone) => {
          expect(validateInputs(emailText, tone)).toBe(false);
        }
      )
    );
  });

  it('returns false for empty string', () => {
    expect(validateInputs('', 'formal')).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// Task 4.3 — Property 2: Invalid tone is always rejected
// Validates: Requirements 4.3
// ---------------------------------------------------------------------------
describe('validateInputs — Property 2: Invalid tone is always rejected', () => {
  it('returns false for any tone not in the allowed set', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }),
        fc.string().filter(t => !VALID_TONES.includes(t)),
        (emailText, tone) => {
          expect(validateInputs(emailText, tone)).toBe(false);
        }
      )
    );
  });
});

// ---------------------------------------------------------------------------
// Task 4.4 — Property 3: Valid inputs always pass validation
// Validates: Requirements 4.4
// ---------------------------------------------------------------------------
describe('validateInputs — Property 3: Valid inputs always pass', () => {
  it('returns true for any non-empty emailText with a valid tone', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1 }).filter(s => s.trim().length > 0),
        fc.constantFrom(...VALID_TONES),
        (emailText, tone) => {
          expect(validateInputs(emailText, tone)).toBe(true);
        }
      )
    );
  });
});
