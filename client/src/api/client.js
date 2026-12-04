// All calls to the Stridely backend live here. Pages never call fetch directly.
// Endpoints and shapes follow docs/api-contract.md exactly.
import { useMemo } from 'react';
import { useSession } from '../auth/SessionProvider.jsx';

// node-react stack profile: the Express API runs on port 3001.
export const API_BASE = 'http://localhost:3001';

const TOKEN_KEY = 'stridely_access_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function storeToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// The session provider registers a handler so any 401 logs the user out.
let unauthorizedHandler = () => {};
export function setUnauthorizedHandler(fn) {
  unauthorizedHandler = fn;
}

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request(method, path, { body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // A 401 on a protected call means the session is gone: clear it.
    if (res.status === 401 && token) {
      clearStoredToken();
      unauthorizedHandler();
    }
    throw new ApiError(data?.message || 'Something went wrong. Please try again.', res.status, data?.error);
  }
  return data;
}

// Public auth calls (no token).
export const authApi = {
  signup: (name, email, password) => request('POST', '/auth/signup', { body: { name, email, password } }),
  login: (email, password) => request('POST', '/auth/login', { body: { email, password } }),
  me: (token) => request('GET', '/auth/me', { token }),
};

// Protected calls, bound to a token.
function buildApi(token) {
  return {
    listActivities: () => request('GET', '/activities', { token }),
    myActivities: () => request('GET', '/me/activities', { token }),
    createActivity: (activity) => request('POST', '/activities', { token, body: activity }),
    deleteActivity: (id) => request('DELETE', `/activities/${id}`, { token }),
    giveKudos: (id) => request('POST', `/activities/${id}/kudos`, { token }),
    removeKudos: (id) => request('DELETE', `/activities/${id}/kudos`, { token }),
  };
}

// Hook: returns the API functions bound to the current access token.
export function useApi() {
  const { accessToken } = useSession();
  return useMemo(() => buildApi(accessToken), [accessToken]);
}
