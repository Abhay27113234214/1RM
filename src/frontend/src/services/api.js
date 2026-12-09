export const API_BASE = import.meta.env.VITE_API_URL || '/api';

export function getToken() {
  return sessionStorage.getItem('token');
}

export function setToken(token) {
  if (token) {
    sessionStorage.setItem('token', token);
  }
}

export function clearSessionStorage() {
  sessionStorage.removeItem('token');
}

export async function apiFetch(path, options = {}) {
  const token = getToken();
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(options.headers || {}),
  };

  if (token && !headers.Authorization) {
    headers.Authorization = `Bearer ${token}`;
  }

  let body = options.body;
  if (body && !isFormData && typeof body !== 'string') {
    if (!headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
      body,
    });

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { success: response.ok };
    }

    if (data && typeof data === 'object' && !Array.isArray(data)) {
      return {
        ...data,
        _httpStatus: response.status,
        _ok: response.ok,
      };
    }

    return data;
  } catch (error) {
    return {
      success: false,
      reason: 'network_error',
      error: error?.message || 'Network error',
    };
  }
}
