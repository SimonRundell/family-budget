import { getApi } from './client';

/**
 * Lists transactions with optional filters and pagination.
 * @param {{member_id?:number,category_id?:number,type?:string,from?:string,to?:string,page?:number,per_page?:number}} [params]
 * @returns {Promise<{items:object[],page:number,per_page:number,total:number,total_pages:number}>}
 */
export async function listTransactions(params = {}) {
  const { data } = await getApi().get('/transactions', { params });
  return data.data;
}

/**
 * Creates a new transaction.
 * @param {object} payload
 * @returns {Promise<{id:number}>}
 */
export async function createTransaction(payload) {
  const { data } = await getApi().post('/transactions', payload);
  return data.data;
}

/**
 * Updates a transaction.
 * @param {number} id
 * @param {object} payload
 * @returns {Promise<{id:number}>}
 */
export async function updateTransaction(id, payload) {
  const { data } = await getApi().put(`/transactions/${id}`, payload);
  return data.data;
}

/**
 * Permanently deletes a transaction.
 * @param {number} id
 * @returns {Promise<{id:number}>}
 */
export async function deleteTransaction(id) {
  const { data } = await getApi().delete(`/transactions/${id}`);
  return data.data;
}
