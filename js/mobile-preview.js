// Reuse the existing output controls: no duplicated IDs or event handlers.
// Keep native page scrolling; only the live preview sticks to the viewport.
export const MOBILE_PREVIEW_QUERY = '(max-width: 780px) and (min-height: 480px)';
export function mountMobilePreview(t,{initial=false,onChange=()=>{}}={}) {
  const media = window.matchMedia(MOBILE_PREVIEW_QUERY);
  const live = document.querySelector('.preview-live');
  const slot = document.getElementById('mobileOutput');
  const toggle = document.getElementById('expandPreview');
  const buttons = document.querySelector('.preview-card .export-buttons');
  const status = document.getElementById('status');
  const share = document.querySelector('.preview-card .share-actions');
  if (!live || !slot || !toggle || !buttons || !status || !share) return;
  const buttonsHome = document.createComment('export buttons home');
  const statusHome = document.createComment('status home');
  const shareHome = document.createComment('share buttons home');
  buttons.before(buttonsHome);
  status.before(statusHome);
  share.before(shareHome);
  // Frame size changes only on explicit button clicks; pinch belongs to the editor.
  let preference=initial;
  function expanded(on) {
    live.classList.toggle('preview-expanded', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.dataset.i = on ? 'collapsePreview' : 'expandPreview';
    toggle.textContent = t(toggle.dataset.i);
  }
  function sync() {
    expanded(media.matches&&preference);
    if (media.matches) slot.append(buttons, share, status);
    else { buttonsHome.after(buttons); shareHome.after(share); statusHome.after(status); }
  }
  toggle.addEventListener('click', () => { if(media.matches){preference=!live.classList.contains('preview-expanded');expanded(preference);onChange(preference);} });
  if (media.addEventListener) media.addEventListener('change', sync);
  else media.addListener(sync);
  sync();
  return {setExpanded(on){preference=Boolean(on);expanded(media.matches&&preference);}};
}
