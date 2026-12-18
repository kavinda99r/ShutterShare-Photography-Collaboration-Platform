import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';

export default function ConfirmDialog({ title, children, confirmLabel, busy, error, onConfirm, onCancel, destructive = false }) {
  const dialog = useRef(null); const cancel = useRef(null); const id = useId();
  useEffect(() => { if (!dialog.current.open) dialog.current.showModal(); cancel.current?.focus(); }, []);
  return createPortal(<dialog ref={dialog} aria-labelledby={id} onCancel={event => { event.preventDefault(); if (!busy) onCancel(); }} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-[4px] border border-slate-200 bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-900/40">
    <h2 id={id} className="text-xl font-semibold">{title}</h2>
    <p className="mt-3 text-sm leading-7 text-slate-500">{children}</p>
    {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
    <div className="mt-6 flex justify-end gap-3"><button ref={cancel} type="button" disabled={busy} onClick={onCancel} className="min-h-10 rounded-[4px] border border-slate-300 px-3 py-2 text-sm disabled:opacity-50">Cancel</button><button type="button" disabled={busy} onClick={onConfirm} className={`min-h-10 rounded-[4px] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 ${destructive ? 'bg-red-700 hover:bg-red-800' : 'bg-blue-600 hover:bg-blue-700'}`}>{busy ? destructive ? 'Deleting…' : 'Saving…' : confirmLabel}</button></div>
  </dialog>, document.body);
}
