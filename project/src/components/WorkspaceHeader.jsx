import Icon from './Icon';
import { Link } from 'react-router-dom';
import logo from '../Assets/Logo2.png';
import { useEffect, useId, useRef, useState } from 'react';
import { useContacts } from '../auth/ContactsContext';
import NotificationPanel from './NotificationPanel';
import { useMessageNotifications } from '../auth/MessageNotifications';

export default function WorkspaceHeader({ notifications = false }) {
  const { unread: contactUnread } = useContacts();
  const { unread: messageUnread } = useMessageNotifications();
  const unread = contactUnread + messageUnread;
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const container = useRef(null);
  const bell = useRef(null);
  useEffect(() => {
    if (!open) return;
    const dismiss = event => { if (!document.querySelector('dialog[open]') && !container.current?.contains(event.target)) setOpen(false); };
    const onKey = event => { if (event.key === 'Escape' && !document.querySelector('dialog[open]')) { setOpen(false); bell.current?.focus(); } };
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', dismiss); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return <header className="border-b border-slate-200 bg-white">
    <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-5 px-5 py-4 sm:px-8">
    <div className="flex items-center gap-2 text-lg font-semibold tracking-tight text-slate-900"><img src={logo} alt="" width="48" height="48" /><span>ShutterShare</span></div>
    <div className="flex items-center gap-3">
      {notifications && <div ref={container} className="relative">
        <button ref={bell} type="button" aria-label="Notifications" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(value => !value)} className="relative grid size-10 place-items-center rounded-[4px] bg-transparent text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-500"><Icon name="bell" size={22} />{unread > 0 && <span className="absolute right-0 top-0 min-w-4 rounded-[4px] bg-blue-600 px-1 text-[10px] font-semibold leading-4 text-white" aria-label={`${unread} unread notifications`}>{unread > 99 ? '99+' : unread}</span>}</button>
        {open && <section id={panelId} aria-label="Notifications" className="absolute -right-[52px] top-full z-30 mt-2 w-96 max-w-[calc(100vw-2.5rem)] rounded-[4px] border border-slate-200 bg-white shadow-lg shadow-slate-900/10"><NotificationPanel onNavigate={() => setOpen(false)} /></section>}
      </div>}
      <Link to="/profile" aria-label="Your profile" className="grid size-10 place-items-center rounded-full border border-slate-300 bg-transparent text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-500"><Icon name="profile" size={22} /></Link>
    </div>
    </div>
  </header>;
}
