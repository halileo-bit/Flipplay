import { apiFetch, formatApiError } from '../api.js';
import { createEl, createMediaPlaceholder } from '../ui.js';

const dialog = document.getElementById('media-detail-dialog');
const titleEl = document.getElementById('media-detail-title');
const bodyEl = document.getElementById('media-detail-body');

function buildMetaRow(label, value) {
  const dt = createEl('dt', '', label);
  const dd = createEl('dd', '', value ?? '-');
  return [dt, dd];
}

export async function openMediaDetailDialog(mediaId, { useCreatorEndpoint = false } = {}) {
  titleEl.textContent = 'Memuat Detail Media...';
  const loadingBox = createEl('div', 'state-box');
  const spinner = createEl('span', 'spinner');
  spinner.setAttribute('aria-hidden', 'true');
  loadingBox.append(spinner, createEl('span', '', 'Mengambil detail media dari API...'));
  bodyEl.replaceChildren(loadingBox);

  dialog.returnValue = '';
  dialog.showModal();

  try {
    const endpoint = useCreatorEndpoint ? `/creator/media/${mediaId}` : `/media/${mediaId}`;
    const response = await apiFetch(endpoint, { skipAuthRedirect: !useCreatorEndpoint });
    const media = response?.data ?? response;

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
    dl.append(...buildMetaRow('Rating', `${Number(media.rating ?? 0).toFixed(1)} / 10`));
    dl.append(...buildMetaRow('Status', media.is_available ? 'Tersedia' : 'Tidak Tersedia'));
    dl.append(
      ...buildMetaRow(
        'Status Publikasi',
        media.publication_status === 'published' ? 'Published' : 'Draft'
      )
    );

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
