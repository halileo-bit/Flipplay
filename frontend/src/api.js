import { API_BASE_URL } from './config.js';
import { getToken } from './auth.js';

export class ApiError extends Error {
  constructor(message, status = 0, errors = null, code = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.code = code;
  }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function apiFetch(endpoint, options = {}) {
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${path}`;

  const headers = new Headers(options.headers || {});
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }

  let body = options.body;
  if (body !== undefined && body !== null && !(body instanceof FormData)) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    if (typeof body !== 'string') {
      body = JSON.stringify(body);
    }
  }

  const token = getToken();
  if (token && !options.omitAuth && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, {
    method: options.method || 'GET',
    headers,
    body,
  });

  const rawText = await response.text();
  let data = null;
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = { message: rawText };
    }
  }

  if (!response.ok) {
    const message = data?.message || `Permintaan gagal (HTTP ${response.status}).`;

    if (response.status === 401 && !options.skipAuthRedirect && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler(message);
    }

    throw new ApiError(message, response.status, data?.errors || null, data?.error || null);
  }

  return data;
}

export function formatApiError(err) {
  if (err instanceof ApiError) {
    if (err.status === 401) {
      return 'Sesi berakhir atau token tidak valid (401). Silakan login kembali.';
    }
    if (err.status === 403) {
      return 'Akses ditolak (403): Akun Anda tidak memiliki hak akses untuk fitur ini.';
    }
    return err.message;
  }

  if (err instanceof TypeError) {
    return 'Gagal terhubung ke server API. Pastikan backend Laravel berjalan dan konfigurasi CORS aktif.';
  }

  return err?.message || 'Terjadi kesalahan saat memproses permintaan.';
}
