export function restoreTerminalFocus(input) {
  const dialog = input.closest('#terminal-dialog[open]');
  const target = dialog ? dialog.querySelector('#terminal-close') : input;
  target.focus({ preventScroll: true });
}
