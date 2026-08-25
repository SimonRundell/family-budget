import axios from 'axios';

let apiClient = null;

/**
 * Fetches .config.json and builds the shared axios instance. Must be
 * awaited once before the app renders (see main.jsx).
 * @returns {Promise<import('axios').AxiosInstance>}
 */
export async function initApi() {
  const response = await fetch('/.config.json', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Could not load .config.json (HTTP ${response.status}).`);
  }
  const config = await response.json();

  apiClient = axios.create({ baseURL: config.apiBaseUrl });

  apiClient.interceptors.request.use((requestConfig) => {
    const token = localStorage.getItem('fb_token_v1');
    if (token) {
      requestConfig.headers.Authorization = `Bearer ${token}`;
    }
    return requestConfig;
  });

  apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('fb_token_v1');
        localStorage.removeItem('fb_family_v1');
        if (!window.location.pathname.startsWith('/login')) {
          window.location.href = '/login';
        }
      }
      return Promise.reject(error);
    }
  );

  return apiClient;
}

/**
 * Returns the shared axios instance. Throws if initApi() has not resolved yet.
 * @returns {import('axios').AxiosInstance}
 */
export function getApi() {
  if (!apiClient) {
    throw new Error('API client not initialized — call initApi() first.');
  }
  return apiClient;
}
