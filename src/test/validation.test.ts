import { describe, expect, it } from 'vitest';
import {
  TITLE_MAX_LENGTH,
  TITLE_MIN_LENGTH,
  validateCardInput,
} from '../lib/validation';

describe('validateCardInput', () => {
  it('accepts valid title, summary, and category', () => {
    const result = validateCardInput({
      title: 'Verify 44px touch targets',
      summary: 'Check mobile buttons and card controls.',
      category: 'task',
    });

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.sanitized).toEqual({
      title: 'Verify 44px touch targets',
      summary: 'Check mobile buttons and card controls.',
      category: 'task',
    });
  });

  it('rejects empty or whitespace-only titles', () => {
    const result = validateCardInput({
      title: '    ',
      category: 'research',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.title).toMatch(/required/i);
  });

  it('rejects titles shorter than minimum length', () => {
    const result = validateCardInput({
      title: 'Hi',
      category: 'task',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.title).toContain(String(TITLE_MIN_LENGTH));
  });

  it('rejects titles longer than maximum length', () => {
    const longTitle = 'A'.repeat(TITLE_MAX_LENGTH + 5);
    const result = validateCardInput({
      title: longTitle,
      category: 'reference',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.title).toContain(String(TITLE_MAX_LENGTH));
  });

  it('rejects titles containing invalid angle brackets or braces', () => {
    const result = validateCardInput({
      title: '<script>alert(1)</script>',
      category: 'reminder',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.title).toMatch(/invalid characters/i);
  });

  it('rejects invalid or empty categories', () => {
    const emptyCategory = validateCardInput({
      title: 'Valid card title',
      category: '',
    });
    expect(emptyCategory.isValid).toBe(false);
    expect(emptyCategory.errors.category).toMatch(/valid category/i);

    const unknownCategory = validateCardInput({
      title: 'Valid card title',
      category: 'unknown-type',
    });
    expect(unknownCategory.isValid).toBe(false);
    expect(unknownCategory.errors.category).toMatch(/valid category/i);
  });

  it('rejects summaries with invalid characters or excessive length', () => {
    const badChars = validateCardInput({
      title: 'Valid card title',
      summary: 'Contains {invalid} braces',
      category: 'task',
    });
    expect(badChars.isValid).toBe(false);
    expect(badChars.errors.summary).toMatch(/invalid characters/i);

    const tooLong = validateCardInput({
      title: 'Valid card title',
      summary: 'x'.repeat(185),
      category: 'task',
    });
    expect(tooLong.isValid).toBe(false);
    expect(tooLong.errors.summary).toMatch(/too long/i);
  });
});
