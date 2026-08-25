import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PiggyBank } from '@phosphor-icons/react';
import { useAuth } from '../hooks/useAuth';

/**
 * Family sign-in screen.
 */
export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-card__brand row row--center">
          <PiggyBank size={28} weight="fill" />
          Family Budget
        </div>
        <p className="auth-card__tagline">Welcome back. Let's see where things stand.</p>

        <form className="stack" onSubmit={handleSubmit}>
          <div className="field">
            <label className="field__label" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>
          {error && <p className="field__error">{error}</p>}
          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="stack auth-card__footer">
          <Link to="/forgot-password" className="text-sm">Forgot your password?</Link>
          <p className="text-sm text-muted">
            New here? <Link to="/register">Create a family account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
