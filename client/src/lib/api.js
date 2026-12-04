const configuredApi = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';
export const API_BASE = configuredApi.trim().replace(/\/+$/, '');

export async function request(path, options = {}) {
  const token = localStorage.getItem('nasim_admin_token');
  const headers = { ...options.headers };
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path.startsWith('/') ? path : `/${path}`}`, {
      ...options, headers, cache: 'no-store'
    });
  } catch (error) {
    throw new Error(`Cannot connect to the backend at ${API_BASE}. Make sure the server is running on port 5001 and VITE_API_URL is correct.`);
  }

  const responseText = await response.text();
  let data = {};
  if (responseText) {
    try { data = JSON.parse(responseText); }
    catch { data = { message: responseText.slice(0, 240) }; }
  }
  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/login' && path !== '/auth/forgot-password' && path !== '/auth/reset-password') {
      localStorage.removeItem('nasim_admin_token');
    }
    throw new Error(data.message || `Request failed (${response.status}).`);
  }
  return data;
}

export const api = {
  content: () => request('/content'),
  save: (key, value) => request(`/content/${encodeURIComponent(key)}`, { method: 'PUT', body: JSON.stringify({ value }) }),
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => request('/auth/me'),
  requestPasswordReset: email => request('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (email, code, newPassword) => request('/auth/reset-password', { method: 'POST', body: JSON.stringify({ email, code, newPassword }) }),
  upload: (dataUrl, folder) => request('/upload', { method: 'POST', body: JSON.stringify({ dataUrl, folder }) }),
  contact: payload => request('/contact', { method: 'POST', body: JSON.stringify(payload) }),
  messages: () => request('/contact'),
  markRead: id => request(`/contact/${id}/read`, { method: 'PATCH', body: '{}' })
};
