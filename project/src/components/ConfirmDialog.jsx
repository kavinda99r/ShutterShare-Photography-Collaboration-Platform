import Modal from './Modal';
import { useRef } from 'react';

export default function ConfirmDialog(props) {
  const latest = useRef(props);
  if (props.open !== false) latest.current = props;
  const { title, children, confirmLabel, busy, error, onConfirm, onCancel, destructive = false } = latest.current;
  return <Modal open={props.open ?? true} title={title} busy={busy} onCancel={onCancel} footer={<>
    <button type="button" disabled={busy} onClick={onCancel} className="min-h-10 rounded-[4px] border border-slate-300 px-3 py-2 text-sm disabled:opacity-50">Cancel</button>
    <button type="button" disabled={busy} onClick={onConfirm} className={`min-h-10 rounded-[4px] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 ${destructive ? 'bg-red-700 hover:bg-red-800' : 'bg-blue-600 hover:bg-blue-700'}`}>{busy ? destructive ? 'Deleting…' : 'Saving…' : confirmLabel}</button>
  </>}><p>{children}</p>{error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}</Modal>;
}

