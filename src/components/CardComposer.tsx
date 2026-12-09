import { useState, type FormEvent, type RefObject } from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import {
  CATEGORY_LABELS,
  SUMMARY_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  VALID_CATEGORIES,
  validateCardInput,
  type ValidationErrors,
} from '../lib/validation';
import type { CardCategory } from '../types/card';

interface CardComposerProps {
  titleInputRef?: RefObject<HTMLInputElement | null>;
  onAddCard: (payload: {
    title: string;
    summary: string;
    category: CardCategory;
  }) => void;
}

export function CardComposer({ titleInputRef, onAddCard }: CardComposerProps) {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [category, setCategory] = useState<string>('task');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    const result = validateCardInput({ title, summary, category });
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    onAddCard(result.sanitized);
    setTitle('');
    setSummary('');
    setCategory('task');
    setErrors({});
    setHasSubmitted(false);
  };

  const handleReset = () => {
    setTitle('');
    setSummary('');
    setCategory('task');
    setErrors({});
    setHasSubmitted(false);
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (hasSubmitted) {
      const nextResult = validateCardInput({
        title: nextTitle,
        summary,
        category,
      });
      setErrors((prev) => ({ ...prev, title: nextResult.errors.title }));
    }
  };

  const handleSummaryChange = (nextSummary: string) => {
    setSummary(nextSummary);
    if (hasSubmitted) {
      const nextResult = validateCardInput({
        title,
        summary: nextSummary,
        category,
      });
      setErrors((prev) => ({ ...prev, summary: nextResult.errors.summary }));
    }
  };

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    if (hasSubmitted) {
      const nextResult = validateCardInput({
        title,
        summary,
        category: nextCategory,
      });
      setErrors((prev) => ({ ...prev, category: nextResult.errors.category }));
    }
  };

  const errorList = Object.values(errors).filter(Boolean);

  return (
    <section
      id="compose-section"
      aria-labelledby="compose-heading"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
    >
      <div className="mb-5">
        <h2
          id="compose-heading"
          className="font-display text-xl font-semibold text-slate-900"
        >
          Add a field card
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Inputs validate length, allowed characters, and category before adding to the grid.
        </p>
      </div>

      {errorList.length > 0 && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-5 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-sm text-rose-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="w-4 h-4 text-rose-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Please fix the following before saving:</p>
              <ul className="mt-1 list-disc list-inside space-y-0.5 text-rose-800">
                {errorList.map((msg) => (
                  <li key={msg}>{msg}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="card-title"
              className="text-sm font-medium text-slate-900"
            >
              Card title
            </label>
            <span className="font-mono-tabular text-xs text-slate-500">
              {title.trim().length}/{TITLE_MAX_LENGTH}
            </span>
          </div>
          <input
            ref={titleInputRef}
            id="card-title"
            name="title"
            type="text"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="e.g. Audit thumb reach on 375px screen"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'card-title-error' : 'card-title-hint'}
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm rounded-xl border bg-white text-slate-900 placeholder:text-slate-400 transition-colors ${
              errors.title
                ? 'border-rose-500 focus:border-rose-600'
                : 'border-slate-300 focus:border-blue-700'
            }`}
          />
          {errors.title ? (
            <p
              id="card-title-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.title}</span>
            </p>
          ) : (
            <p id="card-title-hint" className="mt-1.5 text-xs text-slate-500">
              3 to 60 characters using letters, numbers, and standard punctuation.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="card-category"
            className="block text-sm font-medium text-slate-900 mb-1.5"
          >
            Category
          </label>
          <select
            id="card-category"
            name="category"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? 'card-category-error' : undefined}
            className={`w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm rounded-xl border bg-white text-slate-900 ${
              errors.category
                ? 'border-rose-500 focus:border-rose-600'
                : 'border-slate-300 focus:border-blue-700'
            }`}
          >
            <option value="">Select a category...</option>
            {VALID_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
          {errors.category && (
            <p
              id="card-category-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.category}</span>
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="card-summary"
              className="text-sm font-medium text-slate-900"
            >
              Notes <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <span className="font-mono-tabular text-xs text-slate-500">
              {summary.trim().length}/{SUMMARY_MAX_LENGTH}
            </span>
          </div>
          <textarea
            id="card-summary"
            name="summary"
            rows={3}
            value={summary}
            onChange={(e) => handleSummaryChange(e.target.value)}
            placeholder="Capture layout observations or gesture notes..."
            aria-invalid={Boolean(errors.summary)}
            aria-describedby={errors.summary ? 'card-summary-error' : undefined}
            className={`w-full min-h-[88px] px-3.5 py-2.5 text-base sm:text-sm rounded-xl border bg-white text-slate-900 placeholder:text-slate-400 resize-y ${
              errors.summary
                ? 'border-rose-500 focus:border-rose-600'
                : 'border-slate-300 focus:border-blue-700'
            }`}
          />
          {errors.summary && (
            <p
              id="card-summary-error"
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.summary}</span>
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-1">
          <button
            type="submit"
            className="adaptive-btn touch-target flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-xl whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Add Card</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="adaptive-btn touch-target px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl whitespace-nowrap cursor-pointer"
          >
            Clear
          </button>
        </div>
      </form>
    </section>
  );
}
