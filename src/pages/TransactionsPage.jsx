import { useCallback, useEffect, useState } from 'react';
import { Plus, Receipt } from '@phosphor-icons/react';
import { useAuth } from '../hooks/useAuth';
import { useFamily } from '../hooks/useFamily';
import { deleteTransaction, listTransactions } from '../api/transactions';
import { emitTransactionsChanged, onTransactionsChanged } from '../utils/events';
import Modal from '../components/UI/Modal';
import EmptyState from '../components/UI/EmptyState';
import TransactionForm from '../components/Transactions/TransactionForm';
import TransactionRow from '../components/Transactions/TransactionRow';

const PER_PAGE = 20;

/**
 * Confirms and deletes a transaction, then notifies listeners to refetch.
 * @param {object} transaction
 */
async function handleDelete(transaction) {
  if (!window.confirm(`Delete "${transaction.description}"?`)) return;
  await deleteTransaction(transaction.id);
  emitTransactionsChanged();
}

/**
 * Transaction list with filters, pagination, and add/edit/delete actions.
 */
export default function TransactionsPage() {
  const { family } = useAuth();
  const { categories, selectedMemberId } = useFamily();
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [type, setType] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);

  const load = useCallback(async () => {
    const params = { page, per_page: PER_PAGE };
    if (selectedMemberId !== 'all') params.member_id = selectedMemberId;
    if (type) params.type = type;
    if (categoryId) params.category_id = categoryId;
    if (from) params.from = from;
    if (to) params.to = to;

    const result = await listTransactions(params);
    setItems(result.items);
    setTotalPages(result.total_pages);
  }, [page, selectedMemberId, type, categoryId, from, to]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
    return onTransactionsChanged(() => load());
  }, [load]);

  useEffect(() => setPage(1), [selectedMemberId, type, categoryId, from, to]);

  return (
    <div className="stack stack--lg">
      <div className="row row--between row--wrap">
        <h1 className="display-lg">Transactions</h1>
        <button type="button" className="btn btn--primary" onClick={() => setAdding(true)}>
          <Plus size={18} /> Add transaction
        </button>
      </div>

      <div className="card card--tight row row--wrap">
        <select className="select" aria-label="Filter by type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="outgoing">Outgoing</option>
        </select>
        <select className="select" aria-label="Filter by category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
        <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
      </div>

      {loading ? (
        <p className="text-muted">Loading transactions…</p>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Receipt size={40} />}
          title="No transactions found"
          description="Try widening your filters, or add your first transaction."
        />
      ) : (
        <>
          <ul className="stack">
            {items.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                currency={family?.currency}
                onEdit={setEditing}
                onDelete={handleDelete}
              />
            ))}
          </ul>

          {totalPages > 1 && (
            <div className="row row--center">
              <button type="button" className="btn btn--secondary btn--sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </button>
              <span className="text-sm text-muted">Page {page} of {totalPages}</span>
              <button type="button" className="btn btn--secondary btn--sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </button>
            </div>
          )}
        </>
      )}

      {adding && (
        <Modal title="Add transaction" onClose={() => setAdding(false)}>
          <TransactionForm onSaved={() => setAdding(false)} onCancel={() => setAdding(false)} />
        </Modal>
      )}

      {editing && (
        <Modal title="Edit transaction" onClose={() => setEditing(null)}>
          <TransactionForm initial={editing} onSaved={() => setEditing(null)} onCancel={() => setEditing(null)} />
        </Modal>
      )}
    </div>
  );
}
