const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

function buildUrl(path, params) {
  const url = new URL(`${API_BASE_URL}${path}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, value);
      }
    });
  }

  return url.toString();
}

export async function apiRequest(path, { method = 'GET', data, params } = {}) {
  const response = await fetch(buildUrl(path, params), {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    body: data ? JSON.stringify(data) : undefined,
  });

  const payload = await response.json().catch(() => ({
    success: false,
    message: 'The server returned an unreadable response.',
  }));

  if (!response.ok || payload.success === false) {
    const error = new Error(payload.message || 'Request failed.');
    error.payload = payload;
    throw error;
  }

  return payload;
}
