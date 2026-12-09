import type { CardCategory } from '../types/card';

export const VALID_CATEGORIES: readonly CardCategory[] = [
  'task',
  'research',
  'reference',
  'reminder',
] as const;

export const CATEGORY_LABELS: Record<CardCategory, string> = {
  task: 'Task',
  research: 'Research',
  reference: 'Reference',
  reminder: 'Reminder',
};

export const TITLE_MIN_LENGTH = 3;
export const TITLE_MAX_LENGTH = 60;
export const SUMMARY_MAX_LENGTH = 180;

export const ALLOWED_TITLE_REGEX = /^[A-Za-z0-9\s.,!?'"():;\-/&]+$/;
export const ALLOWED_SUMMARY_REGEX = /^[A-Za-z0-9\s.,!?'"():;\-/&]*$/;

export interface CardFormInput {
  title: string;
  summary?: string;
  category: string;
}

export interface ValidationErrors {
  title?: string;
  summary?: string;
  category?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationErrors;
  sanitized: {
    title: string;
    summary: string;
    category: CardCategory;
  };
}

export function isValidCategory(value: string): value is CardCategory {
  return (VALID_CATEGORIES as readonly string[]).includes(value);
}

export function validateCardInput(input: CardFormInput): ValidationResult {
  const trimmedTitle = (input.title ?? '').trim().replace(/\s+/g, ' ');
  const trimmedSummary = (input.summary ?? '').trim().replace(/\s+/g, ' ');
  const rawCategory = (input.category ?? '').trim();

  const errors: ValidationErrors = {};

  if (trimmedTitle.length === 0) {
    errors.title = `Title is required. Enter ${TITLE_MIN_LENGTH} to ${TITLE_MAX_LENGTH} characters.`;
  } else if (trimmedTitle.length < TITLE_MIN_LENGTH) {
    errors.title = `Title is too short. Enter at least ${TITLE_MIN_LENGTH} characters.`;
  } else if (trimmedTitle.length > TITLE_MAX_LENGTH) {
    errors.title = `Title is too long. Keep it under ${TITLE_MAX_LENGTH} characters.`;
  } else if (!ALLOWED_TITLE_REGEX.test(trimmedTitle)) {
    errors.title =
      'Title contains invalid characters. Use letters, numbers, spaces, or standard punctuation.';
  }

  if (trimmedSummary.length > SUMMARY_MAX_LENGTH) {
    errors.summary = `Summary is too long. Keep it under ${SUMMARY_MAX_LENGTH} characters.`;
  } else if (trimmedSummary.length > 0 && !ALLOWED_SUMMARY_REGEX.test(trimmedSummary)) {
    errors.summary =
      'Summary contains invalid characters. Avoid <, >, {, }, or unsupported symbols.';
  }

  if (!isValidCategory(rawCategory)) {
    errors.category =
      'Please choose a valid category: Task, Research, Reference, or Reminder.';
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    sanitized: {
      title: trimmedTitle,
      summary: trimmedSummary,
      category: isValidCategory(rawCategory) ? rawCategory : 'task',
    },
  };
}
