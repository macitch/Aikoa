const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('access_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function apiPost<T>(endpoint: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: getAuthHeaders(),
    mode: 'cors',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let errorMessage = 'An unexpected error occurred.';
    try {
      const errorData = await res.json();
      errorMessage = errorData.detail || errorMessage;
    } catch (_) {}
    throw new Error(errorMessage);
  }

  return res.json();
}

export async function apiGet<T>(endpoint: string): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'GET',
    headers: getAuthHeaders(),
    mode: 'cors',
  });

  if (!res.ok) {
    let errorMessage = 'An unexpected error occurred.';
    try {
      const errorData = await res.json();
      errorMessage = errorData.detail || errorMessage;
    } catch (_) {}
    throw new Error(errorMessage);
  }

  return res.json();
}

export async function apiPut<T>(endpoint: string, body: any): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    mode: 'cors',
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let errorMessage = 'An unexpected error occurred.';
    try {
      const errorData = await res.json();
      errorMessage = errorData.detail || errorMessage;
    } catch (_) {}
    throw new Error(errorMessage);
  }

  return res.json();
}

export async function apiDelete(endpoint: string): Promise<void> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
    mode: 'cors',
  });

  if (!res.ok) {
    let errorMessage = 'An unexpected error occurred.';
    try {
      const errorData = await res.json();
      errorMessage = errorData.detail || errorMessage;
    } catch (_) {}
    throw new Error(errorMessage);
  }
}
