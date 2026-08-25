import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PiggyBank } from '@phosphor-icons/react';
import { forgotPassword } from '../api/auth';

/**
 * Requests a password reset link/token for a family account.
 */
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [devToken, setDevToken] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const result = await forgotPassword(email);
      setMessage(result.message);
      setDevToken(result.dev_token || null);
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
        <p className="auth-card__tagline">We'll send a reset link to your family email.</p>

        {message ? (
          <div className="stack">
            <p>{message}</p>
            {devToken && (
              <div className="card card--tight">
                <p className="text-sm text-muted">Local dev mode — no SMTP configured. Use this link:</p>
                <Link to={`/reset-password?token=${encodeURIComponent(devToken)}`}>Reset your password</Link>
              </div>
            )}
          </div>
        ) : (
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
              />
            </div>
            <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        )}

        <div className="auth-card__footer">
          <Link to="/login" className="text-sm">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
