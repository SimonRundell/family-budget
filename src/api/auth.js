import { getApi } from './client';

/**
 * Registers a new family account.
 * @param {{family_name:string,email:string,password:string,currency?:string}} payload
 * @returns {Promise<{token:string,family:object}>}
 */
export async function register(payload) {
  const { data } = await getApi().post('/auth/register', payload);
  return data.data;
}

/**
 * Logs a family in.
 * @param {{email:string,password:string}} payload
 * @returns {Promise<{token:string,family:object}>}
 */
export async function login(payload) {
  const { data } = await getApi().post('/auth/login', payload);
  return data.data;
}

/**
 * Requests a password reset email/token.
 * @param {string} email
 * @returns {Promise<{message:string,dev_token?:string}>}
 */
export async function forgotPassword(email) {
  const { data } = await getApi().post('/auth/forgot-password', { email });
  return data.data;
}

/**
 * Completes a password reset with a token.
 * @param {string} token
 * @param {string} password
 * @returns {Promise<{message:string}>}
 */
export async function resetPassword(token, password) {
  const { data } = await getApi().post('/auth/reset-password', { token, password });
  return data.data;
}
