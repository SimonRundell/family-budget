import { getApi } from './client';

/**
 * Sets a budget (inserts a new effective_from-dated row).
 * @param {object} payload
 * @returns {Promise<{id:number}>}
 */
export async function createBudget(payload) {
  const { data } = await getApi().post('/budgets', payload);
  return data.data;
}

/**
 * Corrects an existing budget row in place.
 * @param {number} id
 * @param {object} payload
 * @returns {Promise<{id:number}>}
 */
export async function updateBudget(id, payload) {
  const { data } = await getApi().put(`/budgets/${id}`, payload);
  return data.data;
}
