import { getApi } from './client';

/**
 * Lists active categories, optionally filtered by type.
 * @param {{type?: 'income'|'outgoing'}} [params]
 * @returns {Promise<object[]>}
 */
export async function listCategories(params = {}) {
  const { data } = await getApi().get('/categories', { params });
  return data.data;
}

/**
 * Creates a new category.
 * @param {{name:string,type:'income'|'outgoing',icon?:string,colour?:string,sort_order?:number}} payload
 * @returns {Promise<{id:number}>}
 */
export async function createCategory(payload) {
  const { data } = await getApi().post('/categories', payload);
  return data.data;
}

/**
 * Updates a category.
 * @param {number} id
 * @param {object} payload
 * @returns {Promise<{id:number}>}
 */
export async function updateCategory(id, payload) {
  const { data } = await getApi().put(`/categories/${id}`, payload);
  return data.data;
}

/**
 * Deactivates (soft-deletes) a category.
 * @param {number} id
 * @returns {Promise<{id:number}>}
 */
export async function deleteCategory(id) {
  const { data } = await getApi().delete(`/categories/${id}`);
  return data.data;
}
