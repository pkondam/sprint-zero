import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useSession } from './SessionProvider.jsx';

export default function LoginPage() {
  const { session, signIn } = useSession();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (session && !submitting) return <Navigate to="/feed" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError('');
    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate('/feed', { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1 className="brand">Stridely</h1>
        <h2>Log in</h2>
        <label htmlFor="login-email">Email</label>
        <input id="login-email" name="email" type="email" data-testid="email-input"
          value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="login-password">Password</label>
        <input id="login-password" name="password" type="password" data-testid="password-input"
          value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn primary" data-testid="login-button" disabled={submitting}>
          Log in
        </button>
        <p className="muted">
          New to Stridely? <Link to="/signup" data-testid="go-to-signup">Sign up</Link>
        </p>
      </form>
    </div>
  );
}
