import { ApiError, apiFetch, formatApiError } from '../api.js';
import { getUser, isAuthenticated } from '../auth.js';
import {
  applyValidationErrors,
  clearFormErrors,
  hideAlert,
  setButtonLoading,
  setFieldError,
  showAlert,
} from '../ui.js';

const dialog = document.getElementById('add-collection-dialog');
const form = document.getElementById('add-collection-form');
const mediaIdInput = document.getElementById('collection-media-id');
const mediaNameEl = document.getElementById('collection-media-name');
const statusSelect = document.getElementById('collection-status');
const notesInput = document.getElementById('collection-notes');
const alertEl = document.getElementById('add-collection-alert');
const submitBtn = document.getElementById('add-collection-submit');
const closeBtn = document.getElementById('add-collection-close');
const cancelBtn = document.getElementById('add-collection-cancel');

let activeOnSuccess = null;
let bound = false;

function bindOnce() {
  if (bound) {
    return;
  }
  bound = true;

  closeBtn.addEventListener('click', () => dialog.close());
  cancelBtn.addEventListener('click', () => dialog.close());

  dialog.addEventListener('close', () => {
    form.reset();
    clearFormErrors(form);
    hideAlert(alertEl);
    activeOnSuccess = null;
  });

  form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLElement && event.target.hasAttribute('data-error')) {
      setFieldError(event.target, '');
    }
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormErrors(form);
    hideAlert(alertEl);

    const currentUser = getUser();
    if (!isAuthenticated() || !currentUser?.id) {
      setButtonLoading(submitBtn, true, 'Menyimpan...', 'Simpan ke Koleksi');
      try {
        await apiFetch('/auth/me');
      } catch {
      } finally {
        setButtonLoading(submitBtn, false, 'Menyimpan...', 'Simpan ke Koleksi');
      }
      return;
    }

    const mediaId = Number(mediaIdInput.value);
    const notesText = notesInput.value.trim();

    setButtonLoading(submitBtn, true, 'Menyimpan...', 'Simpan ke Koleksi');

    try {
      const result = await apiFetch(`/users/${currentUser.id}/collection`, {
        method: 'POST',
        body: {
          media_id: mediaId,
          status: statusSelect.value,
          notes: notesText || null,
        },
      });

      const callback = activeOnSuccess;
      dialog.close();
      if (typeof callback === 'function') {
        callback(result);
      }
    } catch (err) {
      if (err?.status === 401) {
        return;
      }
      if (err instanceof ApiError && err.status === 422 && err.errors) {
        const matched = applyValidationErrors(form, err.errors);
        if (!matched) {
          showAlert(alertEl, err.message, 'error');
        }
      } else {
        showAlert(alertEl, formatApiError(err), 'error');
      }
    } finally {
      setButtonLoading(submitBtn, false, 'Menyimpan...', 'Simpan ke Koleksi');
    }
  });
}

export function openAddCollectionDialog(media, onSuccess) {
  bindOnce();
  form.reset();
  clearFormErrors(form);
  hideAlert(alertEl);

  mediaIdInput.value = String(media.id);
  mediaNameEl.textContent = `Judul: ${media.title} (${media.type})`;
  statusSelect.value = 'Saved';
  activeOnSuccess = onSuccess;

  dialog.returnValue = '';
  dialog.showModal();
  notesInput.focus();
}
