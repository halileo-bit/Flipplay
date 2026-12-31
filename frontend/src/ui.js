const announcer = document.getElementById('status-announcer');
const confirmDialog = document.getElementById('confirm-dialog');
const confirmTitle = document.getElementById('confirm-title');
const confirmMessage = document.getElementById('confirm-message');
const confirmAcceptBtn = document.getElementById('confirm-accept-btn');

let flashMessage = null;

export function setFlash(message, type = 'info') {
  flashMessage = message ? { message, type } : null;
}

export function consumeFlash() {
  const current = flashMessage;
  flashMessage = null;
  return current;
}

export function announce(message) {
  if (!announcer) {
    return;
  }
  announcer.textContent = '';
  requestAnimationFrame(() => {
    announcer.textContent = message;
  });
}

export function showAlert(element, message, type = 'error') {
  if (!element) {
    return;
  }
  element.textContent = message;
  element.className = `alert alert-${type}`;
  element.hidden = false;
}

export function hideAlert(element) {
  if (!element) {
    return;
  }
  element.hidden = true;
  element.textContent = '';
}

export function setFieldError(input, message) {
  if (!input) {
    return;
  }

  const errorId = input.dataset?.error;
  const errorEl = errorId ? document.getElementById(errorId) : null;

  if (message) {
    input.setAttribute('aria-invalid', 'true');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.hidden = false;
      input.setAttribute('aria-describedby', errorId);
    }
  } else {
    input.setAttribute('aria-invalid', 'false');
    input.removeAttribute('aria-describedby');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
  }
}

export function clearFormErrors(form) {
  if (!form) {
    return;
  }
  form.querySelectorAll('[data-error]').forEach((control) => {
    setFieldError(control, '');
  });
}

export function applyValidationErrors(form, errors) {
  if (!form || !errors) {
    return false;
  }

  let firstInvalid = null;
  let matchedAny = false;

  for (const [field, messages] of Object.entries(errors)) {
    const control = form.querySelector(`[name="${field}"]`);
    const text = Array.isArray(messages) ? messages[0] : String(messages);
    if (control) {
      matchedAny = true;
      setFieldError(control, text);
      if (!firstInvalid) {
        firstInvalid = control;
      }
    }
  }

  if (firstInvalid) {
    firstInvalid.focus();
  }

  return matchedAny;
}

export function setButtonLoading(button, isLoading, loadingText, defaultText) {
  if (!button) {
    return;
  }
  button.disabled = isLoading;
  button.textContent = isLoading ? loadingText : defaultText;
}

export function openConfirmDialog({ title, message, confirmLabel = 'Ya, Hapus' }) {
  return new Promise((resolve) => {
    confirmTitle.textContent = title;
    confirmMessage.textContent = message;
    confirmAcceptBtn.textContent = confirmLabel;
    confirmDialog.returnValue = '';

    const handleClose = () => {
      const decision = confirmDialog.returnValue;
      confirmDialog.returnValue = '';
      confirmDialog.removeEventListener('close', handleClose);
      resolve(decision === 'confirm');
    };

    confirmDialog.addEventListener('close', handleClose);
    confirmDialog.showModal();
  });
}

export function createEl(tag, className, textContent) {
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }
  if (textContent !== undefined) {
    el.textContent = textContent;
  }
  return el;
}

export function createMediaPlaceholder(media) {
  const wrap = createEl('div', 'media-cover-placeholder');
  const typeTag = createEl('span', 'placeholder-tag', media.type === 'Digital Reading' ? 'READING' : 'STREAM');
  const titleInitial = createEl('span', 'placeholder-title', media.title || 'FlipPlay');
  wrap.append(typeTag, titleInitial);
  return wrap;
}

export function installDialogLightDismissFallback() {
  if ('closedBy' in HTMLDialogElement.prototype) {
    return;
  }

  const isOutsideDialog = (event, targetDialog) => {
    const rect = targetDialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  document.querySelectorAll('dialog[closedby="any"]').forEach((dialogEl) => {
    let pressedOutside = false;
    dialogEl.addEventListener('pointerdown', (event) => {
      pressedOutside = isOutsideDialog(event, dialogEl);
    });
    dialogEl.addEventListener('pointerup', (event) => {
      if (pressedOutside && isOutsideDialog(event, dialogEl)) {
        dialogEl.close();
      }
      pressedOutside = false;
    });
  });
}
