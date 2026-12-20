const buttonStatuses = new WeakMap();

export function setFormStatus(source, message, state = 'idle', { compact = false, resetAfter = 0 } = {}) {
  const normalizedSource = String(source || 'SYSTEM').toUpperCase();
  const normalizedMessage = String(message || 'READY').toUpperCase();
  const forms = normalizedSource === 'SECURITY'
    ? ['contact-form', 'review-form']
    : [normalizedSource === 'REVIEW' ? 'review-form' : 'contact-form'];

  forms.forEach(formId => {
    const button = document.querySelector(`#${formId} [type="submit"]`);
    if (!button) return;

    const status = buttonStatuses.get(button) || { idleLabel: button.textContent };
    clearTimeout(status.timer);
    buttonStatuses.set(button, status);

    button.textContent = compact ? normalizedMessage : `[ ${normalizedSource} / ${normalizedMessage} ]`;
    button.dataset.state = state;
    button.setAttribute('aria-live', 'polite');

    if (resetAfter > 0) {
      status.timer = setTimeout(() => {
        button.textContent = status.idleLabel;
        delete button.dataset.state;
      }, resetAfter);
    }
  });
}
