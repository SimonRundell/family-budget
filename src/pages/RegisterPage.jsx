import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PiggyBank } from '@phosphor-icons/react';
import { useAuth } from '../hooks/useAuth';

const CURRENCIES = ['GBP', 'EUR', 'USD'];

/**
 * New family account creation screen.
 */
export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ family_name: '', email: '', password: '', currency: 'GBP' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create your account. Please try again.');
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
        <p className="auth-card__tagline">Set up your household in a couple of minutes.</p>

        <form className="stack" onSubmit={handleSubmit}>
          <div className="field">
            <label className="field__label" htmlFor="family_name">Family name</label>
            <input
              id="family_name"
              className="input"
              value={form.family_name}
              onChange={updateField('family_name')}
              required
              placeholder="e.g. The Rundells"
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              className="input"
              value={form.email}
              onChange={updateField('email')}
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
              value={form.password}
              onChange={updateField('password')}
              required
              autoComplete="new-password"
              minLength={8}
            />
            <span className="text-xs text-faint">At least 8 characters, with a letter and a number.</span>
          </div>
          <div className="field">
            <label className="field__label" htmlFor="currency">Currency</label>
            <select id="currency" className="select" value={form.currency} onChange={updateField('currency')}>
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>{code}</option>
              ))}
            </select>
          </div>
          {error && <p className="field__error">{error}</p>}
          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? 'Creating account…' : 'Create family account'}
          </button>
        </form>

        <div className="auth-card__footer">
          <p className="text-sm text-muted">
            Already set up? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
