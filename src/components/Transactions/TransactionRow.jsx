import { ArrowsClockwise, PencilSimple, Trash } from '@phosphor-icons/react';
import CategoryIcon from '../UI/CategoryIcon';
import { formatCurrency, formatDate } from '../../utils/format';

/**
 * A single transaction list row with edit/delete actions.
 * @param {{transaction:object,currency:string,onEdit:Function,onDelete:Function}} props
 */
export default function TransactionRow({ transaction, currency, onEdit, onDelete }) {
  return (
    <li className="transaction-row">
      <span
        className="icon-chip"
        style={{ '--chip-colour': transaction.category_colour, '--chip-colour-tint': `${transaction.category_colour}22` }}
      >
        <CategoryIcon name={transaction.category_icon} color={transaction.category_colour} />
      </span>
      <span className="transaction-row__body">
        <span className="transaction-row__title row">
          {transaction.description}
          {!!transaction.is_recurring && <ArrowsClockwise size={14} className="text-faint" />}
        </span>
        <span className="transaction-row__meta">
          {transaction.category_name} · {transaction.member_name || 'Household'} · {formatDate(transaction.date)}
        </span>
      </span>
      <span className={`amount amount--${transaction.type}`}>
        {transaction.type === 'outgoing' ? '-' : '+'}{formatCurrency(transaction.amount, currency)}
      </span>
      <button type="button" className="btn btn--icon btn--ghost" onClick={() => onEdit(transaction)} aria-label="Edit">
        <PencilSimple size={18} />
      </button>
      <button type="button" className="btn btn--icon btn--ghost" onClick={() => onDelete(transaction)} aria-label="Delete">
        <Trash size={18} />
      </button>
    </li>
  );
}
