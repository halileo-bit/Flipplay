import './styles/main.css';
import { setUnauthorizedHandler } from './api.js';
import { clearAuth } from './auth.js';
import { initRouter, navigate } from './router.js';
import { setFlash } from './ui.js';

setUnauthorizedHandler(() => {
  document.querySelectorAll('dialog[open]').forEach((dialog) => {
    dialog.close();
  });
  clearAuth();
  setFlash('Permintaan ditolak (401): Sesi berakhir atau token tidak valid. Silakan login kembali.', 'error');
  navigate('/login', { replace: true });
});

initRouter();
