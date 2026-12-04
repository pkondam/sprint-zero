import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useSession } from './SessionProvider.jsx';

export default function SignupPage() {
  const { session, signUp } = useSession();
  const navigate = useNavigate();
  const [name, setName] = useState('');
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
      await signUp(name, email, password);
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
        <h2>Sign up</h2>
        <label htmlFor="signup-name">Name</label>
        <input id="signup-name" name="name" type="text" data-testid="name-input"
          value={name} onChange={(e) => setName(e.target.value)} required />
        <label htmlFor="signup-email">Email</label>
        <input id="signup-email" name="email" type="email" data-testid="email-input"
          value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="signup-password">Password</label>
        <input id="signup-password" name="password" type="password" data-testid="password-input"
          value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required />
        <p className="hint">At least 8 characters.</p>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn primary" data-testid="signup-button" disabled={submitting}>
          Sign up
        </button>
        <p className="muted">
          Already have an account? <Link to="/login" data-testid="go-to-login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
