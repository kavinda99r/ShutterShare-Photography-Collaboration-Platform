import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import Modal from './Modal';
import { useState } from 'react';
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
test('focuses the first field, handles Escape, and restores focus after the 280ms close', () => {
  vi.useFakeTimers();
  const trigger = document.createElement('button'); document.body.append(trigger); trigger.focus();
  const cancel = vi.fn();
  const content = open => <Modal open={open} title="Edit profile" onCancel={cancel} footer={<button>Save</button>}><label>Name<input /></label></Modal>;
  const view = render(content(true)); const dialog = screen.getByRole('dialog');
  expect(screen.getByLabelText('Name')).toHaveFocus(); expect(dialog).toHaveAttribute('data-phase', 'opening');
  fireEvent(dialog, new Event('cancel', { cancelable: true })); expect(cancel).toHaveBeenCalledOnce();
  view.rerender(content(false)); expect(dialog.open).toBe(true); expect(dialog).toHaveAttribute('data-phase', 'closing');
  act(() => vi.advanceTimersByTime(279)); expect(dialog.open).toBe(true);
  act(() => vi.advanceTimersByTime(1)); expect(dialog.open).toBe(false); expect(trigger).toHaveFocus();
  trigger.remove();
});
test('reduced-motion closes immediately and busy operations block Escape', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const cancel = vi.fn();
  const content = open => <Modal open={open} busy title="Confirm" onCancel={cancel} footer={<button disabled>Working</button>}>Details</Modal>;
  const view = render(content(true)); const dialog = screen.getByRole('dialog');
  fireEvent(dialog, new Event('cancel', { cancelable: true })); expect(cancel).not.toHaveBeenCalled();
  view.rerender(content(false)); expect(dialog.open).toBe(false);
});
test.each(['close icon', 'backdrop'])('%s uses the same 280ms closing animation', method => {
  vi.useFakeTimers();
  function Example() { const [open, setOpen] = useState(true); return <Modal open={open} title="Confirm" onCancel={() => setOpen(false)} footer={<button>Cancel</button>}>Details</Modal>; }
  render(<Example />); const dialog = screen.getByRole('dialog');
  vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue({ left: 100, right: 612, top: 100, bottom: 350 });
  if (method === 'close icon') fireEvent.click(screen.getByRole('button', { name: 'Close modal' }));
  else { fireEvent.pointerDown(dialog, { clientX: 50, clientY: 50 }); fireEvent.click(dialog, { clientX: 50, clientY: 50 }); }
  expect(dialog).toHaveAttribute('data-phase', 'closing'); expect(dialog.open).toBe(true);
  act(() => vi.advanceTimersByTime(280)); expect(dialog.open).toBe(false);
});
test('interior clicks and drags starting inside do not dismiss; busy close is disabled', () => {
  const cancel = vi.fn();
  const view = render(<Modal open title="Confirm" onCancel={cancel}>Details</Modal>);
  const dialog = screen.getByRole('dialog');
  vi.spyOn(dialog, 'getBoundingClientRect').mockReturnValue({ left: 100, right: 612, top: 100, bottom: 350 });
  fireEvent.pointerDown(dialog, { clientX: 200, clientY: 200 }); fireEvent.click(dialog, { clientX: 50, clientY: 50 });
  expect(cancel).not.toHaveBeenCalled();
  view.rerender(<Modal open busy title="Confirm" onCancel={cancel}>Details</Modal>);
  fireEvent.click(screen.getByRole('button', { name: 'Close modal' })); expect(cancel).not.toHaveBeenCalled();
});

