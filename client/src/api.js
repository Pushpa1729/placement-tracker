async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.errors ? data.errors.join(', ') : data.message || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}

const json = (method, body) => ({ method, body: JSON.stringify(body) });

export const register = (body) => request('/auth/register', json('POST', body));
export const login = (body) => request('/auth/login', json('POST', body));

export const listApps = ({ status = '', q = '' } = {}) => {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (q) params.set('q', q);
  const qs = params.toString();
  return request(`/applications${qs ? `?${qs}` : ''}`);
};
export const getSummary = () => request('/applications/summary');
export const getReminders = () => request('/applications/reminders');
export const createApp = (body) => request('/applications', json('POST', body));
export const updateApp = (id, body) => request(`/applications/${id}`, json('PUT', body));
export const setStatus = (id, status) => request(`/applications/${id}/status`, json('PATCH', { status }));
export const deleteApp = (id) => request(`/applications/${id}`, { method: 'DELETE' });
export const googleLogin = (credential) => request('/auth/google', json('POST', { credential }));
