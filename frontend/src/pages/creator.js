import { ApiError, apiFetch, formatApiError } from '../api.js';
import {
  announce,
  applyValidationErrors,
  clearFormErrors,
  createEl,
  createMediaPlaceholder,
  hideAlert,
  openConfirmDialog,
  setButtonLoading,
  setFieldError,
  showAlert,
} from '../ui.js';
import { openMediaDetailDialog } from '../components/mediaDetailDialog.js';

const editDialog = document.getElementById('creator-edit-dialog');
const editForm = document.getElementById('creator-edit-form');
const editIdInput = document.getElementById('edit-media-id');
const editTitleInput = document.getElementById('edit-title');
const editTypeSelect = document.getElementById('edit-type');
const editGenreInput = document.getElementById('edit-genre');
const editYearInput = document.getElementById('edit-release-year');
const editRatingInput = document.getElementById('edit-rating');
const editDurationInput = document.getElementById('edit-duration-minutes');
const editResolutionInput = document.getElementById('edit-resolution');
const editCategoryInput = document.getElementById('edit-category');
const editPagesInput = document.getElementById('edit-total-pages');
const editAuthorInput = document.getElementById('edit-author');
const editFormatInput = document.getElementById('edit-reading-format');
const editAvailableInput = document.getElementById('edit-is-available');
const editThumbInput = document.getElementById('edit-thumbnail');
const editVideoGroup = document.getElementById('edit-video-fields');
const editReadingGroup = document.getElementById('edit-reading-fields');
const editAlert = document.getElementById('creator-edit-alert');
const editSubmitBtn = document.getElementById('creator-edit-submit');
const editCloseBtn = document.getElementById('creator-edit-close');
const editCancelBtn = document.getElementById('creator-edit-cancel');

const thumbDialog = document.getElementById('creator-thumbnail-dialog');
const thumbForm = document.getElementById('creator-thumbnail-form');
const thumbIdInput = document.getElementById('thumb-media-id');
const thumbMediaName = document.getElementById('thumb-media-name');
const thumbFileInput = document.getElementById('thumb-file-input');
const thumbPreviewBox = document.getElementById('thumb-preview-box');
const thumbPreviewImg = document.getElementById('thumb-preview-img');
const thumbAlert = document.getElementById('creator-thumb-alert');
const thumbSubmitBtn = document.getElementById('creator-thumbnail-submit');
const thumbCloseBtn = document.getElementById('creator-thumbnail-close');
const thumbCancelBtn = document.getElementById('creator-thumbnail-cancel');

let activeCreatorHooks = null;
let modalsBound = false;
let thumbObjectUrl = null;

function toggleModalTypeFields(typeValue) {
  const isReading = typeValue === 'Digital Reading';
  editVideoGroup.hidden = isReading;
  editReadingGroup.hidden = !isReading;
}

function releaseThumbObjectUrl() {
  if (thumbObjectUrl) {
    URL.revokeObjectURL(thumbObjectUrl);
    thumbObjectUrl = null;
  }
}

function bindModalHandlersOnce() {
  if (modalsBound) {
    return;
  }
  modalsBound = true;

  editTypeSelect.addEventListener('change', () => {
    toggleModalTypeFields(editTypeSelect.value);
  });

  editForm.addEventListener('input', (event) => {
    if (event.target instanceof HTMLElement && event.target.hasAttribute('data-error')) {
      setFieldError(event.target, '');
    }
  });

  editCloseBtn.addEventListener('click', () => editDialog.close());
  editCancelBtn.addEventListener('click', () => editDialog.close());

  editForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormErrors(editForm);
    hideAlert(editAlert);

    const mediaId = editIdInput.value;
    const isReading = editTypeSelect.value === 'Digital Reading';
    const payload = {
      title: editTitleInput.value.trim(),
      type: editTypeSelect.value,
      genre: editGenreInput.value.trim(),
      release_year: editYearInput.value ? Number(editYearInput.value) : '',
      rating: editRatingInput.value !== '' ? Number(editRatingInput.value) : '',
      is_available: editAvailableInput.checked,
      duration_minutes: !isReading && editDurationInput.value ? Number(editDurationInput.value) : null,
      resolution: !isReading && editResolutionInput.value.trim() ? editResolutionInput.value.trim() : null,
      category: !isReading && editCategoryInput.value.trim() ? editCategoryInput.value.trim() : null,
      total_pages: isReading && editPagesInput.value ? Number(editPagesInput.value) : null,
      author: isReading && editAuthorInput.value.trim() ? editAuthorInput.value.trim() : null,
      reading_format: isReading && editFormatInput.value.trim() ? editFormatInput.value.trim() : null,
    };

    setButtonLoading(editSubmitBtn, true, 'Menyimpan...', 'Simpan Perubahan');

    try {
      const updated = await apiFetch(`/creator/media/${mediaId}`, {
        method: 'PUT',
        body: payload,
      });

      let latestMedia = updated?.data ?? updated;
      if (activeCreatorHooks && latestMedia) {
        activeCreatorHooks.syncItem(latestMedia);
      }

      if (editThumbInput.files && editThumbInput.files[0]) {
        const fd = new FormData();
        fd.append('thumbnail', editThumbInput.files[0]);
        const thumbRes = await apiFetch(`/creator/media/${mediaId}/thumbnail`, {
          method: 'POST',
          body: fd,
        });
        latestMedia = thumbRes?.data ?? latestMedia;
      }

      editDialog.close();
      if (activeCreatorHooks) {
        activeCreatorHooks.onMediaUpdated(latestMedia, `Konten "${latestMedia.title}" berhasil diperbarui.`);
      }
    } catch (err) {
      if (err?.status === 401) {
        editDialog.close();
        return;
      }
      if (err instanceof ApiError && err.status === 422 && err.errors) {
        const matched = applyValidationErrors(editForm, err.errors);
        if (!matched) {
          showAlert(editAlert, err.message, 'error');
        }
      } else {
        showAlert(editAlert, formatApiError(err), 'error');
      }
    } finally {
      setButtonLoading(editSubmitBtn, false, 'Menyimpan...', 'Simpan Perubahan');
    }
  });

  thumbFileInput.addEventListener('change', () => {
    setFieldError(thumbFileInput, '');
    releaseThumbObjectUrl();
    const file = thumbFileInput.files?.[0];
    if (file) {
      thumbObjectUrl = URL.createObjectURL(file);
      thumbPreviewImg.src = thumbObjectUrl;
      thumbPreviewBox.hidden = false;
    } else {
      thumbPreviewImg.src = '';
      thumbPreviewBox.hidden = true;
    }
  });

  thumbCloseBtn.addEventListener('click', () => thumbDialog.close());
  thumbCancelBtn.addEventListener('click', () => thumbDialog.close());

  thumbDialog.addEventListener('close', () => {
    releaseThumbObjectUrl();
    thumbForm.reset();
    thumbPreviewImg.src = '';
    thumbPreviewBox.hidden = true;
    clearFormErrors(thumbForm);
    hideAlert(thumbAlert);
  });

  thumbForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormErrors(thumbForm);
    hideAlert(thumbAlert);

    const mediaId = thumbIdInput.value;
    const fd = new FormData();
    if (thumbFileInput.files && thumbFileInput.files[0]) {
      fd.append('thumbnail', thumbFileInput.files[0]);
    }

    setButtonLoading(thumbSubmitBtn, true, 'Mengunggah...', 'Unggah Cover');

    try {
      const res = await apiFetch(`/creator/media/${mediaId}/thumbnail`, {
        method: 'POST',
        body: fd,
      });

      const updatedMedia = res?.data;
      thumbDialog.close();
      if (activeCreatorHooks && updatedMedia) {
        activeCreatorHooks.onMediaUpdated(
          updatedMedia,
          `Cover untuk "${updatedMedia.title}" berhasil diunggah.`,
          res?.thumbnail_url || updatedMedia.thumbnail_url
        );
      }
    } catch (err) {
      if (err?.status === 401) {
        thumbDialog.close();
        return;
      }
      if (err instanceof ApiError && err.status === 422 && err.errors) {
        const matched = applyValidationErrors(thumbForm, err.errors);
        if (!matched) {
          showAlert(thumbAlert, err.message, 'error');
        }
      } else {
        showAlert(thumbAlert, formatApiError(err), 'error');
      }
    } finally {
      setButtonLoading(thumbSubmitBtn, false, 'Mengunggah...', 'Unggah Cover');
    }
  });
}

function openEditModal(media) {
  clearFormErrors(editForm);
  hideAlert(editAlert);
  editThumbInput.value = '';

  editIdInput.value = String(media.id);
  editTitleInput.value = media.title || '';
  editTypeSelect.value = media.type || 'Video Streaming';
  editGenreInput.value = media.genre || '';
  editYearInput.value = String(media.release_year || '');
  editRatingInput.value = String(media.rating ?? '');
  editAvailableInput.checked = Boolean(media.is_available);

  editDurationInput.value = media.video_details?.duration_minutes ?? '';
  editResolutionInput.value = media.video_details?.resolution ?? '';
  editCategoryInput.value = media.video_details?.category ?? '';

  editPagesInput.value = media.reading_details?.total_pages ?? '';
  editAuthorInput.value = media.reading_details?.author ?? '';
  editFormatInput.value = media.reading_details?.reading_format ?? '';

  toggleModalTypeFields(editTypeSelect.value);
  editDialog.returnValue = '';
  editDialog.showModal();
}

function openThumbnailModal(media) {
  clearFormErrors(thumbForm);
  hideAlert(thumbAlert);
  thumbForm.reset();
  thumbIdInput.value = String(media.id);
  thumbMediaName.textContent = `Media: ${media.title}`;
  if (media.thumbnail_url) {
    thumbPreviewImg.src = media.thumbnail_url;
    thumbPreviewBox.hidden = false;
  } else {
    thumbPreviewImg.src = '';
    thumbPreviewBox.hidden = true;
  }
  thumbDialog.returnValue = '';
  thumbDialog.showModal();
}

function makeFormField({ id, name, label, type = 'text', required = false, step, min, max, placeholder }) {
  const field = createEl('div', 'field');
  const labelEl = createEl('label', '', label);
  labelEl.htmlFor = id;
  if (required) {
    const star = createEl('span', '', ' *');
    star.setAttribute('aria-hidden', 'true');
    labelEl.append(star);
  }

  let control;
  if (type === 'select') {
    control = document.createElement('select');
  } else {
    control = document.createElement('input');
    control.type = type;
    if (step) control.step = step;
    if (min !== undefined) control.min = String(min);
    if (max !== undefined) control.max = String(max);
    if (placeholder) control.placeholder = placeholder;
  }

  control.id = id;
  control.name = name;
  control.setAttribute('aria-invalid', 'false');
  control.dataset.error = `${id}-error`;
  if (required) {
    control.required = true;
  }

  const errorEl = createEl('p', 'field-error');
  errorEl.id = `${id}-error`;
  errorEl.hidden = true;

  field.append(labelEl, control, errorEl);
  return { field, control };
}

export function renderCreatorPage(container) {
  bindModalHandlersOnce();

  const state = {
    media: [],
    statusFilter: '',
  };

  let createPreviewUrl = null;

  const section = createEl('section', 'page-stack');

  const headerCard = createEl('div', 'card header-card');
  const headerCopy = createEl('div', 'stack-sm');
  headerCopy.append(createEl('p', 'eyebrow', 'Studio Konten'));
  headerCopy.append(createEl('h1', 'page-title', 'Creator Studio FlipPlay'));
  headerCopy.append(
    createEl(
      'p',
      'muted-text',
      'Tambahkan konten baru, atur status publikasi (Draft / Published), unggah cover gambar, serta kelola media di katalog.'
    )
  );
  const refreshBtn = createEl('button', 'btn btn-secondary btn-sm', 'Muat Ulang Data');
  refreshBtn.type = 'button';
  headerCard.append(headerCopy, refreshBtn);

  const createCard = createEl('div', 'card stack');
  createCard.append(createEl('h2', 'section-subtitle', 'Tambah Konten Media Baru'));

  const createForm = createEl('form', 'stack');
  createForm.id = 'creator-create-form';
  createForm.noValidate = true;

  const titleField = makeFormField({
    id: 'create-title',
    name: 'title',
    label: 'Judul Media',
    required: true,
    placeholder: 'Contoh: Solo Leveling: Season 2',
  });

  const typeField = makeFormField({
    id: 'create-type',
    name: 'type',
    label: 'Tipe Media',
    type: 'select',
    required: true,
  });
  ['Video Streaming', 'Digital Reading'].forEach((val) => {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = val;
    typeField.control.append(opt);
  });

  const genreField = makeFormField({
    id: 'create-genre',
    name: 'genre',
    label: 'Genre',
    required: true,
    placeholder: 'Contoh: Action / Fantasy',
  });

  const row1 = createEl('div', 'field-row');
  row1.append(typeField.field, genreField.field);

  const yearField = makeFormField({
    id: 'create-release-year',
    name: 'release_year',
    label: 'Tahun Rilis',
    type: 'number',
    required: true,
    min: 1900,
    max: 2099,
    placeholder: '2024',
  });

  const ratingField = makeFormField({
    id: 'create-rating',
    name: 'rating',
    label: 'Rating (0 - 10)',
    type: 'number',
    required: true,
    step: '0.1',
    min: 0,
    max: 10,
    placeholder: '8.9',
  });

  const row2 = createEl('div', 'field-row');
  row2.append(yearField.field, ratingField.field);

  const videoFieldsGroup = createEl('div', 'field-row');
  const durationField = makeFormField({
    id: 'create-duration',
    name: 'duration_minutes',
    label: 'Durasi (Menit)',
    type: 'number',
    min: 1,
    placeholder: '24',
  });
  const resolutionField = makeFormField({
    id: 'create-resolution',
    name: 'resolution',
    label: 'Resolusi',
    placeholder: '1080p Full HD',
  });
  const categoryField = makeFormField({
    id: 'create-category',
    name: 'category',
    label: 'Kategori',
    placeholder: 'Anime Series',
  });
  videoFieldsGroup.append(durationField.field, resolutionField.field, categoryField.field);

  const readingFieldsGroup = createEl('div', 'field-row');
  readingFieldsGroup.hidden = true;
  const pagesField = makeFormField({
    id: 'create-pages',
    name: 'total_pages',
    label: 'Jumlah Halaman',
    type: 'number',
    min: 1,
    placeholder: '110',
  });
  const authorField = makeFormField({
    id: 'create-author',
    name: 'author',
    label: 'Penulis',
    placeholder: 'Nama penulis',
  });
  const formatField = makeFormField({
    id: 'create-reading-format',
    name: 'reading_format',
    label: 'Format Bacaan',
    placeholder: 'Manga',
  });
  readingFieldsGroup.append(pagesField.field, authorField.field, formatField.field);

  const availWrap = createEl('div', 'checkbox-field');
  const availCheckbox = document.createElement('input');
  availCheckbox.type = 'checkbox';
  availCheckbox.id = 'create-is-available';
  availCheckbox.name = 'is_available';
  availCheckbox.checked = true;
  const availLabel = createEl('label', '', 'Konten tersedia untuk pengguna');
  availLabel.htmlFor = 'create-is-available';
  availWrap.append(availCheckbox, availLabel);

  const thumbField = makeFormField({
    id: 'create-thumbnail',
    name: 'thumbnail',
    label: 'File Cover / Thumbnail (JPG, JPEG, PNG, WEBP, maks 2 MB)',
    type: 'file',
  });
  thumbField.control.accept = 'image/jpeg,image/png,image/webp';

  const localPreviewWrap = createEl('div', 'upload-preview-box');
  localPreviewWrap.hidden = true;
  const localPreviewImg = document.createElement('img');
  localPreviewImg.alt = 'Preview cover yang akan diunggah';
  const clearFileBtn = createEl('button', 'btn btn-secondary btn-sm', 'Hapus Pilihan File');
  clearFileBtn.type = 'button';
  localPreviewWrap.append(localPreviewImg, clearFileBtn);

  const createAlert = createEl('p', 'alert');
  createAlert.hidden = true;

  const initialStatusNotice = createEl(
    'p',
    'alert alert-info',
    'Status awal konten baru otomatis disetel menjadi Draft oleh backend dan baru tampil di katalog publik setelah Anda menekan Publish.'
  );

  const uploadedResultBox = createEl('div', 'uploaded-result-card');
  uploadedResultBox.hidden = true;

  const createSubmitBtn = createEl('button', 'btn btn-primary', 'Tambah Konten ke FlipPlay');
  createSubmitBtn.type = 'submit';
  createSubmitBtn.id = 'creator-create-submit';

  createForm.append(
    titleField.field,
    row1,
    row2,
    videoFieldsGroup,
    readingFieldsGroup,
    availWrap,
    thumbField.field,
    localPreviewWrap,
    initialStatusNotice,
    createAlert,
    uploadedResultBox,
    createSubmitBtn
  );
  createCard.append(createForm);

  const listCard = createEl('div', 'card stack');
  const listHeader = createEl('div', 'studio-list-header');
  listHeader.append(createEl('h2', 'section-subtitle', 'Daftar Konten di Creator Studio'));

  const statusFilterWrap = createEl('div', 'studio-filter-wrap');
  const statusFilterLabel = createEl('label', 'small-text muted-text', 'Filter Status:');
  statusFilterLabel.htmlFor = 'creator-status-filter';
  const statusFilterSelect = document.createElement('select');
  statusFilterSelect.id = 'creator-status-filter';
  [
    { value: '', label: 'Semua Status' },
    { value: 'draft', label: 'Draft' },
    { value: 'published', label: 'Published' },
  ].forEach(({ value, label }) => {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = label;
    statusFilterSelect.append(option);
  });
  statusFilterWrap.append(statusFilterLabel, statusFilterSelect);
  listHeader.append(statusFilterWrap);
  listCard.append(listHeader);

  const listAlert = createEl('p', 'alert');
  listAlert.hidden = true;

  const listLoading = createEl('div', 'state-box');
  listLoading.hidden = true;
  const listSpinner = createEl('span', 'spinner');
  listSpinner.setAttribute('aria-hidden', 'true');
  listLoading.append(listSpinner, createEl('span', '', 'Memuat daftar konten Creator Studio...'));

  const listError = createEl('div', 'alert alert-error');
  listError.hidden = true;
  const listErrorText = createEl('p', '');
  const listRetryBtn = createEl('button', 'btn btn-secondary btn-sm', 'Coba Lagi');
  listRetryBtn.type = 'button';
  listError.append(listErrorText, listRetryBtn);

  const listEmpty = createEl('div', 'state-box', 'Belum ada media di katalog.');
  listEmpty.hidden = true;

  const studioList = createEl('div', 'studio-list');
  studioList.setAttribute('aria-busy', 'false');

  listCard.append(listAlert, listLoading, listError, listEmpty, studioList);

  function syncCreateTypeFields() {
    const isReading = typeField.control.value === 'Digital Reading';
    videoFieldsGroup.hidden = isReading;
    readingFieldsGroup.hidden = !isReading;
  }

  function showUploadedResult(media, explicitUrl) {
    const url = explicitUrl || media?.thumbnail_url;
    if (!url) {
      uploadedResultBox.hidden = true;
      uploadedResultBox.replaceChildren();
      return;
    }

    uploadedResultBox.replaceChildren();
    const img = document.createElement('img');
    img.src = url;
    img.alt = `Cover tersimpan ${media.title}`;
    img.className = 'uploaded-result-img';

    const info = createEl('div', 'stack-sm');
    info.append(createEl('strong', '', 'File berhasil diunggah dan dapat diakses melalui URL API:'));
    const link = createEl('a', 'api-url-link', url);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    info.append(link);

    uploadedResultBox.append(img, info);
    uploadedResultBox.hidden = false;
  }

  async function handleDeleteMedia(media, deleteBtn) {
    hideAlert(listAlert);
    const confirmed = await openConfirmDialog({
      title: 'Hapus Konten Media?',
      message: `Konten "${media.title}" beserta file cover-nya akan dihapus permanen dari katalog FlipPlay.`,
      confirmLabel: 'Ya, Hapus Permanen',
    });

    if (!confirmed) {
      return;
    }

    setButtonLoading(deleteBtn, true, 'Menghapus...', 'Hapus');
    try {
      const res = await apiFetch(`/creator/media/${media.id}`, {
        method: 'DELETE',
      });
      state.media = state.media.filter((item) => item.id !== media.id);
      renderStudioList();
      showAlert(listAlert, res?.message || `Konten "${media.title}" berhasil dihapus.`, 'success');
      announce(`Konten ${media.title} berhasil dihapus.`);
    } catch (err) {
      if (err?.status === 401) {
        return;
      }
      setButtonLoading(deleteBtn, false, 'Menghapus...', 'Hapus');
      showAlert(listAlert, formatApiError(err), 'error');
    }
  }

  async function handleTogglePublication(media, toggleBtn) {
    hideAlert(listAlert);
    const isCurrentlyPublished = media.publication_status === 'published';
    const nextStatus = isCurrentlyPublished ? 'draft' : 'published';
    const defaultLabel = isCurrentlyPublished ? 'Set Draft' : 'Publish';
    const loadingLabel = nextStatus === 'published' ? 'Mempublikasikan...' : 'Mengubah ke Draft...';

    setButtonLoading(toggleBtn, true, loadingLabel, defaultLabel);
    try {
      const res = await apiFetch(`/creator/media/${media.id}/publication`, {
        method: 'PATCH',
        body: { publication_status: nextStatus },
      });
      const updated = res?.data ?? res;
      if (state.statusFilter && updated.publication_status !== state.statusFilter) {
        state.media = state.media.filter((item) => item.id !== media.id);
      } else {
        state.media = state.media.map((item) => (item.id === media.id ? updated : item));
      }
      renderStudioList();
      const defaultMsg =
        nextStatus === 'published'
          ? `Konten "${media.title}" berhasil dipublikasikan ke katalog FlipPlay.`
          : `Konten "${media.title}" dikembalikan ke status Draft.`;
      showAlert(listAlert, res?.message || defaultMsg, 'success');
      announce(res?.message || defaultMsg);
    } catch (err) {
      if (err?.status === 401) {
        return;
      }
      setButtonLoading(toggleBtn, false, loadingLabel, defaultLabel);
      showAlert(listAlert, formatApiError(err), 'error');
    }
  }

  function renderStudioList() {
    studioList.replaceChildren();
    listEmpty.textContent = state.statusFilter
      ? 'Tidak ada konten dengan status publikasi tersebut.'
      : 'Belum ada media di Creator Studio.';
    listEmpty.hidden = state.media.length > 0;

    state.media.forEach((media) => {
      const isPublished = media.publication_status === 'published';
      const row = createEl('article', 'studio-item');

      const thumbWrap = createEl('div', 'studio-item-thumb');
      if (media.thumbnail_url) {
        const img = document.createElement('img');
        img.src = media.thumbnail_url;
        img.alt = `Cover ${media.title}`;
        img.className = 'studio-thumb-img';
        thumbWrap.append(img);
      } else {
        thumbWrap.append(createMediaPlaceholder(media));
      }

      const info = createEl('div', 'studio-item-info');
      const titleRow = createEl('div', 'studio-title-row');
      titleRow.append(createEl('h3', 'studio-item-title', media.title));
      const statusBadge = createEl(
        'span',
        `badge ${isPublished ? 'badge-status-published' : 'badge-status-draft'}`,
        isPublished ? 'Published' : 'Draft'
      );
      titleRow.append(statusBadge);
      info.append(titleRow);
      info.append(
        createEl(
          'p',
          'muted-text small-text',
          `${media.type} • ${media.genre} • ${media.release_year} • ★ ${Number(media.rating ?? 0).toFixed(1)}`
        )
      );

      if (media.thumbnail_url) {
        const urlLink = createEl('a', 'api-url-link small-text', media.thumbnail_url);
        urlLink.href = media.thumbnail_url;
        urlLink.target = '_blank';
        urlLink.rel = 'noopener noreferrer';
        info.append(urlLink);
      } else {
        info.append(createEl('span', 'muted-text small-text', 'Belum ada cover thumbnail'));
      }

      info.append(
        createEl(
          'span',
          'muted-text small-text',
          isPublished
            ? 'Tampil di katalog publik FlipPlay.'
            : 'Hanya tampil di Creator Studio (belum masuk katalog publik).'
        )
      );

      const actions = createEl('div', 'studio-item-actions');

      const detailBtn = createEl('button', 'btn btn-secondary btn-sm', 'Detail');
      detailBtn.type = 'button';
      detailBtn.addEventListener('click', () => openMediaDetailDialog(media.id, { useCreatorEndpoint: true }));

      const publishBtn = createEl(
        'button',
        isPublished ? 'btn btn-warning btn-sm' : 'btn btn-success btn-sm',
        isPublished ? 'Set Draft' : 'Publish'
      );
      publishBtn.type = 'button';
      publishBtn.addEventListener('click', () => handleTogglePublication(media, publishBtn));

      const uploadBtn = createEl('button', 'btn btn-secondary btn-sm', 'Upload Cover');
      uploadBtn.type = 'button';
      uploadBtn.addEventListener('click', () => openThumbnailModal(media));

      const editBtn = createEl('button', 'btn btn-primary btn-sm', 'Edit');
      editBtn.type = 'button';
      editBtn.addEventListener('click', () => openEditModal(media));

      const deleteBtn = createEl('button', 'btn btn-danger btn-sm', 'Hapus');
      deleteBtn.type = 'button';
      deleteBtn.addEventListener('click', () => handleDeleteMedia(media, deleteBtn));

      actions.append(detailBtn, publishBtn, uploadBtn, editBtn, deleteBtn);
      row.append(thumbWrap, info, actions);
      studioList.append(row);
    });
  }

  async function loadStudioMedia() {
    listLoading.hidden = false;
    listError.hidden = true;
    listEmpty.hidden = true;
    studioList.setAttribute('aria-busy', 'true');
    studioList.replaceChildren();
    refreshBtn.disabled = true;

    try {
      const params = new URLSearchParams({ per_page: '50' });
      if (state.statusFilter) {
        params.set('publication_status', state.statusFilter);
      }
      const payload = await apiFetch(`/creator/media?${params.toString()}`);
      state.media = Array.isArray(payload) ? payload : (payload?.data ?? []);
      renderStudioList();
    } catch (err) {
      if (err?.status === 401) {
        return;
      }
      state.media = [];
      listErrorText.textContent = formatApiError(err);
      listError.hidden = false;
    } finally {
      listLoading.hidden = true;
      studioList.setAttribute('aria-busy', 'false');
      refreshBtn.disabled = false;
    }
  }

  activeCreatorHooks = {
    syncItem(updatedMedia) {
      state.media = state.media.map((item) => (item.id === updatedMedia.id ? updatedMedia : item));
      renderStudioList();
    },
    onMediaUpdated(updatedMedia, message, explicitUrl) {
      const exists = state.media.some((item) => item.id === updatedMedia.id);
      if (exists) {
        state.media = state.media.map((item) => (item.id === updatedMedia.id ? updatedMedia : item));
      } else {
        state.media = [updatedMedia, ...state.media];
      }
      renderStudioList();
      showAlert(listAlert, message, 'success');
      if (explicitUrl) {
        showUploadedResult(updatedMedia, explicitUrl);
      }
      announce(message);
    },
  };

  typeField.control.addEventListener('change', syncCreateTypeFields);

  thumbField.control.addEventListener('change', () => {
    setFieldError(thumbField.control, '');
    if (createPreviewUrl) {
      URL.revokeObjectURL(createPreviewUrl);
      createPreviewUrl = null;
    }
    const file = thumbField.control.files?.[0];
    if (file) {
      createPreviewUrl = URL.createObjectURL(file);
      localPreviewImg.src = createPreviewUrl;
      localPreviewWrap.hidden = false;
    } else {
      localPreviewImg.src = '';
      localPreviewWrap.hidden = true;
    }
  });

  clearFileBtn.addEventListener('click', () => {
    thumbField.control.value = '';
    if (createPreviewUrl) {
      URL.revokeObjectURL(createPreviewUrl);
      createPreviewUrl = null;
    }
    localPreviewImg.src = '';
    localPreviewWrap.hidden = true;
    setFieldError(thumbField.control, '');
  });

  createForm.addEventListener('input', (event) => {
    if (event.target instanceof HTMLElement && event.target.hasAttribute('data-error')) {
      setFieldError(event.target, '');
    }
  });

  createForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormErrors(createForm);
    hideAlert(createAlert);
    uploadedResultBox.hidden = true;

    const formData = new FormData();
    const isReading = typeField.control.value === 'Digital Reading';

    formData.append('title', titleField.control.value.trim());
    formData.append('type', typeField.control.value);
    formData.append('genre', genreField.control.value.trim());
    formData.append('release_year', yearField.control.value.trim());
    formData.append('rating', ratingField.control.value.trim());
    formData.append('is_available', availCheckbox.checked ? '1' : '0');

    if (!isReading) {
      if (durationField.control.value.trim()) {
        formData.append('duration_minutes', durationField.control.value.trim());
      }
      if (resolutionField.control.value.trim()) {
        formData.append('resolution', resolutionField.control.value.trim());
      }
      if (categoryField.control.value.trim()) {
        formData.append('category', categoryField.control.value.trim());
      }
    } else {
      if (pagesField.control.value.trim()) {
        formData.append('total_pages', pagesField.control.value.trim());
      }
      if (authorField.control.value.trim()) {
        formData.append('author', authorField.control.value.trim());
      }
      if (formatField.control.value.trim()) {
        formData.append('reading_format', formatField.control.value.trim());
      }
    }

    if (thumbField.control.files && thumbField.control.files[0]) {
      formData.append('thumbnail', thumbField.control.files[0]);
    }

    setButtonLoading(createSubmitBtn, true, 'Menyimpan & Mengunggah...', 'Tambah Konten ke FlipPlay');

    try {
      const result = await apiFetch('/creator/media', {
        method: 'POST',
        body: formData,
      });

      const created = result?.data ?? result;
      if (!state.statusFilter || created.publication_status === state.statusFilter) {
        state.media = [created, ...state.media];
      }
      renderStudioList();

      createForm.reset();
      availCheckbox.checked = true;
      syncCreateTypeFields();
      if (createPreviewUrl) {
        URL.revokeObjectURL(createPreviewUrl);
        createPreviewUrl = null;
      }
      localPreviewImg.src = '';
      localPreviewWrap.hidden = true;

      showAlert(
        createAlert,
        `Konten "${created.title}" berhasil ditambahkan sebagai Draft di Creator Studio. Klik "Publish" untuk menampilkannya di katalog publik.`,
        'success'
      );
      showUploadedResult(created);
      announce(`Konten ${created.title} berhasil ditambahkan sebagai Draft.`);
    } catch (err) {
      if (err?.status === 401) {
        return;
      }
      if (err instanceof ApiError && err.status === 422 && err.errors) {
        const matched = applyValidationErrors(createForm, err.errors);
        if (!matched) {
          showAlert(createAlert, err.message, 'error');
        } else {
          showAlert(createAlert, 'Periksa kembali kolom yang masih belum valid.', 'error');
        }
      } else {
        showAlert(createAlert, formatApiError(err), 'error');
      }
    } finally {
      setButtonLoading(createSubmitBtn, false, 'Menyimpan & Mengunggah...', 'Tambah Konten ke FlipPlay');
    }
  });

  refreshBtn.addEventListener('click', loadStudioMedia);
  listRetryBtn.addEventListener('click', loadStudioMedia);
  statusFilterSelect.addEventListener('change', () => {
    state.statusFilter = statusFilterSelect.value;
    loadStudioMedia();
  });

  section.append(headerCard, createCard, listCard);
  container.append(section);
  loadStudioMedia();
}
