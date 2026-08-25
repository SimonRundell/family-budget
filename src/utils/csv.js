import { listTransactions } from '../api/transactions';

/**
 * Fetches every transaction matching the given filters (paging through the
 * API) and triggers a CSV file download in the browser.
 * @param {{from?:string,to?:string,member_id?:number|string}} filters
 */
export async function downloadTransactionsCsv(filters = {}) {
  const rows = [];
  let page = 1;
  let totalPages = 1;

  do {
    const result = await listTransactions({ ...filters, page, per_page: 100 });
    rows.push(...result.items);
    totalPages = result.total_pages;
    page += 1;
  } while (page <= totalPages);

  const header = ['Date', 'Type', 'Category', 'Member', 'Description', 'Amount', 'Recurring'];
  const lines = rows.map((r) => [
    r.date,
    r.type,
    r.category_name,
    r.member_name || 'Household',
    `"${(r.description || '').replace(/"/g, '""')}"`,
    r.amount,
    r.recurrence_label || '',
  ].join(','));

  const csv = [header.join(','), ...lines].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `transactions-${filters.from || 'all'}-to-${filters.to || 'now'}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
