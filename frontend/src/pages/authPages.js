import { ApiError, apiFetch, formatApiError } from '../api.js';
import { saveAuth } from '../auth.js';
import {
  announce,
  applyValidationErrors,
  clearFormErrors,
  consumeFlash,
  createEl,
  hideAlert,
  setButtonLoading,
  setFieldError,
  setFlash,
  showAlert,
} from '../ui.js';

let prefilledEmail = '';

function createPasswordField({ id, name, labelText, autocomplete, errorId }) {
  const field = createEl('div', 'field');
  const label = createEl('label', '', labelText);
  label.htmlFor = id;
  const reqStar = createEl('span', '', ' *');
  reqStar.setAttribute('aria-hidden', 'true');
  label.append(reqStar);

  const wrap = createEl('div', 'password-wrap');
  const input = document.createElement('input');
  input.type = 'password';
  input.id = id;
  input.name = name;
  input.autocomplete = autocomplete;
  input.setAttribute('aria-invalid', 'false');
  input.dataset.error = errorId;
  input.required = true;

  const toggleBtn = createEl('button', 'btn btn-secondary btn-sm password-toggle', 'Lihat');
  toggleBtn.type = 'button';
  toggleBtn.setAttribute('aria-pressed', 'false');
  toggleBtn.setAttribute('aria-label', 'Tampilkan password');
  toggleBtn.addEventListener('click', () => {
    const isPassword = input.type === 'password';
    input.type = isPassword ? 'text' : 'password';
    toggleBtn.setAttribute('aria-pressed', String(isPassword));
    toggleBtn.textContent = isPassword ? 'Sembunyi' : 'Lihat';
  });

  wrap.append(input, toggleBtn);
  const errorP = createEl('p', 'field-error');
  errorP.id = errorId;
  errorP.hidden = true;

  field.append(label, wrap, errorP);
  return { field, input };
}

export function renderLoginPage(container, navigate) {
  const wrapper = createEl('section', 'auth-layout');
  const card = createEl('div', 'card auth-card');

  const header = createEl('div', 'stack-sm');
  header.append(createEl('p', 'eyebrow', 'Autentikasi JWT'));
  header.append(createEl('h1', 'page-title', 'Masuk ke FlipPlay'));
  header.append(createEl('p', 'muted-text', 'Login menggunakan akun user atau creator untuk mengelola koleksi dan mengakses Creator Studio.'));

  const flashBanner = createEl('p', 'alert');
  flashBanner.hidden = true;
  const flash = consumeFlash();
  if (flash) {
    showAlert(flashBanner, flash.message, flash.type);
  }

  const form = createEl('form', 'stack');
  form.id = 'login-form';
  form.noValidate = true;
  form.setAttribute('aria-labelledby', 'login-heading');

  const emailField = createEl('div', 'field');
  const emailLabel = createEl('label', '', 'Email ');
  emailLabel.htmlFor = 'login-email';
  const emailStar = createEl('span', '', '*');
  emailStar.setAttribute('aria-hidden', 'true');
  emailLabel.append(emailStar);

  const emailInput = document.createElement('input');
  emailInput.type = 'email';
  emailInput.id = 'login-email';
  emailInput.name = 'email';
  emailInput.autocomplete = 'username';
  emailInput.setAttribute('autocorrect', 'off');
  emailInput.setAttribute('autocapitalize', 'none');
  emailInput.setAttribute('spellcheck', 'false');
  emailInput.setAttribute('aria-invalid', 'false');
  emailInput.dataset.error = 'login-email-error';
  emailInput.required = true;
  if (prefilledEmail) {
    emailInput.value = prefilledEmail;
    prefilledEmail = '';
  }

  const emailError = createEl('p', 'field-error');
  emailError.id = 'login-email-error';
  emailError.hidden = true;
  emailField.append(emailLabel, emailInput, emailError);

  const { field: passField, input: passInput } = createPasswordField({
    id: 'login-password',
    name: 'password',
    labelText: 'Password',
    autocomplete: 'current-password',
    errorId: 'login-password-error',
  });

  const formAlert = createEl('p', 'alert');
  formAlert.hidden = true;

  const submitBtn = createEl('button', 'btn btn-primary', 'Login');
  submitBtn.type = 'submit';
  submitBtn.id = 'login-submit-btn';

  form.append(emailField, passField, formAlert, submitBtn);

  const switchRow = createEl('p', 'muted-text auth-switch');
  switchRow.append('Belum punya akun? ');
  const regLink = createEl('a', 'inline-link', 'Daftar di sini');
  regLink.href = '/register';
  regLink.setAttribute('data-link', '');
  switchRow.append(regLink);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormErrors(form);
    hideAlert(formAlert);

    setButtonLoading(submitBtn, true, 'Memproses login...', 'Login');

    try {
      const result = await apiFetch('/auth/login', {
        method: 'POST',
        skipAuthRedirect: true,
        omitAuth: true,
        body: {
          email: emailInput.value.trim(),
          password: passInput.value,
        },
      });

      if (!result?.token || !result?.user) {
        throw new Error('Respons login tidak memuat token JWT atau profil pengguna.');
      }

      saveAuth({ token: result.token, user: result.user });
      announce(`Login berhasil sebagai ${result.user.name} (${result.user.role}).`);
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && err.errors) {
        const matched = applyValidationErrors(form, err.errors);
        if (!matched) {
          showAlert(formAlert, err.message, 'error');
        }
      } else if (err instanceof ApiError && err.status === 401) {
        showAlert(formAlert, 'Email atau password salah (401). Silakan periksa kembali.', 'error');
      } else {
        showAlert(formAlert, formatApiError(err), 'error');
      }
    } finally {
      setButtonLoading(submitBtn, false, 'Memproses login...', 'Login');
    }
  });

  form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLElement && event.target.hasAttribute('data-error')) {
      setFieldError(event.target, '');
    }
  });

  card.append(header, flashBanner, form, switchRow);
  wrapper.append(card);
  container.append(wrapper);
}

export function renderRegisterPage(container, navigate) {
  const wrapper = createEl('section', 'auth-layout');
  const card = createEl('div', 'card auth-card');

  const header = createEl('div', 'stack-sm');
  header.append(createEl('p', 'eyebrow', 'Registrasi Pengguna Baru'));
  header.append(createEl('h1', 'page-title', 'Buat Akun FlipPlay'));
  header.append(createEl('p', 'muted-text', 'Akun baru yang didaftarkan melalui halaman ini otomatis memiliki role user.'));

  const form = createEl('form', 'stack');
  form.id = 'register-form';
  form.noValidate = true;

  const nameField = createEl('div', 'field');
  const nameLabel = createEl('label', '', 'Nama Lengkap ');
  nameLabel.htmlFor = 'reg-name';
  const nameStar = createEl('span', '', '*');
  nameStar.setAttribute('aria-hidden', 'true');
  nameLabel.append(nameStar);

  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.id = 'reg-name';
  nameInput.name = 'name';
  nameInput.autocomplete = 'name';
  nameInput.setAttribute('aria-invalid', 'false');
  nameInput.dataset.error = 'reg-name-error';
  nameInput.required = true;

  const nameError = createEl('p', 'field-error');
  nameError.id = 'reg-name-error';
  nameError.hidden = true;
  nameField.append(nameLabel, nameInput, nameError);

  const emailField = createEl('div', 'field');
  const emailLabel = createEl('label', '', 'Email ');
  emailLabel.htmlFor = 'reg-email';
  const emailStar = createEl('span', '', '*');
  emailStar.setAttribute('aria-hidden', 'true');
  emailLabel.append(emailStar);

  const emailInput = document.createElement('input');
  emailInput.type = 'email';
  emailInput.id = 'reg-email';
  emailInput.name = 'email';
  emailInput.autocomplete = 'username';
  emailInput.setAttribute('autocorrect', 'off');
  emailInput.setAttribute('autocapitalize', 'none');
  emailInput.setAttribute('spellcheck', 'false');
  emailInput.setAttribute('aria-invalid', 'false');
  emailInput.dataset.error = 'reg-email-error';
  emailInput.required = true;

  const emailError = createEl('p', 'field-error');
  emailError.id = 'reg-email-error';
  emailError.hidden = true;
  emailField.append(emailLabel, emailInput, emailError);

  const { field: passField, input: passInput } = createPasswordField({
    id: 'reg-password',
    name: 'password',
    labelText: 'Password (min. 6 karakter)',
    autocomplete: 'new-password',
    errorId: 'reg-password-error',
  });

  const tierField = createEl('div', 'field');
  const tierLabel = createEl('label', '', 'Paket Keanggotaan');
  tierLabel.htmlFor = 'reg-tier';
  const tierSelect = document.createElement('select');
  tierSelect.id = 'reg-tier';
  tierSelect.name = 'membership_tier';
  tierSelect.dataset.error = 'reg-tier-error';
  tierSelect.setAttribute('aria-invalid', 'false');
  ['VIP Member', 'Premium Member', 'Free Member'].forEach((tier) => {
    const opt = document.createElement('option');
    opt.value = tier;
    opt.textContent = tier;
    tierSelect.append(opt);
  });
  const tierError = createEl('p', 'field-error');
  tierError.id = 'reg-tier-error';
  tierError.hidden = true;
  tierField.append(tierLabel, tierSelect, tierError);

  const formAlert = createEl('p', 'alert');
  formAlert.hidden = true;

  const submitBtn = createEl('button', 'btn btn-primary', 'Daftar Akun');
  submitBtn.type = 'submit';
  submitBtn.id = 'register-submit-btn';

  form.append(nameField, emailField, passField, tierField, formAlert, submitBtn);

  const switchRow = createEl('p', 'muted-text auth-switch');
  switchRow.append('Sudah punya akun? ');
  const loginLink = createEl('a', 'inline-link', 'Login di sini');
  loginLink.href = '/login';
  loginLink.setAttribute('data-link', '');
  switchRow.append(loginLink);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFormErrors(form);
    hideAlert(formAlert);

    setButtonLoading(submitBtn, true, 'Mendaftarkan akun...', 'Daftar Akun');

    try {
      const result = await apiFetch('/auth/register', {
        method: 'POST',
        skipAuthRedirect: true,
        omitAuth: true,
        body: {
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          password: passInput.value,
          membership_tier: tierSelect.value,
        },
      });

      prefilledEmail = result?.user?.email || emailInput.value.trim();
      const assignedRole = result?.user?.role || 'user';
      announce('Registrasi akun berhasil.');
      setFlash(`Registrasi berhasil dengan role "${assignedRole}". Silakan login dengan akun baru Anda.`, 'success');
      navigate('/login', { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && err.errors) {
        const matched = applyValidationErrors(form, err.errors);
        if (!matched) {
          showAlert(formAlert, err.message, 'error');
        }
      } else {
        showAlert(formAlert, formatApiError(err), 'error');
      }
    } finally {
      setButtonLoading(submitBtn, false, 'Mendaftarkan akun...', 'Daftar Akun');
    }
  });

  form.addEventListener('input', (event) => {
    if (event.target instanceof HTMLElement && event.target.hasAttribute('data-error')) {
      setFieldError(event.target, '');
    }
  });

  card.append(header, form, switchRow);
  wrapper.append(card);
  container.append(wrapper);
}
