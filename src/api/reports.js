import { getApi } from './client';

/**
 * Fetches income/outgoing/net totals for a date range.
 * @param {{from?:string,to?:string}} [params]
 * @returns {Promise<object>}
 */
export async function fetchSummary(params = {}) {
  const { data } = await getApi().get('/reports/summary', { params });
  return data.data;
}

/**
 * Fetches spend/income totals grouped by category.
 * @param {{from?:string,to?:string}} [params]
 * @returns {Promise<object>}
 */
export async function fetchByCategory(params = {}) {
  const { data } = await getApi().get('/reports/by-category', { params });
  return data.data;
}

/**
 * Fetches income/outgoing totals grouped by member.
 * @param {{from?:string,to?:string}} [params]
 * @returns {Promise<object>}
 */
export async function fetchByMember(params = {}) {
  const { data } = await getApi().get('/reports/by-member', { params });
  return data.data;
}

/**
 * Fetches budget vs actual spend comparisons.
 * @param {{period?:string,from?:string,to?:string}} [params]
 * @returns {Promise<object>}
 */
export async function fetchBudgetVsActual(params = {}) {
  const { data } = await getApi().get('/reports/budget-vs-actual', { params });
  return data.data;
}

/**
 * Fetches a monthly income/outgoing/net trend series.
 * @param {{months?:number}} [params]
 * @returns {Promise<object>}
 */
export async function fetchTrend(params = {}) {
  const { data } = await getApi().get('/reports/trend', { params });
  return data.data;
}
