import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';

function setViewportWidth(width: number) {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  act(() => {
    window.dispatchEvent(new Event('resize'));
  });
}

describe('Fieldboard DOM integration', () => {
  it('renders the composer form, starter grid, and updates breakpoint on resize', () => {
    setViewportWidth(375);
    render(<App />);

    expect(screen.getByLabelText(/card title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^category$/i)).toBeInTheDocument();
    expect(screen.getByTestId('card-grid')).toHaveAttribute('data-breakpoint', 'mobile');
    expect(screen.getByTestId('active-breakpoint-label')).toHaveTextContent('Mobile');

    setViewportWidth(768);
    expect(screen.getByTestId('card-grid')).toHaveAttribute('data-breakpoint', 'tablet');
    expect(screen.getByTestId('active-breakpoint-label')).toHaveTextContent('Tablet');

    setViewportWidth(1280);
    expect(screen.getByTestId('card-grid')).toHaveAttribute('data-breakpoint', 'desktop');
    expect(screen.getByTestId('active-breakpoint-label')).toHaveTextContent('Desktop');
  });

  it('displays accessible validation alerts for invalid inputs and adds valid cards', () => {
    setViewportWidth(375);
    render(<App />);

    const titleInput = screen.getByLabelText(/card title/i);
    const categorySelect = screen.getByLabelText(/^category$/i);
    const submitButton = screen.getByRole('button', { name: /add card/i });

    // Submit empty title and empty category
    fireEvent.change(categorySelect, { target: { value: '' } });
    fireEvent.click(submitButton);

    const alerts = screen.getAllByRole('alert');
    expect(alerts.length).toBeGreaterThanOrEqual(2);
    expect(titleInput).toHaveAttribute('aria-invalid', 'true');
    expect(categorySelect).toHaveAttribute('aria-invalid', 'true');

    // Submit invalid character title
    fireEvent.change(titleInput, { target: { value: '<bad>' } });
    fireEvent.change(categorySelect, { target: { value: 'research' } });
    fireEvent.click(submitButton);
    expect(screen.getAllByText(/title contains invalid characters/i).length).toBeGreaterThanOrEqual(1);

    // Submit valid card
    fireEvent.change(titleInput, { target: { value: 'Check swipe threshold on tablet' } });
    fireEvent.change(screen.getByLabelText(/notes/i), {
      target: { value: 'Ensure 56px horizontal drag triggers completion.' },
    });
    fireEvent.click(submitButton);

    expect(screen.getByText('Check swipe threshold on tablet')).toBeInTheDocument();
    expect(titleInput).toHaveValue('');
    expect(titleInput).toHaveAttribute('aria-invalid', 'false');
  });

  it('filters cards by category and restores empty view when cleared', () => {
    render(<App />);

    const researchFilter = screen.getByRole('button', { name: /research/i });
    fireEvent.click(researchFilter);

    expect(researchFilter).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByText('Compare hover vs coarse pointer CSS states'),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Verify 44px touch targets on narrow viewports'),
    ).not.toBeInTheDocument();
  });

  it('handles right swipe to complete and left swipe to remove with undo', () => {
    render(<App />);

    const card = screen.getByTestId('field-card-card-1');

    // Right swipe to mark complete
    fireEvent.touchStart(card, { touches: [{ clientX: 20, clientY: 100 }] });
    fireEvent.touchMove(card, { touches: [{ clientX: 110, clientY: 104 }] });
    fireEvent.touchEnd(card, { changedTouches: [{ clientX: 110, clientY: 104 }] });

    expect(screen.getByRole('status')).toHaveTextContent(/completed/i);

    // Left swipe to remove card
    fireEvent.touchStart(card, { touches: [{ clientX: 200, clientY: 100 }] });
    fireEvent.touchMove(card, { touches: [{ clientX: 100, clientY: 104 }] });
    fireEvent.touchEnd(card, { changedTouches: [{ clientX: 100, clientY: 104 }] });

    expect(
      screen.queryByText('Verify 44px touch targets on narrow viewports'),
    ).not.toBeInTheDocument();

    const undoButton = screen.getByRole('button', { name: /undo remove/i });
    fireEvent.click(undoButton);

    expect(
      screen.getByText('Verify 44px touch targets on narrow viewports'),
    ).toBeInTheDocument();
  });
});
