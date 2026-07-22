// Talks to the Node/Express + MySQL backend (deployed on Render), replacing
// the old Supabase client. Falls back gracefully if VITE_API_URL isn't set
// or the backend is unreachable — App.tsx keeps using local/static data then.

const API_URL = (import.meta.env.VITE_API_URL as string) || '';
const ADMIN_KEY = (import.meta.env.VITE_ADMIN_API_KEY as string) || '';

async function request(path: string, options: RequestInit = {}) {
  if (!API_URL) {
    throw new Error('VITE_API_URL is not set');
  }
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getProducts: () => request('/api/products'),

  // Bulk upsert used by the Admin Panel.
  saveProducts: (products: any[]) =>
    request('/api/products', {
      method: 'PUT',
      headers: { 'x-admin-key': ADMIN_KEY },
      body: JSON.stringify(products),
    }),

  getAdminSettings: () => request('/api/admin-settings'),

  saveAdminSettings: (settings: Record<string, unknown>) =>
    request('/api/admin-settings', {
      method: 'PUT',
      headers: { 'x-admin-key': ADMIN_KEY },
      body: JSON.stringify(settings),
    }),
};
