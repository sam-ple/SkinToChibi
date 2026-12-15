// Reuse the existing output controls: no duplicated IDs or event handlers.
// Keep native page scrolling; only the live preview sticks to the viewport.
export const MOBILE_PREVIEW_QUERY = '(max-width: 780px) and (min-height: 480px)';
export function mountMobilePreview() {
  const media = window.matchMedia(MOBILE_PREVIEW_QUERY);
  const live = document.querySelector('.preview-live');
  const slot = document.getElementById('mobileOutput');
  const buttons = document.querySelector('.preview-card .export-buttons');
  const status = document.getElementById('status');
  const share = document.querySelector('.preview-card .share-actions');
  if (!live || !slot || !buttons || !status || !share) return;
  const buttonsHome = document.createComment('export buttons home');
  const statusHome = document.createComment('status home');
  const shareHome = document.createComment('share buttons home');
  buttons.before(buttonsHome);
  status.before(statusHome);
  share.before(shareHome);
  function sync() {
    if (media.matches) slot.append(buttons, share, status);
    else { buttonsHome.after(buttons); shareHome.after(share); statusHome.after(status); }
  }
  if (media.addEventListener) media.addEventListener('change', sync);
  else media.addListener(sync);
  sync();
}
