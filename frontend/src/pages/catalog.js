import { apiFetch, formatApiError } from '../api.js';
import { getRole, getUser, isAuthenticated } from '../auth.js';
import { announce, createEl, createMediaPlaceholder, hideAlert, setButtonLoading, showAlert } from '../ui.js';
import { openMediaDetailDialog } from '../components/mediaDetailDialog.js';
import { openAddCollectionDialog } from '../components/addCollectionDialog.js';

export function renderCatalogPage(container, navigate) {
  const state = {
    media: [],
    searchTitle: '',
    filterType: '',
  };

  const section = createEl('section', 'page-stack');

  const hero = createEl('div', 'hero-banner card');
  const heroText = createEl('div', 'hero-copy');
  const eyebrow = createEl('p', 'eyebrow', 'FlipPlay Platform');
  const heading = createEl('h1', 'page-title', 'Katalog Media Streaming & Digital Reading');
  const desc = createEl('p', 'muted-text', 'Jelajahi katalog video anime, film, dan bacaan digital terbaru yang terhubung langsung dengan FlipPlay REST API.');
  heroText.append(eyebrow, heading, desc);

  const heroActions = createEl('div', 'hero-actions');
  if (isAuthenticated() && getRole() === 'creator') {
    const studioLink = createEl('a', 'btn btn-primary', 'Buka Creator Studio');
    studioLink.href = '/creator-studio';
    studioLink.setAttribute('data-link', '');
    heroActions.append(studioLink);
  } else if (isAuthenticated()) {
    const collLink = createEl('a', 'btn btn-primary', 'Lihat Koleksi Saya');
    collLink.href = '/collection';
    collLink.setAttribute('data-link', '');
    heroActions.append(collLink);
  } else {
    const loginLink = createEl('a', 'btn btn-primary', 'Login / Daftar');
    loginLink.href = '/login';
    loginLink.setAttribute('data-link', '');
    heroActions.append(loginLink);
  }
  hero.append(heroText, heroActions);

  const searchCard = createEl('div', 'card');
  const searchLandmark = document.createElement('search');
  const searchForm = createEl('form', 'search-bar');
  searchForm.id = 'catalog-search-form';

  const searchInputGroup = createEl('div', 'field grow');
  const searchLabel = createEl('label', '', 'Cari Judul Media');
  searchLabel.htmlFor = 'catalog-search-input';
  const searchInput = document.createElement('input');
  searchInput.type = 'search';
  searchInput.id = 'catalog-search-input';
  searchInput.name = 'title';
  searchInput.placeholder = 'Contoh: Cyberpunk, Attack on Titan, Chainsaw Man...';
  searchInput.setAttribute('autocorrect', 'off');
  searchInput.setAttribute('autocapitalize', 'none');
  searchInput.setAttribute('spellcheck', 'false');
  searchInputGroup.append(searchLabel, searchInput);

  const typeGroup = createEl('div', 'field');
  const typeLabel = createEl('label', '', 'Filter Tipe');
  typeLabel.htmlFor = 'catalog-type-select';
  const typeSelect = document.createElement('select');
  typeSelect.id = 'catalog-type-select';
  typeSelect.name = 'type';
  [
    ['', 'Semua Tipe'],
    ['Video Streaming', 'Video Streaming'],
    ['Digital Reading', 'Digital Reading'],
  ].forEach(([val, text]) => {
    const opt = document.createElement('option');
    opt.value = val;
    opt.textContent = text;
    typeSelect.append(opt);
  });
  typeGroup.append(typeLabel, typeSelect);

  const searchButtons = createEl('div', 'search-actions');
  const searchBtn = createEl('button', 'btn btn-primary', 'Cari');
  searchBtn.type = 'submit';
  const refreshBtn = createEl('button', 'btn btn-secondary', 'Muat Ulang');
  refreshBtn.type = 'button';
  searchButtons.append(searchBtn, refreshBtn);

  searchForm.append(searchInputGroup, typeGroup, searchButtons);
  searchLandmark.append(searchForm);
  searchCard.append(searchLandmark);

  const actionAlert = createEl('p', 'alert');
  actionAlert.hidden = true;

  const loadingBox = createEl('div', 'state-box');
  loadingBox.hidden = true;
  const spinner = createEl('span', 'spinner');
  spinner.setAttribute('aria-hidden', 'true');
  loadingBox.append(spinner, createEl('span', '', 'Memuat katalog media FlipPlay...'));

  const errorBox = createEl('div', 'alert alert-error');
  errorBox.hidden = true;
  const errorText = createEl('p', '');
  const retryBtn = createEl('button', 'btn btn-secondary btn-sm', 'Coba Lagi');
  retryBtn.type = 'button';
  errorBox.append(errorText, retryBtn);

  const emptyBox = createEl('div', 'state-box', 'Tidak ada media yang cocok dengan pencarian Anda.');
  emptyBox.hidden = true;

  const grid = createEl('div', 'media-grid');
  grid.setAttribute('aria-busy', 'false');

  async function handleSaveToCollection(media, button) {
    hideAlert(actionAlert);

    const currentUser = getUser();
    if (!isAuthenticated() || !currentUser?.id) {
      setButtonLoading(button, true, 'Memeriksa...', 'Simpan ke Koleksi');
      try {
        await apiFetch('/auth/me');
      } catch (err) {
        if (err?.status !== 401) {
          showAlert(actionAlert, formatApiError(err), 'error');
        }
      } finally {
        setButtonLoading(button, false, 'Memeriksa...', 'Simpan ke Koleksi');
      }
      return;
    }

    openAddCollectionDialog(media, (result) => {
      showAlert(actionAlert, result?.message || `Media "${media.title}" ditambahkan ke koleksi.`, 'success');
      announce(`Media ${media.title} ditambahkan ke koleksi.`);
    });
  }

  function renderGrid() {
    grid.replaceChildren();
    emptyBox.hidden = state.media.length > 0;

    state.media.forEach((media) => {
      const card = createEl('article', 'card media-card');

      const thumbWrap = createEl('button', 'media-thumb-box media-card-trigger');
      thumbWrap.type = 'button';
      thumbWrap.setAttribute('aria-label', `Lihat detail dan galeri ${media.title}`);
      if (media.thumbnail_url) {
        const img = document.createElement('img');
        img.src = media.thumbnail_url;
        img.alt = `Cover ${media.title}`;
        img.className = 'media-thumb-img';
        img.loading = 'lazy';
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

      const metaRow = createEl('div', 'media-meta-row');
      metaRow.append(createEl('span', 'rating-pill', `★ ${Number(media.rating ?? 0).toFixed(1)}`));
      metaRow.append(createEl('span', 'muted-text', String(media.release_year ?? '-')));
      metaRow.append(
        createEl(
          'span',
          `badge ${media.is_available ? 'badge-available' : 'badge-unavailable'}`,
          media.is_available ? 'Tersedia' : 'Tidak Tersedia'
        )
      );
      metaRow.append(createEl('span', 'badge badge-gallery-count', `${media.photos_count ?? 0} foto`));
      const reviewLabel =
        media.reviews_count > 0 && media.average_review_rating != null
          ? `${media.reviews_count} ulasan (★ ${Number(media.average_review_rating).toFixed(1)})`
          : `${media.reviews_count ?? 0} ulasan`;
      metaRow.append(createEl('span', 'badge badge-review-count', reviewLabel));

      const genreText = createEl('p', 'media-genre', media.genre);

      let extraText = '';
      if (media.video_details) {
        extraText = [media.video_details.category, media.video_details.resolution].filter(Boolean).join(' • ');
      } else if (media.reading_details) {
        extraText = [media.reading_details.author, media.reading_details.reading_format].filter(Boolean).join(' • ');
      }
      const subMeta = createEl('p', 'muted-text small-text', extraText || 'Konten FlipPlay');

      body.append(titleEl, metaRow, genreText, subMeta);

      if (media.thumbnail_url) {
        const urlLink = createEl('a', 'api-url-link small-text', 'Lihat File Cover (URL API)');
        urlLink.href = media.thumbnail_url;
        urlLink.target = '_blank';
        urlLink.rel = 'noopener noreferrer';
        body.append(urlLink);
      }

      const actions = createEl('div', 'media-card-actions');
      const detailBtn = createEl('button', 'btn btn-secondary btn-sm', 'Detail & Galeri');
      detailBtn.type = 'button';
      detailBtn.addEventListener('click', () => openMediaDetailDialog(media.id));

      const saveBtn = createEl('button', 'btn btn-primary btn-sm', 'Simpan ke Koleksi');
      saveBtn.type = 'button';
      saveBtn.addEventListener('click', () => handleSaveToCollection(media, saveBtn));

      actions.append(detailBtn, saveBtn);
      card.append(thumbWrap, body, actions);
      grid.append(card);
    });
  }

  async function loadMedia() {
    loadingBox.hidden = false;
    errorBox.hidden = true;
    emptyBox.hidden = true;
    grid.setAttribute('aria-busy', 'true');
    grid.replaceChildren();
    setButtonLoading(searchBtn, true, 'Mencari...', 'Cari');
    refreshBtn.disabled = true;

    try {
      const params = new URLSearchParams({ per_page: '50' });
      if (state.searchTitle) {
        params.set('title', state.searchTitle);
      }
      if (state.filterType) {
        params.set('type', state.filterType);
      }

      const payload = await apiFetch(`/media?${params.toString()}`, { skipAuthRedirect: true });
      state.media = Array.isArray(payload) ? payload : (payload?.data ?? []);
      renderGrid();
    } catch (err) {
      state.media = [];
      errorText.textContent = formatApiError(err);
      errorBox.hidden = false;
    } finally {
      loadingBox.hidden = true;
      grid.setAttribute('aria-busy', 'false');
      setButtonLoading(searchBtn, false, 'Mencari...', 'Cari');
      refreshBtn.disabled = false;
    }
  }

  const handleMediaChanged = (event) => {
    if (!section.isConnected) {
      window.removeEventListener('flipplay:media-changed', handleMediaChanged);
      return;
    }
    const { mediaId, photosCount, reviewsCount, averageReviewRating } = event.detail || {};
    if (!mediaId) {
      return;
    }
    let changed = false;
    state.media = state.media.map((item) => {
      if (item.id === mediaId) {
        changed = true;
        return {
          ...item,
          ...(typeof photosCount === 'number' ? { photos_count: photosCount } : {}),
          ...(typeof reviewsCount === 'number' ? { reviews_count: reviewsCount } : {}),
          ...(averageReviewRating !== undefined ? { average_review_rating: averageReviewRating } : {}),
        };
      }
      return item;
    });
    if (changed) {
      renderGrid();
    }
  };

  window.addEventListener('flipplay:media-changed', handleMediaChanged);

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    state.searchTitle = searchInput.value.trim();
    state.filterType = typeSelect.value;
    loadMedia();
  });

  typeSelect.addEventListener('change', () => {
    state.searchTitle = searchInput.value.trim();
    state.filterType = typeSelect.value;
    loadMedia();
  });

  refreshBtn.addEventListener('click', () => {
    searchInput.value = '';
    typeSelect.value = '';
    state.searchTitle = '';
    state.filterType = '';
    hideAlert(actionAlert);
    loadMedia();
  });

  retryBtn.addEventListener('click', loadMedia);

  section.append(hero, searchCard, actionAlert, loadingBox, errorBox, emptyBox, grid);
  container.append(section);
  loadMedia();
}
