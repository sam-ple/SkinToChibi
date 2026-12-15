// Reuse the existing output controls: no duplicated IDs or event handlers.
// Keep native page scrolling; only the live preview sticks to the viewport.
export const MOBILE_PREVIEW_QUERY = '(max-width: 780px) and (min-height: 480px)';
export function mountMobilePreview(t) {
  const media = window.matchMedia(MOBILE_PREVIEW_QUERY);
  const live = document.querySelector('.preview-live');
  const slot = document.getElementById('mobileOutput');
  const toggle = document.getElementById('expandPreview');
  const buttons = document.querySelector('.preview-card .export-buttons');
  const status = document.getElementById('status');
  if (!live || !slot || !toggle || !buttons || !status) return;
  const buttonsHome = document.createComment('export buttons home');
  const statusHome = document.createComment('status home');
  buttons.before(buttonsHome);
  status.before(statusHome);
  function expanded(on) {
    live.classList.toggle('preview-expanded', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.dataset.i = on ? 'collapsePreview' : 'expandPreview';
    toggle.textContent = t(toggle.dataset.i);
  }
  function sync() {
    expanded(false);
    if (media.matches) slot.append(buttons, status);
    else { buttonsHome.after(buttons); statusHome.after(status); }
  }
  toggle.addEventListener('click', () => expanded(!live.classList.contains('preview-expanded')));
  if (media.addEventListener) media.addEventListener('change', sync);
  else media.addListener(sync);
  sync();
}
