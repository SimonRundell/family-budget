import CategoryIcon from '../UI/CategoryIcon';
import EmptyState from '../UI/EmptyState';
import { formatCurrency } from '../../utils/format';
import { ChartBar } from '@phosphor-icons/react';

/**
 * A scannable, colour-coded breakdown of spend/income by category.
 * @param {{categoryData:object[],currency:string}} props
 */
export default function CategoryBreakdownChart({ categoryData, currency }) {
  if (categoryData.length === 0) {
    return <EmptyState icon={<ChartBar size={40} />} title="No transactions in this range" />;
  }

  const max = Math.max(...categoryData.map((c) => c.total));

  return (
    <ul className="stack">
      {categoryData.map((category) => (
        <li key={category.category_id} className="stack stack--tight">
          <div className="row row--between">
            <span className="row text-sm">
              <span
                className="icon-chip icon-chip--sm"
                style={{ '--chip-colour': category.colour, '--chip-colour-tint': `${category.colour}22` }}
              >
                <CategoryIcon name={category.icon} size={16} color={category.colour} />
              </span>
              {category.name}
            </span>
            <span className="text-sm text-muted">{formatCurrency(category.total, currency)}</span>
          </div>
          <div className="progress-bar">
            <div
              className="progress-bar__fill"
              style={{ width: `${(category.total / max) * 100}%`, background: category.colour }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
