import { apiFetch, formatApiError } from '../api.js';
import { getUser, isAuthenticated } from '../auth.js';
import {
  announce,
  createEl,
  createMediaPlaceholder,
  hideAlert,
  openConfirmDialog,
  setButtonLoading,
  showAlert,
} from '../ui.js';
import { openMediaDetailDialog } from '../components/mediaDetailDialog.js';

export function renderCollectionPage(container) {
  const state = {
    items: [],
  };

  const section = createEl('section', 'page-stack');

  const headerCard = createEl('div', 'card header-card');
  const headerInfo = createEl('div', 'stack-sm');
  headerInfo.append(createEl('p', 'eyebrow', 'Koleksi Pribadi'));
  headerInfo.append(createEl('h1', 'page-title', 'Koleksi Media Saya'));
  const user = getUser();
  headerInfo.append(
    createEl(
      'p',
      'muted-text',
      `Menampilkan daftar media yang tersimpan pada akun ${user?.name || 'pengguna'}.`
    )
  );

  const refreshBtn = createEl('button', 'btn btn-secondary btn-sm', 'Muat Ulang');
  refreshBtn.type = 'button';
  headerCard.append(headerInfo, refreshBtn);

  const actionAlert = createEl('p', 'alert');
  actionAlert.hidden = true;

  const loadingBox = createEl('div', 'state-box');
  loadingBox.hidden = true;
  const spinner = createEl('span', 'spinner');
  spinner.setAttribute('aria-hidden', 'true');
  loadingBox.append(spinner, createEl('span', '', 'Memuat koleksi media Anda...'));

  const errorBox = createEl('div', 'alert alert-error');
  errorBox.hidden = true;
  const errorText = createEl('p', '');
  const retryBtn = createEl('button', 'btn btn-secondary btn-sm', 'Coba Lagi');
  retryBtn.type = 'button';
  errorBox.append(errorText, retryBtn);

  const emptyBox = createEl('div', 'state-box', 'Belum ada media di koleksi Anda. Silakan tambahkan dari halaman Katalog.');
  emptyBox.hidden = true;

  const grid = createEl('div', 'media-grid');
  grid.setAttribute('aria-busy', 'false');

  async function removeMedia(media, removeBtn) {
    hideAlert(actionAlert);
    const confirmed = await openConfirmDialog({
      title: 'Hapus dari Koleksi?',
      message: `Media "${media.title}" akan dihapus dari daftar koleksi pribadi Anda.`,
      confirmLabel: 'Ya, Hapus',
    });

    if (!confirmed) {
      return;
    }

    setButtonLoading(removeBtn, true, 'Menghapus...', 'Hapus dari Koleksi');
    try {
      const currentUser = getUser();
      if (!isAuthenticated() || !currentUser?.id) {
        await apiFetch('/auth/me');
        return;
      }

      const res = await apiFetch(`/users/${currentUser.id}/collection/${media.id}`, {
        method: 'DELETE',
      });

      state.items = state.items.filter((item) => item.id !== media.id);
      renderGrid();
      showAlert(actionAlert, res?.message || 'Media dihapus dari koleksi.', 'success');
      announce(`Media ${media.title} dihapus dari koleksi.`);
    } catch (err) {
      if (err?.status === 401) {
        return;
      }
      setButtonLoading(removeBtn, false, 'Menghapus...', 'Hapus dari Koleksi');
      showAlert(actionAlert, formatApiError(err), 'error');
    }
  }

  function renderGrid() {
    grid.replaceChildren();
    emptyBox.hidden = state.items.length > 0;

    state.items.forEach((media) => {
      const card = createEl('article', 'card media-card');

      const thumbWrap = createEl('button', 'media-thumb-box media-card-trigger');
      thumbWrap.type = 'button';
      thumbWrap.setAttribute('aria-label', `Lihat detail dan galeri ${media.title}`);
      if (media.thumbnail_url) {
        const img = document.createElement('img');
        img.src = media.thumbnail_url;
        img.alt = `Cover ${media.title}`;
        img.className = 'media-thumb-img';
        thumbWrap.append(img);
      } else {
        thumbWrap.append(createMediaPlaceholder(media));
      }

      const typeBadge = createEl(
        'span',
        `badge floating-type-badge ${media.type === 'Digital Reading' ? 'badge-reading' : 'badge-video'}`,
        media.type
      );
      thumbWrap.append(typeBadge);
      thumbWrap.addEventListener('click', () => openMediaDetailDialog(media.id));

      const body = createEl('div', 'media-card-body');
      const titleEl = createEl('h2', 'media-card-title');
      const titleBtn = createEl('button', 'media-title-btn', media.title);
      titleBtn.type = 'button';
      titleBtn.addEventListener('click', () => openMediaDetailDialog(media.id));
      titleEl.append(titleBtn);
      body.append(titleEl);
      body.append(createEl('p', 'media-genre', media.genre));

      if (media.collection_meta) {
        const metaRow = createEl('div', 'media-meta-row');
        metaRow.append(createEl('span', 'badge badge-collection-status', media.collection_meta.status || 'Saved'));
        body.append(metaRow);

        if (media.collection_meta.notes) {
          const noteBox = createEl('p', 'collection-note-box', media.collection_meta.notes);
          body.append(noteBox);
        }
      }

      const actions = createEl('div', 'media-card-actions');
      const detailBtn = createEl('button', 'btn btn-secondary btn-sm', 'Detail & Galeri');
      detailBtn.type = 'button';
      detailBtn.addEventListener('click', () => openMediaDetailDialog(media.id));

      const removeBtn = createEl('button', 'btn btn-danger btn-sm', 'Hapus dari Koleksi');
      removeBtn.type = 'button';
      removeBtn.addEventListener('click', () => removeMedia(media, removeBtn));

      actions.append(detailBtn, removeBtn);
      card.append(thumbWrap, body, actions);
      grid.append(card);
    });
  }

  async function loadCollection() {
    loadingBox.hidden = false;
    errorBox.hidden = true;
    emptyBox.hidden = true;
    grid.setAttribute('aria-busy', 'true');
    grid.replaceChildren();
    refreshBtn.disabled = true;

    try {
      const currentUser = getUser();
      if (!isAuthenticated() || !currentUser?.id) {
        await apiFetch('/auth/me');
        return;
      }

      const payload = await apiFetch(`/users/${currentUser.id}/collection`);
      state.items = Array.isArray(payload) ? payload : (payload?.data ?? []);
      renderGrid();
    } catch (err) {
      if (err?.status === 401) {
        return;
      }
      state.items = [];
      errorText.textContent = formatApiError(err);
      errorBox.hidden = false;
    } finally {
      loadingBox.hidden = true;
      grid.setAttribute('aria-busy', 'false');
      refreshBtn.disabled = false;
    }
  }

  refreshBtn.addEventListener('click', loadCollection);
  retryBtn.addEventListener('click', loadCollection);

  section.append(headerCard, actionAlert, loadingBox, errorBox, emptyBox, grid);
  container.append(section);
  loadCollection();
}
