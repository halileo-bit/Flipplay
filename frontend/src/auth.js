import { STORAGE_KEYS } from './config.js';

export function getToken() {
  return localStorage.getItem(STORAGE_KEYS.token) || '';
}

export function getUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.user);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function getRole() {
  if (!getToken()) {
    return '';
  }

  const storedRole = localStorage.getItem(STORAGE_KEYS.role);
  if (storedRole) {
    return storedRole;
  }

  return getUser()?.role || '';
}

export function isAuthenticated() {
  return Boolean(getToken());
}

export function saveAuth({ token, user }) {
  if (token) {
    localStorage.setItem(STORAGE_KEYS.token, token.trim());
  }

  const resolvedRole = user?.role || 'user';
  localStorage.setItem(STORAGE_KEYS.role, resolvedRole);

  if (user) {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }
}

export function clearAuth() {
  localStorage.removeItem(STORAGE_KEYS.token);
  localStorage.removeItem(STORAGE_KEYS.role);
  localStorage.removeItem(STORAGE_KEYS.user);
}
