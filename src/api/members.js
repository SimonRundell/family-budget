import { getApi } from './client';

/**
 * Lists active family members.
 * @returns {Promise<object[]>}
 */
export async function listMembers() {
  const { data } = await getApi().get('/members');
  return data.data;
}

/**
 * Creates a new member.
 * @param {{name:string,colour?:string,icon?:string,sort_order?:number}} payload
 * @returns {Promise<{id:number}>}
 */
export async function createMember(payload) {
  const { data } = await getApi().post('/members', payload);
  return data.data;
}

/**
 * Updates a member.
 * @param {number} id
 * @param {object} payload
 * @returns {Promise<{id:number}>}
 */
export async function updateMember(id, payload) {
  const { data } = await getApi().put(`/members/${id}`, payload);
  return data.data;
}

/**
 * Deactivates (soft-deletes) a member.
 * @param {number} id
 * @returns {Promise<{id:number}>}
 */
export async function deleteMember(id) {
  const { data } = await getApi().delete(`/members/${id}`);
  return data.data;
}
