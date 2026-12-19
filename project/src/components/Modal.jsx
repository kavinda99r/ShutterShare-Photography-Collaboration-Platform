import { useEffect, useLayoutEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon';
import './Modal.css';

export default function Modal({ open, title, children, footer, busy = false, onCancel }) {
  const dialog = useRef(null);
  const previousFocus = useRef(null);
  const backdropPress = useRef(false);
  const [phase, setPhase] = useState('closed');
  const titleId = useId();
  const descriptionId = useId();
  useLayoutEffect(() => {
    const element = dialog.current;
    let timer;
    if (open) {
      previousFocus.current = document.activeElement;
      element.dataset.phase = 'opening';
      if (!element.open) element.showModal();
      setPhase('opening');
      const field = element.querySelector('input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled])');
      (field || element.querySelector('footer button:not([disabled])') || element).focus();
    } else if (element.open) {
      element.dataset.phase = 'closing';
      setPhase('closing');
      const finish = () => { element.close(); setPhase('closed'); if (previousFocus.current?.isConnected) previousFocus.current.focus(); };
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) finish();
      else timer = setTimeout(finish, 280);
    }
    return () => clearTimeout(timer);
  }, [open]);
  useEffect(() => () => { if (previousFocus.current?.isConnected) previousFocus.current.focus(); }, []);
  function outside(event) {
    if (event.target !== dialog.current) return false;
    const bounds = dialog.current.getBoundingClientRect();
    return event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom;
  }
  function dismiss() { if (!busy && open) onCancel(); }
  return createPortal(<dialog ref={dialog} aria-labelledby={titleId} aria-describedby={descriptionId} aria-hidden={!open} aria-busy={busy} data-phase={phase} onCancel={event => { event.preventDefault(); dismiss(); }} onPointerDown={event => { backdropPress.current = outside(event); }} onPointerCancel={() => { backdropPress.current = false; }} onClick={event => { const shouldClose = backdropPress.current && outside(event); backdropPress.current = false; if (shouldClose) dismiss(); }} className="app-modal">
    <header className="relative px-5 py-4 pr-14"><h2 id={titleId} className="text-xl font-semibold">{title}</h2><button type="button" aria-label="Close modal" title="Close" disabled={busy || !open} onClick={dismiss} className="absolute right-3 top-3 grid size-8 place-items-center rounded-[4px] text-slate-400 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50"><Icon name="close" size={18} /></button></header>
    <div id={descriptionId} className="px-5 pt-0 pb-3 text-sm leading-6 text-slate-500">{children}</div>
    <footer className="flex justify-end gap-3 px-5 pb-5">{footer}</footer>
  </dialog>, document.body);
}
