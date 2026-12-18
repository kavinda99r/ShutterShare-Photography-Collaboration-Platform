import { useState } from 'react';

export default function AuthField({ id, label, icon, type = 'text', placeholder, autoComplete, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const password = type === 'password';
  return <div className="mb-4">
    <label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor={id}>{label}</label>
    <div className="relative">
      <i className={`bi ${icon} pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400`} aria-hidden="true" />
      <input className={`min-h-10 w-full rounded-[4px] border border-slate-300 bg-white py-2 pl-10 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 disabled:opacity-60 ${password ? 'pr-14' : 'pr-4'}`} id={id} name={id} type={password && visible ? 'text' : type} placeholder={placeholder} autoComplete={autoComplete} required {...inputProps} />
      {password && <button className="absolute top-1/2 right-1 grid size-8 -translate-y-1/2 place-items-center rounded-[4px] text-slate-500 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:opacity-50" type="button" aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`} aria-controls={id} aria-pressed={visible} disabled={inputProps.disabled} onClick={() => setVisible(value => !value)}><i className={`bi ${visible ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" /></button>}
    </div>
  </div>;
}
