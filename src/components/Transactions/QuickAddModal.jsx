import { useEffect, useState } from 'react';
import { Copy, Plus } from '@phosphor-icons/react';
import Modal from '../UI/Modal';
import TransactionForm from './TransactionForm';
import CategoryIcon from '../UI/CategoryIcon';
import { listTransactions } from '../../api/transactions';
import { formatCurrency, formatDate } from '../../utils/format';

/**
 * Quick-add entry point: offers a "duplicate last" list for fast re-entry of
 * regular bills, or a blank form for a new transaction.
 * @param {{onClose:Function}} props
 */
export default function QuickAddModal({ onClose }) {
  const [recent, setRecent] = useState([]);
  const [initial, setInitial] = useState(null);

  useEffect(() => {
    listTransactions({ page: 1, per_page: 5 }).then((result) => setRecent(result.items));
  }, []);

  const startFromRecent = (transaction) => {
    setInitial({
      type: transaction.type,
      category_id: transaction.category_id,
      member_id: transaction.member_id,
      amount: transaction.amount,
      description: transaction.description,
      date: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <Modal title="Quick add" onClose={onClose}>
      {initial === null ? (
        <div className="stack">
          <button type="button" className="btn btn--accent btn--block" onClick={() => setInitial({})}>
            <Plus size={18} /> New transaction
          </button>

          {recent.length > 0 && (
            <>
              <p className="text-sm text-muted">Or duplicate a recent entry</p>
              <ul className="stack">
                {recent.map((transaction) => (
                  <li key={transaction.id}>
                    <button
                      type="button"
                      className="transaction-row transaction-row--button"
                      onClick={() => startFromRecent(transaction)}
                    >
                      <span className="icon-chip" style={{ '--chip-colour': transaction.category_colour, '--chip-colour-tint': `${transaction.category_colour}22` }}>
                        <CategoryIcon name={transaction.category_icon} color={transaction.category_colour} />
                      </span>
                      <span className="transaction-row__body">
                        <span className="transaction-row__title">{transaction.description}</span>
                        <span className="transaction-row__meta">{transaction.category_name} · {formatDate(transaction.date)}</span>
                      </span>
                      <span className={`amount amount--${transaction.type}`}>{formatCurrency(transaction.amount)}</span>
                      <Copy size={18} />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      ) : (
        <TransactionForm initial={initial} onSaved={onClose} onCancel={onClose} />
      )}
    </Modal>
  );
}
