import { useState } from 'react';
import { useFamily } from '../../hooks/useFamily';
import { createBudget, updateBudget } from '../../api/budgets';

/**
 * Add/edit form for a budget target: category, member-or-household scope,
 * monthly/annual period, and amount.
 * @param {{initial?:object,onSaved:Function,onCancel:Function}} props
 */
export default function BudgetForm({ initial = {}, onSaved, onCancel }) {
  const { categories, members } = useFamily();
  const [categoryId, setCategoryId] = useState(initial.category_id || (categories[0]?.id ?? ''));
  const [memberId, setMemberId] = useState(initial.member_id ?? '');
  const [period, setPeriod] = useState(initial.period || 'monthly');
  const [amount, setAmount] = useState(initial.budget_amount ?? initial.amount ?? '');
  const [effectiveFrom, setEffectiveFrom] = useState(initial.effective_from || new Date().toISOString().slice(0, 10));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        category_id: Number(categoryId),
        member_id: memberId === '' ? null : Number(memberId),
        period,
        amount: Number(amount),
        effective_from: effectiveFrom,
      };
      if (initial.budget_id) {
        await updateBudget(initial.budget_id, payload);
      } else {
        await createBudget(payload);
      }
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save the budget.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="field">
        <label className="field__label" htmlFor="budget_category">Category</label>
        <select id="budget_category" className="select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="grid grid--2">
        <div className="field">
          <label className="field__label" htmlFor="budget_member">Applies to</label>
          <select id="budget_member" className="select" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            <option value="">Whole household</option>
            {members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="budget_period">Period</label>
          <select id="budget_period" className="select" value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="monthly">Monthly</option>
            <option value="annual">Annual</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="budget_amount">Target amount</label>
        <input
          id="budget_amount"
          type="number"
          step="0.01"
          min="0"
          className="input input--amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="budget_effective">Effective from</label>
        <input
          id="budget_effective"
          type="date"
          className="input"
          value={effectiveFrom}
          onChange={(e) => setEffectiveFrom(e.target.value)}
          required
        />
        <span className="text-xs text-faint">Changing this later starts a new period without rewriting history.</span>
      </div>

      {error && <p className="field__error">{error}</p>}

      <div className="row">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Saving…' : initial.budget_id ? 'Save changes' : 'Set budget'}
        </button>
      </div>
    </form>
  );
}
