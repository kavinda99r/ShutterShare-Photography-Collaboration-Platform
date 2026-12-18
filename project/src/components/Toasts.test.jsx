import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import Toasts, { toast } from './Toasts';
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());
test('success feedback has context and can be dismissed', () => {
  render(<Toasts />);
  act(() => toast.success('Your changes were saved.', 'Changes saved'));
  expect(screen.getByRole('status')).toHaveTextContent('Changes saved');
  expect(screen.getByRole('status')).toHaveTextContent('Your changes were saved.');
  fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});
test('notifications pause while being read and then dismiss automatically', () => {
  render(<Toasts />);
  act(() => toast.success('Saved.'));
  fireEvent.mouseEnter(screen.getByRole('status'));
  act(() => vi.advanceTimersByTime(10000));
  expect(screen.getByRole('status')).toBeVisible();
  fireEvent.mouseLeave(screen.getByRole('status'));
  act(() => vi.advanceTimersByTime(5000));
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});
test('error feedback is announced and remains longer than success feedback', () => {
  render(<Toasts />);
  act(() => { toast.error('Please try again.'); toast.success('Saved.'); });
  expect(screen.getByRole('alert')).toHaveTextContent('Please try again.');
  act(() => vi.advanceTimersByTime(5000));
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
  expect(screen.getByRole('alert')).toBeVisible();
  act(() => vi.advanceTimersByTime(4000));
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
test('the notification stack is limited and duplicate messages do not pile up', () => {
  render(<Toasts />);
  act(() => { toast.success('One'); toast.success('Two'); toast.success('Three'); toast.success('Four'); toast.success('Four'); });
  expect(screen.getAllByRole('status')).toHaveLength(3);
  expect(screen.queryByText('One')).not.toBeInTheDocument();
  expect(screen.getAllByText('Four')).toHaveLength(1);
});
