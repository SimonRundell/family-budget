import { useCallback, useEffect, useState } from 'react';
import { Plus, Wallet } from '@phosphor-icons/react';
import { useAuth } from '../hooks/useAuth';
import { useFamily } from '../hooks/useFamily';
import { fetchBudgetVsActual } from '../api/reports';
import { onTransactionsChanged } from '../utils/events';
import Modal from '../components/UI/Modal';
import EmptyState from '../components/UI/EmptyState';
import CategoryIcon from '../components/UI/CategoryIcon';
import ProgressBar from '../components/UI/ProgressBar';
import StatusBadge from '../components/UI/StatusBadge';
import BudgetForm from '../components/Budgets/BudgetForm';
import { formatCurrency } from '../utils/format';

/**
 * Budget target setting and budget-vs-actual tracking.
 */
export default function BudgetsPage() {
  const { family } = useAuth();
  const { selectedMemberId } = useFamily();
  const [budgets, setBudgets] = useState([]);
  const [period, setPeriod] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = useCallback(async () => {
    const params = {};
    if (period) params.period = period;
    if (selectedMemberId !== 'all') params.member_id = selectedMemberId;
    const result = await fetchBudgetVsActual(params);
    setBudgets(result.budgets);
  }, [period, selectedMemberId]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
    return onTransactionsChanged(() => load());
  }, [load]);

  const handleSaved = () => {
    setAdding(false);
    setEditing(null);
    load();
  };

  return (
    <div className="stack stack--lg">
      <div className="row row--between row--wrap">
        <h1 className="display-lg">Budgets</h1>
        <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
          <Plus size={18} /> Set a budget
        </button>
      </div>

      <div className="pill-tabs">
        <button type="button" className={`pill-tab ${period === '' ? 'is-active' : ''}`} onClick={() => setPeriod('')}>All</button>
        <button type="button" className={`pill-tab ${period === 'monthly' ? 'is-active' : ''}`} onClick={() => setPeriod('monthly')}>Monthly</button>
        <button type="button" className={`pill-tab ${period === 'annual' ? 'is-active' : ''}`} onClick={() => setPeriod('annual')}>Annual</button>
      </div>

      {loading ? (
        <p className="text-muted">Loading budgets…</p>
      ) : budgets.length === 0 ? (
        <EmptyState icon={<Wallet size={40} />} title="No budgets set yet" description="Set a target for a category to start tracking progress." />
      ) : (
        <ul className="stack">
          {budgets.map((budget) => (
            <li key={budget.budget_id} className="card budget-row">
              <div className="row row--between">
                <span className="row">
                  <span
                    className="icon-chip"
                    style={{ '--chip-colour': budget.category_colour, '--chip-colour-tint': `${budget.category_colour}22` }}
                  >
                    <CategoryIcon name={budget.category_icon} color={budget.category_colour} />
                  </span>
                  <span>
                    <span className="transaction-row__title row">{budget.category_name}</span>
                    <span className="transaction-row__meta">
                      {budget.member_name || 'Whole household'} · {budget.period}
                    </span>
                  </span>
                </span>
                <StatusBadge status={budget.status} />
              </div>
              <ProgressBar percentage={budget.percentage} />
              <div className="row row--between text-sm text-muted">
                <span>{formatCurrency(budget.actual_amount, family?.currency)} spent</span>
                <span>of {formatCurrency(budget.budget_amount, family?.currency)}</span>
              </div>
              <div className="row">
                <button type="button" className="btn btn--secondary btn--sm" onClick={() => setEditing(budget)}>
                  Adjust budget
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {adding && (
        <Modal title="Set a budget" onClose={() => setAdding(false)}>
          <BudgetForm onSaved={handleSaved} onCancel={() => setAdding(false)} />
        </Modal>
      )}

      {editing && (
        <Modal title="Adjust budget" onClose={() => setEditing(null)}>
          <BudgetForm initial={editing} onSaved={handleSaved} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}
