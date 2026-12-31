import { ApiError, apiFetch, formatApiError } from '../api.js';
import { getRole, getUser, isAuthenticated } from '../auth.js';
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

const dialog = document.getElementById('media-detail-dialog');
const titleEl = document.getElementById('media-detail-title');
const bodyEl = document.getElementById('media-detail-body');

const lightboxDialog = document.getElementById('photo-lightbox-dialog');
const lightboxTitleEl = document.getElementById('photo-lightbox-title');
const lightboxBodyEl = document.getElementById('photo-lightbox-body');

let activeState = {
  media: null,
  photos: [],
  reviews: [],
  lightboxIndex: 0,
  showAllPhotos: false,
  lightboxDeleting: false,
};

let uploadPreviewUrls = [];
let lightboxBound = false;

function canDeletePhoto(photo) {
  if (!isAuthenticated()) {
    return false;
  }
  if (getRole() === 'creator') {
    return true;
  }
  const currentUser = getUser();
  return Boolean(
    currentUser?.id &&
      photo?.uploaded_by?.id &&
      Number(photo.uploaded_by.id) === Number(currentUser.id)
  );
}

function releaseUploadPreviewUrls() {
  uploadPreviewUrls.forEach((url) => URL.revokeObjectURL(url));
  uploadPreviewUrls = [];
}

function buildMetaRow(label, value) {
  const dt = createEl('dt', '', label);
  const dd = createEl('dd', '', value ?? '-');
  return [dt, dd];
}

function notifyMediaChanged(mediaId) {
  const reviewsCount = activeState.reviews.length;
  const averageReviewRating =
    reviewsCount > 0
      ? Number(
          (
            activeState.reviews.reduce((sum, item) => sum + Number(item.rating || 0), 0) /
            reviewsCount
          ).toFixed(1)
        )
      : null;

  window.dispatchEvent(
    new CustomEvent('flipplay:media-changed', {
      detail: {
        mediaId,
        photosCount: activeState.photos.length,
        reviewsCount,
        averageReviewRating,
      },
    })
  );
}

function formatPhotoAlt(photo, index, mediaTitle) {
  if (photo.caption) {
    return photo.caption;
  }
  return `Galeri ${mediaTitle || 'FlipPlay'} foto ${index + 1}`;
}

function bindLightboxOnce() {
  if (lightboxBound || !lightboxDialog) {
    return;
  }
  lightboxBound = true;

  lightboxDialog.addEventListener('close', () => {
    lightboxDialog.returnValue = '';
  });

  lightboxDialog.addEventListener('keydown', (event) => {
    if (!lightboxDialog.open || activeState.photos.length <= 1) {
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepLightbox(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepLightbox(1);
    }
  });
}

function stepLightbox(delta) {
  const total = activeState.photos.length;
  if (total <= 1) {
    return;
  }
  activeState.lightboxIndex = (activeState.lightboxIndex + delta + total) % total;
  renderLightbox();
}

function renderLightbox() {
  if (!lightboxDialog || !activeState.media) {
    return;
  }

  const photos = activeState.photos;
  const total = photos.length;
  if (total === 0) {
    lightboxDialog.close();
    return;
  }

  const idx = Math.max(0, Math.min(activeState.lightboxIndex, total - 1));
  activeState.lightboxIndex = idx;
  const photo = photos[idx];
  const currentUser = getUser();
  const isOwner = Boolean(
    currentUser?.id &&
      photo?.uploaded_by?.id &&
      Number(photo.uploaded_by.id) === Number(currentUser.id)
  );

  lightboxTitleEl.textContent = `${activeState.media.title} — Foto ${idx + 1} dari ${total}`;

  const wrap = createEl('div', 'lightbox-stage stack');

  const frame = createEl('div', 'lightbox-media-frame');
  const img = document.createElement('img');
  img.src = photo.photo_url;
  img.alt = formatPhotoAlt(photo, idx, activeState.media.title);
  img.className = 'lightbox-img';
  frame.append(img);

  const infoRow = createEl('div', 'lightbox-meta-row');
  const captionText = createEl(
    'p',
    'lightbox-caption',
    photo.caption || `Cuplikan galeri #${idx + 1}`
  );

  const metaSub = createEl('div', 'lightbox-submeta');
  if (photo.uploaded_by?.name) {
    metaSub.append(
      createEl(
        'span',
        'muted-text small-text',
        `Oleh ${photo.uploaded_by.name}${isOwner ? ' (Anda)' : ''}`
      )
    );
  }
  if (photo.photo_url) {
    const link = createEl('a', 'api-url-link small-text', 'Buka Gambar Asli');
    link.href = photo.photo_url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    metaSub.append(link);
  }
  infoRow.append(captionText, metaSub);

  const controls = createEl('div', 'lightbox-controls');
  const navGroup = createEl('div', 'search-actions');

  const prevBtn = createEl('button', 'btn btn-secondary btn-sm', '← Sebelumnya');
  prevBtn.type = 'button';
  prevBtn.disabled = total <= 1;
  prevBtn.addEventListener('click', () => stepLightbox(-1));

  const nextBtn = createEl('button', 'btn btn-secondary btn-sm', 'Berikutnya →');
  nextBtn.type = 'button';
  nextBtn.disabled = total <= 1;
  nextBtn.addEventListener('click', () => stepLightbox(1));

  navGroup.append(prevBtn, nextBtn);
  controls.append(navGroup);

  if (canDeletePhoto(photo)) {
    const deleteBtn = createEl('button', 'btn btn-danger btn-sm', 'Hapus Foto Ini');
    deleteBtn.type = 'button';
    deleteBtn.disabled = activeState.lightboxDeleting;
    deleteBtn.addEventListener('click', async () => {
      const confirmed = await openConfirmDialog({
        title: 'Hapus Foto Galeri?',
        message: 'Foto ini akan dihapus permanen dari galeri media.',
        confirmLabel: 'Ya, Hapus Foto',
      });
      if (!confirmed) {
        return;
      }

      activeState.lightboxDeleting = true;
      setButtonLoading(deleteBtn, true, 'Menghapus...', 'Hapus Foto Ini');
      try {
        await apiFetch(`/media/${activeState.media.id}/photos/${photo.id}`, {
          method: 'DELETE',
        });
        activeState.photos = activeState.photos.filter((item) => item.id !== photo.id);
        if (activeState.lightboxIndex >= activeState.photos.length) {
          activeState.lightboxIndex = Math.max(0, activeState.photos.length - 1);
        }
        notifyMediaChanged(activeState.media.id);
        announce('Foto galeri berhasil dihapus.');
        const refreshSection = bodyEl.querySelector('[data-gallery-refresh]');
        if (typeof refreshSection?.__refreshGallery === 'function') {
          refreshSection.__refreshGallery();
        }
        if (activeState.photos.length === 0) {
          lightboxDialog.close();
        } else {
          renderLightbox();
        }
      } catch (err) {
        if (err?.status !== 401) {
          const errAlert = createEl('p', 'alert alert-error', formatApiError(err));
          wrap.prepend(errAlert);
        }
      } finally {
        activeState.lightboxDeleting = false;
      }
    });
    controls.append(deleteBtn);
  }

  wrap.append(frame, infoRow, controls);

  if (total > 1) {
    const strip = createEl('div', 'lightbox-strip');
    strip.setAttribute('aria-label', 'Pilih foto galeri');

    photos.forEach((thumbPhoto, thumbIndex) => {
      const thumbBtn = createEl(
        'button',
        thumbIndex === idx ? 'lightbox-thumb-btn is-active' : 'lightbox-thumb-btn'
      );
      thumbBtn.type = 'button';
      thumbBtn.setAttribute('aria-label', `Foto ${thumbIndex + 1}${thumbPhoto.caption ? `: ${thumbPhoto.caption}` : ''}`);
      if (thumbIndex === idx) {
        thumbBtn.setAttribute('aria-current', 'true');
      }

      const thumbImg = document.createElement('img');
      thumbImg.src = thumbPhoto.photo_url;
      thumbImg.alt = '';
      thumbImg.className = 'lightbox-thumb-img';
      thumbImg.loading = 'lazy';
      thumbBtn.append(thumbImg);

      thumbBtn.addEventListener('click', () => {
        activeState.lightboxIndex = thumbIndex;
        renderLightbox();
      });

      strip.append(thumbBtn);
    });

    wrap.append(strip);

    requestAnimationFrame(() => {
      const activeThumb = strip.querySelector('.is-active');
      activeThumb?.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
  }

  lightboxBodyEl.replaceChildren(wrap);
}

function openLightbox(index) {
  bindLightboxOnce();
  if (!lightboxDialog || activeState.photos.length === 0) {
    return;
  }
  activeState.lightboxIndex = index;
  renderLightbox();
  lightboxDialog.returnValue = '';
  if (!lightboxDialog.open) {
    lightboxDialog.showModal();
  }
}

function buildPhotosSection(media) {
  const section = createEl('section', 'detail-section');
  section.dataset.galleryRefresh = 'true';

  const canUpload = isAuthenticated();
  const countPill = createEl('span', 'count-pill', String(activeState.photos.length));

  const headerBar = createEl('div', 'section-header-bar');
  const titleGroup = createEl('div', 'section-title-group');
  const barAccent = createEl('span', 'section-bar-accent');
  barAccent.setAttribute('aria-hidden', 'true');
  const heading = createEl('h2', 'section-subtitle', 'Photos');
  titleGroup.append(barAccent, heading, countPill);

  const headerActions = createEl('div', 'section-actions');
  const toggleAllBtn = createEl('button', 'btn btn-ghost btn-sm', 'Lihat Semua');
  toggleAllBtn.type = 'button';
  toggleAllBtn.hidden = activeState.photos.length <= 5;
  toggleAllBtn.setAttribute('aria-expanded', String(activeState.showAllPhotos));

  let addToggleBtn = null;
  if (canUpload) {
    addToggleBtn = createEl('button', 'btn btn-secondary btn-sm', '+ Add photo');
    addToggleBtn.type = 'button';
    addToggleBtn.setAttribute('aria-expanded', 'false');
    headerActions.append(toggleAllBtn, addToggleBtn);
  } else {
    headerActions.append(toggleAllBtn);
  }

  headerBar.append(titleGroup, headerActions);

  const statusAlert = createEl('p', 'alert');
  statusAlert.hidden = true;

  let uploadForm = null;
  if (canUpload) {
    uploadForm = document.createElement('form');
    uploadForm.className = 'gallery-upload-form';
    uploadForm.hidden = true;
    uploadForm.noValidate = true;

    const fileField = createEl('div', 'field');
    const fileLabel = createEl(
      'label',
      '',
      'Pilih Foto Galeri (Maks 10 foto sekaligus, JPG/PNG/WEBP maks 2 MB/file)'
    );
    fileLabel.htmlFor = 'gallery-files-input';

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.id = 'gallery-files-input';
    fileInput.name = 'photos';
    fileInput.multiple = true;
    fileInput.accept = 'image/jpeg,image/png,image/webp';
    fileInput.dataset.error = 'gallery-files-error';
    fileInput.setAttribute('aria-invalid', 'false');

    const fileError = createEl('p', 'field-error');
    fileError.id = 'gallery-files-error';
    fileError.hidden = true;

    fileField.append(fileLabel, fileInput, fileError);

    const previewsWrap = createEl('div', 'gallery-upload-previews');
    previewsWrap.hidden = true;

    const captionField = createEl('div', 'field');
    const captionLabel = createEl('label', '', 'Keterangan Foto (Opsional)');
    captionLabel.htmlFor = 'gallery-caption-input';

    const captionInput = document.createElement('input');
    captionInput.type = 'text';
    captionInput.id = 'gallery-caption-input';
    captionInput.name = 'caption';
    captionInput.maxLength = 255;
    captionInput.placeholder = 'Contoh: Cuplikan episode 1, poster karakter, atau konsep art...';
    captionInput.dataset.error = 'gallery-caption-error';
    captionInput.setAttribute('aria-invalid', 'false');

    const captionError = createEl('p', 'field-error');
    captionError.id = 'gallery-caption-error';
    captionError.hidden = true;

    captionField.append(captionLabel, captionInput, captionError);

    const uploadAlert = createEl('p', 'alert');
    uploadAlert.hidden = true;

    const formActions = createEl('div', 'dialog-actions');
    const cancelBtn = createEl('button', 'btn btn-ghost btn-sm', 'Batal');
    cancelBtn.type = 'button';
    const submitBtn = createEl('button', 'btn btn-primary btn-sm', 'Unggah ke Galeri');
    submitBtn.type = 'submit';
    formActions.append(cancelBtn, submitBtn);

    uploadForm.append(fileField, previewsWrap, captionField, uploadAlert, formActions);

    fileInput.addEventListener('change', () => {
      setFieldError(fileInput, '');
      releaseUploadPreviewUrls();
      previewsWrap.replaceChildren();
      const selected = Array.from(fileInput.files || []);
      if (selected.length === 0) {
        previewsWrap.hidden = true;
        return;
      }
      selected.forEach((file) => {
        const url = URL.createObjectURL(file);
        uploadPreviewUrls.push(url);
        const thumb = document.createElement('img');
        thumb.src = url;
        thumb.alt = `Pratinjau ${file.name}`;
        thumb.className = 'gallery-upload-preview-img';
        previewsWrap.append(thumb);
      });
      previewsWrap.hidden = false;
    });

    captionInput.addEventListener('input', () => {
      setFieldError(captionInput, '');
    });

    const resetUploadForm = () => {
      releaseUploadPreviewUrls();
      previewsWrap.replaceChildren();
      previewsWrap.hidden = true;
      uploadForm.reset();
      setFieldError(fileInput, '');
      setFieldError(captionInput, '');
      hideAlert(uploadAlert);
    };

    addToggleBtn.addEventListener('click', () => {
      const opening = uploadForm.hidden;
      uploadForm.hidden = !opening;
      addToggleBtn.setAttribute('aria-expanded', String(opening));
      if (opening) {
        fileInput.focus();
      } else {
        resetUploadForm();
      }
    });

    cancelBtn.addEventListener('click', () => {
      uploadForm.hidden = true;
      addToggleBtn.setAttribute('aria-expanded', 'false');
      resetUploadForm();
    });

    uploadForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      setFieldError(fileInput, '');
      setFieldError(captionInput, '');
      hideAlert(uploadAlert);
      hideAlert(statusAlert);

      const files = Array.from(fileInput.files || []);
      if (files.length === 0) {
        setFieldError(fileInput, 'Pilih minimal 1 file foto terlebih dahulu.');
        fileInput.focus();
        return;
      }

      const fd = new FormData();
      files.forEach((file) => {
        fd.append('photos[]', file);
      });
      if (captionInput.value.trim()) {
        fd.append('caption', captionInput.value.trim());
      }

      setButtonLoading(submitBtn, true, 'Mengunggah...', 'Unggah ke Galeri');

      try {
        const res = await apiFetch(`/media/${media.id}/photos`, {
          method: 'POST',
          body: fd,
        });

        const addedPhotos = Array.isArray(res?.data) ? res.data : [];
        activeState.photos = [...addedPhotos.reverse(), ...activeState.photos];
        renderPhotosBody();
        notifyMediaChanged(media.id);
        resetUploadForm();
        uploadForm.hidden = true;
        addToggleBtn.setAttribute('aria-expanded', 'false');
        showAlert(statusAlert, res?.message || 'Foto galeri berhasil diunggah.', 'success');
        announce(res?.message || 'Foto galeri berhasil diunggah.');
      } catch (err) {
        if (err?.status === 401) {
          dialog.close();
          return;
        }
        if (err instanceof ApiError && err.status === 422 && err.errors) {
          let handled = false;
          for (const [field, messages] of Object.entries(err.errors)) {
            const firstMsg = Array.isArray(messages) ? messages[0] : String(messages);
            if (field === 'caption') {
              setFieldError(captionInput, firstMsg);
              captionInput.focus();
              handled = true;
            } else if (field === 'photo' || field === 'photos' || field.startsWith('photos.')) {
              setFieldError(fileInput, firstMsg);
              fileInput.focus();
              handled = true;
            }
          }
          if (!handled) {
            showAlert(uploadAlert, err.message, 'error');
          }
        } else {
          showAlert(uploadAlert, formatApiError(err), 'error');
        }
      } finally {
        setButtonLoading(submitBtn, false, 'Mengunggah...', 'Unggah ke Galeri');
      }
    });
  }

  let authHintBox = null;
  if (!canUpload) {
    authHintBox = createEl('div', 'gallery-auth-hint');
    authHintBox.append(
      createEl(
        'span',
        'muted-text',
        'Sudah menonton atau membaca judul ini? Login untuk ikut menambahkan cuplikan ke galeri.'
      )
    );
    const loginBtn = createEl('button', 'btn btn-secondary btn-sm', 'Login untuk Upload Foto');
    loginBtn.type = 'button';
    loginBtn.addEventListener('click', () => {
      dialog.close();
      window.dispatchEvent(new CustomEvent('flipplay:navigate', { detail: { path: '/login' } }));
    });
    authHintBox.append(loginBtn);
  }

  const galleryContainer = createEl('div', 'gallery-grid-host');

  function renderPhotosBody() {
    const photos = activeState.photos;
    const total = photos.length;
    countPill.textContent = String(total);

    toggleAllBtn.hidden = total <= 5;
    toggleAllBtn.textContent = activeState.showAllPhotos ? 'Ringkas (5 Foto)' : `Lihat Semua (${total})`;
    toggleAllBtn.setAttribute('aria-expanded', String(activeState.showAllPhotos));

    galleryContainer.replaceChildren();

    if (total === 0) {
      galleryContainer.append(
        createEl(
          'p',
          'gallery-empty-box muted-text',
          canUpload
            ? 'Belum ada foto di galeri media ini. Klik "+ Add photo" untuk membagikan cuplikan tontonan Anda.'
            : 'Belum ada foto di galeri media ini.'
        )
      );
      return;
    }

    const visiblePhotos = activeState.showAllPhotos ? photos : photos.slice(0, 5);
    const grid = createEl(
      'div',
      activeState.showAllPhotos ? 'imdb-photos-grid-all' : 'imdb-photos-grid'
    );

    visiblePhotos.forEach((photo, idx) => {
      const tile = createEl('div', 'imdb-photo-tile');
      const openBtn = createEl('button', 'imdb-photo-btn');
      openBtn.type = 'button';
      openBtn.setAttribute(
        'aria-label',
        `Buka foto ${idx + 1}${photo.caption ? `: ${photo.caption}` : ''}`
      );

      const img = document.createElement('img');
      img.src = photo.photo_url;
      img.alt = formatPhotoAlt(photo, idx, media.title);
      img.className = 'imdb-photo-img';
      img.loading = 'lazy';
      openBtn.append(img);

      if (!activeState.showAllPhotos && idx === 4 && total > 5) {
        const moreBadge = createEl('span', 'imdb-photo-more', `+${total - 5}`);
        moreBadge.setAttribute('aria-hidden', 'true');
        openBtn.append(moreBadge);
      }

      openBtn.addEventListener('click', () => openLightbox(idx));
      tile.append(openBtn);

      if (canDeletePhoto(photo)) {
        const delBtn = createEl('button', 'imdb-photo-delete', '×');
        delBtn.type = 'button';
        delBtn.setAttribute(
          'aria-label',
          `Hapus foto ${idx + 1}${photo.caption ? `: ${photo.caption}` : ''}`
        );
        delBtn.addEventListener('click', async () => {
          hideAlert(statusAlert);
          const confirmed = await openConfirmDialog({
            title: 'Hapus Foto Galeri?',
            message: 'Foto galeri ini akan dihapus permanen dari penyimpanan.',
            confirmLabel: 'Ya, Hapus',
          });
          if (!confirmed) {
            return;
          }

          delBtn.disabled = true;
          try {
            const res = await apiFetch(`/media/${media.id}/photos/${photo.id}`, {
              method: 'DELETE',
            });
            activeState.photos = activeState.photos.filter((item) => item.id !== photo.id);
            renderPhotosBody();
            notifyMediaChanged(media.id);
            showAlert(statusAlert, res?.message || 'Foto galeri berhasil dihapus.', 'success');
            announce('Foto galeri berhasil dihapus.');
          } catch (err) {
            if (err?.status === 401) {
              dialog.close();
              return;
            }
            delBtn.disabled = false;
            showAlert(statusAlert, formatApiError(err), 'error');
          }
        });
        tile.append(delBtn);
      }

      grid.append(tile);
    });

    galleryContainer.append(grid);
  }

  toggleAllBtn.addEventListener('click', () => {
    activeState.showAllPhotos = !activeState.showAllPhotos;
    renderPhotosBody();
  });

  section.__refreshGallery = renderPhotosBody;

  renderPhotosBody();
  section.append(headerBar, statusAlert);
  if (uploadForm) {
    section.append(uploadForm);
  } else if (authHintBox) {
    section.append(authHintBox);
  }
  section.append(galleryContainer);

  return section;
}

function buildReviewsSection(media) {
  const section = createEl('section', 'detail-section');
  const canReview = isAuthenticated();
  const isCreator = canReview && getRole() === 'creator';
  const currentUser = getUser();

  let editingReviewId = null;

  const getAverageRating = () => {
    const items = activeState.reviews;
    if (items.length === 0) {
      return null;
    }
    const total = items.reduce((sum, item) => sum + Number(item.rating || 0), 0);
    return Number((total / items.length).toFixed(1));
  };

  const findMyReview = () => {
    if (!canReview || !currentUser?.id) {
      return null;
    }
    return (
      activeState.reviews.find(
        (item) => item.author?.id && Number(item.author.id) === Number(currentUser.id)
      ) || null
    );
  };

  const countPill = createEl('span', 'count-pill', String(activeState.reviews.length));
  const avgPill = createEl('span', 'rating-pill', '');

  const headerBar = createEl('div', 'section-header-bar');
  const titleGroup = createEl('div', 'section-title-group');
  const barAccent = createEl('span', 'section-bar-accent');
  barAccent.setAttribute('aria-hidden', 'true');
  const heading = createEl('h2', 'section-subtitle', 'Ulasan Pengguna');
  titleGroup.append(barAccent, heading, countPill, avgPill);

  const headerActions = createEl('div', 'section-actions');
  let writeToggleBtn = null;
  if (canReview) {
    writeToggleBtn = createEl('button', 'btn btn-secondary btn-sm', '+ Tulis Ulasan');
    writeToggleBtn.type = 'button';
    writeToggleBtn.setAttribute('aria-expanded', 'false');
    headerActions.append(writeToggleBtn);
  }
  headerBar.append(titleGroup, headerActions);

  const statusAlert = createEl('p', 'alert');
  statusAlert.hidden = true;

  let reviewForm = null;
  let ratingSelect = null;
  let commentInput = null;
  let reviewSubmitBtn = null;
  let reviewAlert = null;

  const resetReviewForm = () => {
    if (!reviewForm) {
      return;
    }
    editingReviewId = null;
    reviewForm.reset();
    clearFormErrors(reviewForm);
    hideAlert(reviewAlert);
    reviewSubmitBtn.textContent = 'Kirim Ulasan';
  };

  if (canReview) {
    reviewForm = document.createElement('form');
    reviewForm.className = 'review-form';
    reviewForm.hidden = true;
    reviewForm.noValidate = true;

    const ratingField = createEl('div', 'field');
    const ratingLabel = createEl('label', '', 'Rating Anda (1 - 10)');
    ratingLabel.htmlFor = 'review-rating-select';

    ratingSelect = document.createElement('select');
    ratingSelect.id = 'review-rating-select';
    ratingSelect.name = 'rating';
    ratingSelect.dataset.error = 'review-rating-error';
    ratingSelect.setAttribute('aria-invalid', 'false');

    const placeholderOpt = document.createElement('option');
    placeholderOpt.value = '';
    placeholderOpt.textContent = 'Pilih rating (1 - 10)...';
    ratingSelect.append(placeholderOpt);

    const labels = {
      10: '10 — Mahakarya',
      9: '9 — Luar Biasa',
      8: '8 — Sangat Bagus',
      7: '7 — Bagus',
      6: '6 — Cukup Bagus',
      5: '5 — Biasa Saja',
      4: '4 — Kurang',
      3: '3 — Buruk',
      2: '2 — Sangat Buruk',
      1: '1 — Terburuk',
    };
    for (let score = 10; score >= 1; score -= 1) {
      const opt = document.createElement('option');
      opt.value = String(score);
      opt.textContent = labels[score];
      ratingSelect.append(opt);
    }

    const ratingError = createEl('p', 'field-error');
    ratingError.id = 'review-rating-error';
    ratingError.hidden = true;
    ratingField.append(ratingLabel, ratingSelect, ratingError);

    const commentField = createEl('div', 'field');
    const commentLabel = createEl('label', '', 'Tulis Ulasan (Minimal 3 karakter, maks 1000)');
    commentLabel.htmlFor = 'review-comment-input';

    commentInput = document.createElement('textarea');
    commentInput.id = 'review-comment-input';
    commentInput.name = 'comment';
    commentInput.rows = 3;
    commentInput.maxLength = 1000;
    commentInput.placeholder = 'Ceritakan pendapat Anda setelah menonton atau membaca judul ini...';
    commentInput.dataset.error = 'review-comment-error';
    commentInput.setAttribute('aria-invalid', 'false');

    const commentError = createEl('p', 'field-error');
    commentError.id = 'review-comment-error';
    commentError.hidden = true;
    commentField.append(commentLabel, commentInput, commentError);

    reviewAlert = createEl('p', 'alert');
    reviewAlert.hidden = true;

    const formActions = createEl('div', 'dialog-actions');
    const cancelBtn = createEl('button', 'btn btn-ghost btn-sm', 'Batal');
    cancelBtn.type = 'button';
    reviewSubmitBtn = createEl('button', 'btn btn-primary btn-sm', 'Kirim Ulasan');
    reviewSubmitBtn.type = 'submit';
    formActions.append(cancelBtn, reviewSubmitBtn);

    reviewForm.append(ratingField, commentField, reviewAlert, formActions);

    const clearControlError = (event) => {
      if (event.target instanceof HTMLElement && event.target.hasAttribute('data-error')) {
        setFieldError(event.target, '');
      }
    };
    reviewForm.addEventListener('input', clearControlError);
    reviewForm.addEventListener('change', clearControlError);

    writeToggleBtn.addEventListener('click', () => {
      const opening = reviewForm.hidden;
      if (opening) {
        resetReviewForm();
        reviewForm.hidden = false;
        writeToggleBtn.setAttribute('aria-expanded', 'true');
        ratingSelect.focus();
      } else {
        reviewForm.hidden = true;
        writeToggleBtn.setAttribute('aria-expanded', 'false');
        resetReviewForm();
      }
    });

    cancelBtn.addEventListener('click', () => {
      reviewForm.hidden = true;
      writeToggleBtn.setAttribute('aria-expanded', 'false');
      resetReviewForm();
    });

    reviewForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      clearFormErrors(reviewForm);
      hideAlert(reviewAlert);
      hideAlert(statusAlert);

      const isEditing = editingReviewId !== null;
      const defaultLabel = isEditing ? 'Simpan Perubahan' : 'Kirim Ulasan';
      const payload = {
        rating: ratingSelect.value ? Number(ratingSelect.value) : '',
        comment: commentInput.value.trim(),
      };

      setButtonLoading(reviewSubmitBtn, true, 'Menyimpan...', defaultLabel);

      try {
        const endpoint = isEditing
          ? `/media/${media.id}/reviews/${editingReviewId}`
          : `/media/${media.id}/reviews`;
        const res = await apiFetch(endpoint, {
          method: isEditing ? 'PUT' : 'POST',
          body: payload,
        });

        const saved = res?.data;
        if (saved) {
          if (isEditing) {
            activeState.reviews = activeState.reviews.map((item) =>
              item.id === saved.id ? saved : item
            );
          } else {
            activeState.reviews = [saved, ...activeState.reviews];
          }
        }

        reviewForm.hidden = true;
        writeToggleBtn.setAttribute('aria-expanded', 'false');
        resetReviewForm();
        renderReviewsBody();
        notifyMediaChanged(media.id);
        showAlert(
          statusAlert,
          res?.message || (isEditing ? 'Ulasan berhasil diperbarui.' : 'Ulasan Anda berhasil ditambahkan.'),
          'success'
        );
        announce(res?.message || 'Ulasan berhasil disimpan.');
      } catch (err) {
        if (err?.status === 401) {
          dialog.close();
          return;
        }
        if (err instanceof ApiError && err.status === 422 && err.errors) {
          const matched = applyValidationErrors(reviewForm, err.errors);
          if (!matched) {
            showAlert(reviewAlert, err.message, 'error');
          }
        } else {
          showAlert(reviewAlert, formatApiError(err), 'error');
        }
      } finally {
        const finalLabel = editingReviewId !== null ? 'Simpan Perubahan' : 'Kirim Ulasan';
        setButtonLoading(reviewSubmitBtn, false, 'Menyimpan...', finalLabel);
      }
    });
  }

  let authHintBox = null;
  if (!canReview) {
    authHintBox = createEl('div', 'gallery-auth-hint');
    authHintBox.append(
      createEl(
        'span',
        'muted-text',
        'Sudah menonton atau membaca judul ini? Login untuk menulis ulasan dan memberi rating.'
      )
    );
    const loginBtn = createEl('button', 'btn btn-secondary btn-sm', 'Login untuk Tulis Ulasan');
    loginBtn.type = 'button';
    loginBtn.addEventListener('click', () => {
      dialog.close();
      window.dispatchEvent(new CustomEvent('flipplay:navigate', { detail: { path: '/login' } }));
    });
    authHintBox.append(loginBtn);
  }

  const listContainer = createEl('div', 'reviews-list-host');

  function formatDateLabel(isoDate) {
    if (!isoDate) {
      return '';
    }
    try {
      return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(isoDate));
    } catch {
      return '';
    }
  }

  function renderReviewsBody() {
    const reviews = activeState.reviews;
    const total = reviews.length;
    const avg = getAverageRating();

    countPill.textContent = String(total);
    if (avg !== null) {
      avgPill.hidden = false;
      avgPill.textContent = `★ ${avg.toFixed(1)} / 10`;
    } else {
      avgPill.hidden = true;
      avgPill.textContent = '';
    }

    if (writeToggleBtn) {
      const hasMyReview = Boolean(findMyReview());
      writeToggleBtn.hidden = hasMyReview;
    }

    listContainer.replaceChildren();

    if (total === 0) {
      listContainer.append(
        createEl(
          'p',
          'gallery-empty-box muted-text',
          canReview
            ? 'Belum ada ulasan untuk media ini. Jadilah yang pertama memberi rating dan ulasan!'
            : 'Belum ada ulasan pengguna untuk media ini.'
        )
      );
      return;
    }

    const list = createEl('div', 'reviews-list');

    reviews.forEach((review) => {
      const card = createEl('article', 'review-item');

      const header = createEl('div', 'review-item-header');
      const authorGroup = createEl('div', 'review-author-group');
      const authorName = review.author?.name || 'Pengguna';
      const isOwner = Boolean(
        canReview &&
          currentUser?.id &&
          review.author?.id &&
          Number(review.author.id) === Number(currentUser.id)
      );

      authorGroup.append(createEl('strong', '', authorName));
      if (isOwner) {
        authorGroup.append(createEl('span', 'badge badge-collection-status', 'Anda'));
      }
      if (review.author?.role === 'creator') {
        authorGroup.append(createEl('span', 'role-badge role-creator', 'creator'));
      }

      const metaRight = createEl('div', 'review-meta-right');
      metaRight.append(createEl('span', 'rating-pill', `★ ${review.rating} / 10`));
      const dateStr = formatDateLabel(review.created_at);
      if (dateStr) {
        metaRight.append(createEl('span', 'muted-text small-text', dateStr));
      }

      header.append(authorGroup, metaRight);

      const commentEl = createEl('p', 'review-comment', review.comment);
      card.append(header, commentEl);

      if (isOwner || isCreator) {
        const actions = createEl('div', 'review-item-actions');

        if (isOwner && reviewForm) {
          const editBtn = createEl('button', 'btn btn-secondary btn-sm', 'Edit Ulasan');
          editBtn.type = 'button';
          editBtn.addEventListener('click', () => {
            clearFormErrors(reviewForm);
            hideAlert(reviewAlert);
            editingReviewId = review.id;
            ratingSelect.value = String(review.rating);
            commentInput.value = review.comment;
            reviewSubmitBtn.textContent = 'Simpan Perubahan';
            reviewForm.hidden = false;
            ratingSelect.focus();
            reviewForm.scrollIntoView({ block: 'nearest' });
          });
          actions.append(editBtn);
        }

        const delBtn = createEl('button', 'btn btn-danger btn-sm', 'Hapus');
        delBtn.type = 'button';
        delBtn.setAttribute('aria-label', `Hapus ulasan oleh ${authorName}`);
        delBtn.addEventListener('click', async () => {
          hideAlert(statusAlert);
          const confirmed = await openConfirmDialog({
            title: 'Hapus Ulasan?',
            message: 'Ulasan ini akan dihapus permanen.',
            confirmLabel: 'Ya, Hapus',
          });
          if (!confirmed) {
            return;
          }

          setButtonLoading(delBtn, true, 'Menghapus...', 'Hapus');
          try {
            const res = await apiFetch(`/media/${media.id}/reviews/${review.id}`, {
              method: 'DELETE',
            });
            activeState.reviews = activeState.reviews.filter((item) => item.id !== review.id);
            if (editingReviewId === review.id && reviewForm) {
              reviewForm.hidden = true;
              resetReviewForm();
            }
            renderReviewsBody();
            notifyMediaChanged(media.id);
            showAlert(statusAlert, res?.message || 'Ulasan berhasil dihapus.', 'success');
            announce('Ulasan berhasil dihapus.');
          } catch (err) {
            if (err?.status === 401) {
              dialog.close();
              return;
            }
            setButtonLoading(delBtn, false, 'Menghapus...', 'Hapus');
            showAlert(statusAlert, formatApiError(err), 'error');
          }
        });
        actions.append(delBtn);

        card.append(actions);
      }

      list.append(card);
    });

    listContainer.append(list);
  }

  renderReviewsBody();
  section.append(headerBar, statusAlert);
  if (reviewForm) {
    section.append(reviewForm);
  } else if (authHintBox) {
    section.append(authHintBox);
  }
  section.append(listContainer);

  return section;
}

export async function openMediaDetailDialog(mediaId) {
  releaseUploadPreviewUrls();
  activeState = {
    media: null,
    photos: [],
    reviews: [],
    lightboxIndex: 0,
    showAllPhotos: false,
    lightboxDeleting: false,
  };

  titleEl.textContent = 'Memuat Detail Media...';
  const loadingBox = createEl('div', 'state-box');
  const spinner = createEl('span', 'spinner');
  spinner.setAttribute('aria-hidden', 'true');
  loadingBox.append(spinner, createEl('span', '', 'Mengambil detail media dari API...'));
  bodyEl.replaceChildren(loadingBox);

  dialog.returnValue = '';
  dialog.showModal();

  try {
    const response = await apiFetch(`/media/${mediaId}`, { skipAuthRedirect: true });
    const media = response?.data ?? response;

    activeState.media = media;
    activeState.photos = Array.isArray(media.photos) ? [...media.photos] : [];
    activeState.reviews = Array.isArray(media.reviews) ? [...media.reviews] : [];

    titleEl.textContent = media.title || 'Detail Media';

    const content = createEl('div', 'detail-stack');

    if (media.thumbnail_url) {
      const coverWrap = createEl('div', 'detail-cover-wrap');
      const img = document.createElement('img');
      img.src = media.thumbnail_url;
      img.alt = `Cover ${media.title}`;
      img.className = 'detail-cover-img';

      const urlBox = createEl('div', 'url-preview-row');
      const urlLabel = createEl('span', 'muted-text', 'URL File API: ');
      const urlLink = createEl('a', 'api-url-link', media.thumbnail_url);
      urlLink.href = media.thumbnail_url;
      urlLink.target = '_blank';
      urlLink.rel = 'noopener noreferrer';
      urlBox.append(urlLabel, urlLink);

      coverWrap.append(img, urlBox);
      content.append(coverWrap);
    } else {
      content.append(createMediaPlaceholder(media));
    }

    const dl = createEl('dl', 'detail-list');
    dl.append(...buildMetaRow('Tipe', media.type));
    dl.append(...buildMetaRow('Genre', media.genre));
    dl.append(...buildMetaRow('Tahun Rilis', String(media.release_year ?? '-')));
    dl.append(...buildMetaRow('Rating Katalog', `${Number(media.rating ?? 0).toFixed(1)} / 10`));
    if (media.average_review_rating !== null && media.average_review_rating !== undefined) {
      dl.append(
        ...buildMetaRow(
          'Rating Ulasan',
          `${Number(media.average_review_rating).toFixed(1)} / 10 (${activeState.reviews.length} ulasan)`
        )
      );
    }
    dl.append(...buildMetaRow('Status', media.is_available ? 'Tersedia' : 'Tidak Tersedia'));

    if (media.video_details) {
      dl.append(...buildMetaRow('Kategori', media.video_details.category || '-'));
      dl.append(...buildMetaRow('Durasi', media.video_details.duration_minutes ? `${media.video_details.duration_minutes} menit` : '-'));
      dl.append(...buildMetaRow('Resolusi', media.video_details.resolution || '-'));
    }

    if (media.reading_details) {
      dl.append(...buildMetaRow('Penulis', media.reading_details.author || '-'));
      dl.append(...buildMetaRow('Format Bacaan', media.reading_details.reading_format || '-'));
      dl.append(...buildMetaRow('Jumlah Halaman', media.reading_details.total_pages ? `${media.reading_details.total_pages} halaman` : '-'));
    }

    content.append(dl);
    content.append(buildPhotosSection(media));
    content.append(buildReviewsSection(media));

    const collectorsSection = createEl('div', 'collectors-box');
    collectorsSection.append(createEl('h2', 'section-subtitle', 'Disimpan oleh Pengguna'));
    const users = Array.isArray(media.saved_by_users) ? media.saved_by_users : [];
    if (users.length === 0) {
      collectorsSection.append(createEl('p', 'muted-text', 'Belum ada pengguna yang menyimpan media ini ke koleksi.'));
    } else {
      const ul = createEl('ul', 'pill-list');
      users.forEach((user) => {
        ul.append(createEl('li', 'pill-item', `${user.name} (${user.membership_tier || user.role || 'member'})`));
      });
      collectorsSection.append(ul);
    }

    content.append(collectorsSection);
    bodyEl.replaceChildren(content);
  } catch (err) {
    titleEl.textContent = 'Gagal Memuat Detail';
    const errBox = createEl('p', 'alert alert-error', formatApiError(err));
    bodyEl.replaceChildren(errBox);
  }
}

dialog?.addEventListener('close', () => {
  releaseUploadPreviewUrls();
  dialog.returnValue = '';
});
