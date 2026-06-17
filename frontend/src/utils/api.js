const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const api = async (endpoint, options = {}) => {
  const token = localStorage.getItem('token');
  let res;
  try {
    res = await fetch(`${BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    });
  } catch (e) {
    throw new Error(`Network error: could not reach API at ${BASE}. ${e.message}`);
  }

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    // non-JSON response or empty body
  }

  if (!res.ok) {
    const msg = (data && (data.message || data.error)) || `Request failed with status ${res.status}`;
    throw new Error(msg);
  }

  return data;
};
