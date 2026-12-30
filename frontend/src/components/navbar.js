import { apiFetch } from '../api.js';
import { clearAuth, getRole, getUser, isAuthenticated } from '../auth.js';
import { createEl, setFlash } from '../ui.js';

let resizeObserver = null;
let lastHeaderWidth = 0;

function isPopoverOpen(el) {
  try {
    return Boolean(el && el.matches(':popover-open'));
  } catch {
    return false;
  }
}

function syncNavbarLayout(header, inner, navList) {
  if (!header || !inner || !navList) {
    return;
  }

  const wasOpen = isPopoverOpen(navList);
  header.classList.add('is-measuring');
  header.classList.add('is-wide');
  navList.removeAttribute('popover');

  const fitsWide = inner.scrollWidth <= inner.clientWidth;

  if (fitsWide) {
    header.classList.add('is-wide');
    navList.removeAttribute('popover');
  } else {
    header.classList.remove('is-wide');
    navList.setAttribute('popover', 'auto');
    if (wasOpen && typeof navList.showPopover === 'function') {
      try {
        navList.showPopover();
      } catch {
      }
    }
  }

  requestAnimationFrame(() => {
    header.classList.remove('is-measuring');
  });
}

function attachNavbarObserver(header, inner, navList) {
  if (resizeObserver) {
    resizeObserver.disconnect();
  }

  lastHeaderWidth = header.clientWidth;

  resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === header) {
        const nextWidth = header.clientWidth;
        const isWide = header.classList.contains('is-wide');
        if (!isWide && nextWidth <= lastHeaderWidth) {
          lastHeaderWidth = nextWidth;
          continue;
        }
        lastHeaderWidth = nextWidth;
      }
      syncNavbarLayout(header, inner, navList);
    }
  });

  resizeObserver.observe(header);
  resizeObserver.observe(navList);
  syncNavbarLayout(header, inner, navList);
}

function buildNavLink(label, href, currentPath) {
  const li = document.createElement('li');
  const link = createEl('a', 'nav-link', label);
  link.href = href;
  link.setAttribute('data-link', '');
  if (currentPath === href) {
    link.setAttribute('aria-current', 'page');
  }
  li.append(link);
  return li;
}

export function renderNavbar(currentPath, navigate) {
  const header = document.getElementById('app-header');
  if (!header) {
    return;
  }

  const loggedIn = isAuthenticated();
  const role = getRole();
  const user = getUser();

  const inner = createEl('div', 'container header-inner');

  const brandLink = createEl('a', 'site-logo');
  brandLink.href = '/';
  brandLink.setAttribute('data-link', '');
  const brandMark = createEl('span', 'brand-mark', 'FP');
  brandMark.setAttribute('aria-hidden', 'true');
  const brandText = createEl('span', 'brand-name', 'FlipPlay');
  brandLink.append(brandMark, brandText);

  const nav = createEl('nav', 'site-nav');
  nav.setAttribute('aria-label', 'Navigasi Utama');

  const menuBtn = createEl('button', 'menu-button btn btn-secondary btn-sm', 'Menu');
  menuBtn.type = 'button';
  menuBtn.setAttribute('popovertarget', 'site-menu');
  menuBtn.setAttribute('popovertargetaction', 'toggle');
  menuBtn.setAttribute('aria-controls', 'site-menu');

  const navList = createEl('ul', 'site-menu');
  navList.id = 'site-menu';
  navList.setAttribute('popover', 'auto');

  navList.append(buildNavLink('Katalog', '/', currentPath));

  if (loggedIn) {
    navList.append(buildNavLink('Koleksi Saya', '/collection', currentPath));

    if (role === 'creator') {
      navList.append(buildNavLink('Creator Studio', '/creator-studio', currentPath));
    }

    const userLi = createEl('li', 'nav-user-item');
    const userChip = createEl('span', 'user-chip');
    const nameSpan = createEl('span', 'user-chip-name', user?.name || 'Pengguna');
    const roleBadge = createEl('span', `role-badge role-${role || 'user'}`, role || 'user');
    userChip.append(nameSpan, roleBadge);

    const logoutBtn = createEl('button', 'btn btn-danger btn-sm', 'Logout');
    logoutBtn.type = 'button';
    logoutBtn.id = 'logout-btn';
    logoutBtn.addEventListener('click', async () => {
      logoutBtn.disabled = true;
      logoutBtn.textContent = 'Keluar...';
      try {
        await apiFetch('/auth/logout', {
          method: 'POST',
          skipAuthRedirect: true,
        });
      } catch {
      } finally {
        clearAuth();
        setFlash('Anda berhasil logout. Token JWT telah dihapus.', 'success');
        if (isPopoverOpen(navList) && typeof navList.hidePopover === 'function') {
          try {
            navList.hidePopover();
          } catch {
          }
        }
        navigate('/login', { replace: true });
      }
    });

    userLi.append(userChip, logoutBtn);
    navList.append(userLi);
  } else {
    navList.append(buildNavLink('Login', '/login', currentPath));
    navList.append(buildNavLink('Register', '/register', currentPath));
  }

  navList.addEventListener('click', (event) => {
    if (event.target.closest('a[data-link]') && isPopoverOpen(navList)) {
      if (typeof navList.hidePopover === 'function') {
        try {
          navList.hidePopover();
        } catch {
        }
      }
    }
  });

  nav.append(menuBtn, navList);
  inner.append(brandLink, nav);
  header.replaceChildren(inner);

  attachNavbarObserver(header, inner, navList);
}
