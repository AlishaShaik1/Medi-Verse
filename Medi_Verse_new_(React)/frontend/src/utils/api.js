const API_BASE = '/api';

export async function apiFetch(path, options = {}) {
    const url = `${API_BASE}${path}`;
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };

    const res = await fetch(url, { ...options, headers });
    const data = await res.json();

    if (!res.ok) {
        throw new Error(data.message || data.error || `Request failed (${res.status})`);
    }
    return data;
}

export function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem('mediverse_user'));
    } catch {
        return null;
    }
}
