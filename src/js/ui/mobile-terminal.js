export function initMobileTerminal({ onClose }) {
  const panel = document.getElementById('skills-right');
  const dialog = document.getElementById('terminal-dialog');
  const desktopParent = panel.parentNode;
  const desktopNext = panel.nextSibling;
  const launch = document.getElementById('terminal-open');
  const close = document.getElementById('terminal-close');
  const input = document.getElementById('cmd-input');
  const screen = document.getElementById('game-screen');
  const mobile = window.matchMedia('(max-width: 768px), (max-height: 520px) and (pointer: coarse)');
  let returnFocus = null;
  let viewportFrame = 0;
  const held = new Map();

  function open({ trigger } = {}) {
    if (!mobile.matches || dialog.open) return;
    returnFocus = trigger || document.activeElement;
    dialog.append(panel);
    panel.classList.add('mobile-open');
    fitViewport();
    dialog.showModal();
    launch.setAttribute('aria-expanded', 'true');
    close.focus({ preventScroll: true });
    scheduleViewportFit();
  }

  function sendKey(type, key) {
    document.dispatchEvent(new KeyboardEvent(type, {
      key, code: key === ' ' ? 'Space' : key, bubbles: true, cancelable: true
    }));
  }
  function releaseKeys() {
    held.forEach(key => sendKey('keyup', key));
    held.clear();
    panel.querySelectorAll('.is-pressed').forEach(button => button.classList.remove('is-pressed'));
  }
  function dismiss({ restoreFocus = true } = {}) {
    if (!dialog.open) return;
    releaseKeys();
    input.blur();
    dialog.close();
    panel.classList.remove('mobile-open');
    desktopParent.insertBefore(panel, desktopNext);
    launch.setAttribute('aria-expanded', 'false');
    onClose?.();
    if (restoreFocus && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }

  launch.addEventListener('click', () => open({ trigger: launch }));
  close.addEventListener('click', () => dismiss());
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (!screen.dataset.terminalApp) dismiss();
  });
  // Capture each pointer so held controls also work when a thumb slides away.
  panel.addEventListener('pointerdown', event => {
    const button = event.target.closest('[data-game-key]');
    if (!button) return;
    event.preventDefault();
    input.blur();
    button.setPointerCapture(event.pointerId);
    held.set(event.pointerId, button.dataset.gameKey);
    button.classList.add('is-pressed');
    sendKey('keydown', button.dataset.gameKey);
  });
  function release(event) {
    const key = held.get(event.pointerId);
    if (!key) return;
    sendKey('keyup', key);
    held.delete(event.pointerId);
    event.target.closest('[data-game-key]')?.classList.remove('is-pressed');
  }
  panel.addEventListener('pointerup', release);
  panel.addEventListener('pointercancel', release);
  panel.addEventListener('lostpointercapture', release);
  window.addEventListener('blur', releaseKeys);

  mobile.addEventListener('change', () => dismiss({ restoreFocus: false }));

  function fitViewport() {
    const viewport = window.visualViewport;
    dialog.style.setProperty('--terminal-width', `${viewport?.width || innerWidth}px`);
    dialog.style.setProperty('--terminal-height', `${viewport?.height || innerHeight}px`);
    dialog.style.setProperty('--terminal-top', `${Math.max(0, viewport?.offsetTop || 0)}px`);
    dialog.style.setProperty('--terminal-left', `${Math.max(0, viewport?.offsetLeft || 0)}px`);
  }

  function scheduleViewportFit() {
    if (!dialog.open || viewportFrame) return;
    viewportFrame = requestAnimationFrame(() => {
      viewportFrame = 0;
      if (dialog.open) fitViewport();
    });
  }

  window.addEventListener('resize', scheduleViewportFit);
  window.visualViewport?.addEventListener('resize', scheduleViewportFit);
  window.visualViewport?.addEventListener('scroll', scheduleViewportFit);
  dialog.addEventListener('focusin', scheduleViewportFit);
  dialog.addEventListener('focusout', scheduleViewportFit);
  return { open, dismiss };
}
