import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { PiggyBank } from '@phosphor-icons/react';
import { resetPassword } from '../api/auth';

/**
 * Consumes a password-reset token (from the emailed/dev link) and sets a new password.
 */
export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await resetPassword(token, password);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not reset your password. The link may have expired.');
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
        <p className="auth-card__tagline">Choose a new password.</p>

        <form className="stack" onSubmit={handleSubmit}>
          <div className="field">
            <label className="field__label" htmlFor="password">New password</label>
            <input
              id="password"
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
            />
            <span className="text-xs text-faint">At least 8 characters, with a letter and a number.</span>
          </div>
          {error && <p className="field__error">{error}</p>}
          <button type="submit" className="btn btn--primary btn--block" disabled={submitting || !token}>
            {submitting ? 'Updating…' : 'Update password'}
          </button>
        </form>

        <div className="auth-card__footer">
          <Link to="/login" className="text-sm">Back to sign in</Link>
        </div>
      </div>
    </div>
  );
}
