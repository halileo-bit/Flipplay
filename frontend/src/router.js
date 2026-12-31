import { getRole, isAuthenticated } from './auth.js';
import { setFlash } from './ui.js';
import { renderNavbar } from './components/navbar.js';
import { renderCatalogPage } from './pages/catalog.js';
import { renderLoginPage, renderRegisterPage } from './pages/authPages.js';
import { renderCollectionPage } from './pages/collection.js';
import { renderCreatorPage } from './pages/creator.js';

const mainEl = document.getElementById('app-main');

let currentPath = '/';

function normalizePath(pathname) {
  if (!pathname || pathname === '/') {
    return '/';
  }
  const trimmed = pathname.replace(/\/+$/, '');
  if (trimmed === '/creator') {
    return '/creator-studio';
  }
  return trimmed || '/';
}

export function getCurrentPath() {
  return currentPath;
}

export function navigate(path, { replace = false } = {}) {
  const target = normalizePath(path);
  if (window.location.pathname !== target) {
    const method = replace ? 'replaceState' : 'pushState';
    window.history[method]({}, '', target);
  }
  renderRoute();
}

export function renderRoute() {
  let path = normalizePath(window.location.pathname);

  if (path === '/creator-studio') {
    if (!isAuthenticated()) {
      setFlash('Silakan login terlebih dahulu untuk mengakses Creator Studio.', 'error');
      window.history.replaceState({}, '', '/login');
      path = '/login';
    } else if (getRole() !== 'creator') {
      setFlash('Akses ditolak: Halaman Creator Studio hanya dapat diakses oleh role creator.', 'error');
      window.history.replaceState({}, '', '/login');
      path = '/login';
    }
  }

  if (path === '/collection' && !isAuthenticated()) {
    setFlash('Silakan login terlebih dahulu untuk melihat koleksi media Anda.', 'error');
    window.history.replaceState({}, '', '/login');
    path = '/login';
  }

  currentPath = path;
  renderNavbar(currentPath, navigate);
  mainEl.replaceChildren();

  switch (path) {
    case '/':
      renderCatalogPage(mainEl, navigate);
      break;
    case '/login':
      renderLoginPage(mainEl, navigate);
      break;
    case '/register':
      renderRegisterPage(mainEl, navigate);
      break;
    case '/collection':
      renderCollectionPage(mainEl, navigate);
      break;
    case '/creator-studio':
      renderCreatorPage(mainEl, navigate);
      break;
    default:
      window.history.replaceState({}, '', '/');
      currentPath = '/';
      renderNavbar('/', navigate);
      renderCatalogPage(mainEl, navigate);
      break;
  }
}

export function initRouter() {
  window.addEventListener('popstate', () => {
    renderRoute();
  });

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a[data-link]');
    if (!anchor) {
      return;
    }
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    navigate(anchor.getAttribute('href') || '/');
  });

  window.addEventListener('flipplay:navigate', (event) => {
    const targetPath = event.detail?.path;
    if (typeof targetPath === 'string' && targetPath) {
      navigate(targetPath);
    }
  });

  renderRoute();
}
