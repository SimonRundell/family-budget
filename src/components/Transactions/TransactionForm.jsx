import { useMemo, useState } from 'react';
import { useFamily } from '../../hooks/useFamily';
import { createTransaction, updateTransaction } from '../../api/transactions';
import { emitTransactionsChanged } from '../../utils/events';
import CategoryPicker from './CategoryPicker';

const RECURRENCE_OPTIONS = ['one-off', 'weekly', 'monthly', 'annual'];

/**
 * Fast-entry form for creating or editing a transaction. Also used for the
 * "duplicate last" flow by passing a prefilled `initial` object without an id.
 * @param {{initial?:object,onSaved:Function,onCancel:Function}} props
 */
export default function TransactionForm({ initial = {}, onSaved, onCancel }) {
  const { categories, members } = useFamily();
  const [type, setType] = useState(initial.type || 'outgoing');
  const [categoryId, setCategoryId] = useState(initial.category_id || null);
  const [memberId, setMemberId] = useState(initial.member_id ?? '');
  const [amount, setAmount] = useState(initial.amount ?? '');
  const [date, setDate] = useState(() => initial.date || new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState(initial.description || '');
  const [isRecurring, setIsRecurring] = useState(!!initial.is_recurring);
  const [recurrenceLabel, setRecurrenceLabel] = useState(initial.recurrence_label || 'monthly');
  const [notes, setNotes] = useState(initial.notes || '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const filteredCategories = useMemo(() => categories.filter((c) => c.type === type), [categories, type]);

  const handleTypeChange = (nextType) => {
    setType(nextType);
    setCategoryId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!categoryId) {
      setError('Choose a category.');
      return;
    }

    const payload = {
      type,
      category_id: categoryId,
      member_id: memberId === '' ? null : Number(memberId),
      amount: Number(amount),
      date,
      description,
      is_recurring: isRecurring,
      recurrence_label: isRecurring ? recurrenceLabel : null,
      notes: notes || null,
    };

    setSubmitting(true);
    try {
      if (initial.id) {
        await updateTransaction(initial.id, payload);
      } else {
        await createTransaction(payload);
      }
      emitTransactionsChanged();
      onSaved();
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save the transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="stack" onSubmit={handleSubmit}>
      <div className="pill-tabs">
        <button
          type="button"
          className={`pill-tab ${type === 'outgoing' ? 'is-active' : ''}`}
          onClick={() => handleTypeChange('outgoing')}
        >
          Outgoing
        </button>
        <button
          type="button"
          className={`pill-tab ${type === 'income' ? 'is-active' : ''}`}
          onClick={() => handleTypeChange('income')}
        >
          Income
        </button>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="amount">Amount</label>
        <input
          id="amount"
          type="number"
          step="0.01"
          min="0.01"
          className="input input--amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          inputMode="decimal"
        />
      </div>

      <div className="field">
        <span className="field__label">Category</span>
        <CategoryPicker categories={filteredCategories} value={categoryId} onChange={setCategoryId} />
      </div>

      <div className="grid grid--2">
        <div className="field">
          <label className="field__label" htmlFor="member">Member</label>
          <select id="member" className="select" value={memberId} onChange={(e) => setMemberId(e.target.value)}>
            <option value="">Household / Shared</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>{member.name}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
      </div>

      <div className="field">
        <label className="field__label" htmlFor="description">Description</label>
        <input
          id="description"
          className="input"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          placeholder="e.g. Weekly shop"
        />
      </div>

      <div className="checkbox-row">
        <input
          id="is_recurring"
          type="checkbox"
          checked={isRecurring}
          onChange={(e) => setIsRecurring(e.target.checked)}
        />
        <label htmlFor="is_recurring">This looks recurring</label>
      </div>

      {isRecurring && (
        <div className="field">
          <label className="field__label" htmlFor="recurrence_label">Frequency</label>
          <select
            id="recurrence_label"
            className="select"
            value={recurrenceLabel}
            onChange={(e) => setRecurrenceLabel(e.target.value)}
          >
            {RECURRENCE_OPTIONS.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </div>
      )}

      <div className="field">
        <label className="field__label" htmlFor="notes">Notes (optional)</label>
        <textarea id="notes" className="textarea" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      {error && <p className="field__error">{error}</p>}

      <div className="row">
        <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? 'Saving…' : initial.id ? 'Save changes' : 'Add transaction'}
        </button>
      </div>
    </form>
  );
}
