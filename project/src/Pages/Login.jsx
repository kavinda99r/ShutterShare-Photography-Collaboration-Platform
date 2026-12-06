import AuthLayout from '../components/AuthLayout';
import AuthField from '../components/AuthField';

export default function Login() {
  return (
    <AuthLayout title="Welcome back." description="A fresh perspective on your creative workspace.">
      <form className="account-form" onSubmit={event => event.preventDefault()}>
        <AuthField id="email" label="Email Address" icon="bi-envelope" type="email" placeholder="you@example.com" autoComplete="email" />
        <AuthField id="password" label="Password" icon="bi-lock" type="password" placeholder="Enter your password" autoComplete="current-password" />
        <button className="account-submit" type="submit" disabled>Log in</button>
      </form>
    </AuthLayout>
  );
}
