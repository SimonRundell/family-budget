import CategoryIcon from '../UI/CategoryIcon';
import ProgressBar from '../UI/ProgressBar';
import StatusBadge from '../UI/StatusBadge';
import EmptyState from '../UI/EmptyState';
import { formatCurrency } from '../../utils/format';
import { Target } from '@phosphor-icons/react';

/**
 * Budget-vs-actual bars, over-budget categories surfaced first.
 * @param {{budgets:object[],currency:string,limit?:number}} props
 */
export default function BudgetProgressList({ budgets, currency, limit = 5 }) {
  if (budgets.length === 0) {
    return (
      <EmptyState
        icon={<Target size={40} />}
        title="No budgets set yet"
        description="Set a target for a category to see how you're tracking here."
      />
    );
  }

  return (
    <ul className="stack">
      {budgets.slice(0, limit).map((budget) => (
        <li key={budget.budget_id} className="budget-row">
          <div className="row row--between">
            <span className="row">
              <span className="icon-chip icon-chip--sm" style={{ '--chip-colour': budget.category_colour, '--chip-colour-tint': `${budget.category_colour}22` }}>
                <CategoryIcon name={budget.category_icon} size={16} color={budget.category_colour} />
              </span>
              {budget.category_name}
              {budget.member_name && <span className="text-faint text-sm">· {budget.member_name}</span>}
            </span>
            <StatusBadge status={budget.status} />
          </div>
          <ProgressBar percentage={budget.percentage} />
          <div className="row row--between text-sm text-muted">
            <span>{formatCurrency(budget.actual_amount, currency)} spent</span>
            <span>of {formatCurrency(budget.budget_amount, currency)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
