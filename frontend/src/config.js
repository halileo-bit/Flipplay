export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api'
).replace(/\/+$/, '');

export const STORAGE_KEYS = {
  token: 'flipplay_jwt_token',
  role: 'flipplay_user_role',
  user: 'flipplay_user_profile',
};
