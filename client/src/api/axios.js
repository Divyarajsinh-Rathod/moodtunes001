import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'moodtunes_token';

let unauthorizedHandler = null;
let errorToastHandler = null;

export function registerAxiosHandlers({ onUnauthorized, onError } = {}) {
  if (typeof onUnauthorized === 'function') {
    unauthorizedHandler = onUnauthorized;
  }
  if (typeof onError === 'function') {
    errorToastHandler = onError;
  }
}

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignore localStorage access errors in restricted environments
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const message =
      error.response?.data?.message ||
      error.message ||
      'An unexpected error occurred';

    const isAuthCredentialRequest =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthCredentialRequest) {
      try {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
      } catch {
        // ignore
      }
      if (unauthorizedHandler) {
        unauthorizedHandler();
      }
    }

    if (!error.config?._skipToast && errorToastHandler) {
      errorToastHandler(message);
    }

    return Promise.reject(error);
  }
);

export default api;
