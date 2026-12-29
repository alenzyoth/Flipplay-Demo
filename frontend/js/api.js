import { API_BASE_URL } from './config.js';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');               // null jika belum login
  const headers = {
    Accept: 'application/json',                              
    ...options.headers,                                      
  };
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';            
  }
  if (token) headers.Authorization = `Bearer ${token}`;      // lampirkan JWT hanya jika ada

  const response = await fetch(`${API_BASE_URL}${endpoint}`, { ...options, headers });
  const body = response.status === 204
    ? null                                                   // 204 tidak punya isi
    : await response.json().catch(() => null);               // respons non-JSON tidak membuat crash

  if (!response.ok) {                                      
    if (response.status === 401 && token) localStorage.removeItem('token'); // token basi dibuang
    const error = new Error(body?.message || `Kesalahan server (${response.status})`);
    error.status = response.status;                          // dipakai UI untuk membedakan 401/403/422
    error.errors = body?.errors ?? {};                       // detail validasi per field
    throw error;
  }
  return body;
}

// Lapisan data: UI tidak perlu tahu URL maupun method HTTP.
export const bookApi = {
  list: (page = 1) => apiFetch(`/books?page=${page}`),
  create: (book) => apiFetch('/books', { method: 'POST', body: JSON.stringify(book) }),
  remove: (id) => apiFetch(`/books/${id}`, { method: 'DELETE' }),
};

export async function login(credentials) {
  const result = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify(credentials) });
  localStorage.setItem('token', result.token);
}
