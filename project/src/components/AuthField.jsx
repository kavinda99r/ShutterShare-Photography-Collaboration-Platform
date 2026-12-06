export default function AuthField({ id, label, icon, type = 'text', placeholder, autoComplete }) {
  return (
    <div className="account-field">
      <label htmlFor={id}>{label}</label>
      <div className="account-input-wrap"><i className={'bi ' + icon} aria-hidden="true" /><input id={id} name={id} type={type} placeholder={placeholder} autoComplete={autoComplete} disabled /></div>
    </div>
  );
}
