import AuthLayout from '../components/AuthLayout';
import AuthField from '../components/AuthField';

export default function Signup() {
  return (
    <AuthLayout signup title="Create your account." description="Find your place in the creative process.">
      <form className="account-form" onSubmit={event => event.preventDefault()}>
        <fieldset className="account-role"><legend>I’m joining as</legend><div className="account-role-options"><label className="account-role-option"><input type="radio" name="role" value="client" defaultChecked disabled /><i className="bi bi-person" aria-hidden="true" /><span>Client</span></label><label className="account-role-option"><input type="radio" name="role" value="photographer" disabled /><i className="bi bi-camera" aria-hidden="true" /><span>Photographer</span></label></div></fieldset>
        <AuthField id="username" label="Username" icon="bi-person" placeholder="Your name" autoComplete="username" />
        <AuthField id="email" label="Email Address" icon="bi-envelope" type="email" placeholder="you@example.com" autoComplete="email" />
        <AuthField id="password" label="Password" icon="bi-lock" type="password" placeholder="Create a password" autoComplete="new-password" />
        <button className="account-submit" type="submit" disabled>Create account</button>
      </form>
    </AuthLayout>
  );
}
