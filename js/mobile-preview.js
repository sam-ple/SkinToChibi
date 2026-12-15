import { createPreviewPinch } from './preview-pinch.js';
// Reuse the existing output controls: no duplicated IDs or event handlers.
// Keep native page scrolling; only the live preview sticks to the viewport.
export const MOBILE_PREVIEW_QUERY = '(max-width: 780px) and (min-height: 480px)';
export function mountMobilePreview(t, {onPinchStart=()=>{}}={}) {
  const media = window.matchMedia(MOBILE_PREVIEW_QUERY);
  const live = document.querySelector('.preview-live');
  const slot = document.getElementById('mobileOutput');
  const toggle = document.getElementById('expandPreview');
  const buttons = document.querySelector('.preview-card .export-buttons');
  const status = document.getElementById('status');
  const share = document.querySelector('.preview-card .share-actions');
  const stage = document.getElementById('livePreviewStage');
  if (!live || !slot || !toggle || !buttons || !status || !share || !stage) return;
  const buttonsHome = document.createComment('export buttons home');
  const statusHome = document.createComment('status home');
  const shareHome = document.createComment('share buttons home');
  buttons.before(buttonsHome);
  status.before(statusHome);
  share.before(shareHome);
  function expanded(on) {
    live.classList.toggle('preview-expanded', on);
    toggle.setAttribute('aria-expanded', String(on));
    toggle.dataset.i = on ? 'collapsePreview' : 'expandPreview';
    toggle.textContent = t(toggle.dataset.i);
  }
  const pinch = createPreviewPinch({onStart:onPinchStart,onExpand:expanded});
  // Capture phase keeps multi-touch events out of the single-finger editor.
  for(const [type,handle] of Object.entries({
    pointerdown:e=>pinch.down(e.pointerId,e.clientX,e.clientY),
    pointermove:e=>pinch.move(e.pointerId,e.clientX,e.clientY),
    pointerup:e=>pinch.end(e.pointerId),pointercancel:e=>pinch.end(e.pointerId),
    lostpointercapture:e=>pinch.end(e.pointerId)
  })) stage.addEventListener(type,e=>{
    if(!media.matches||e.pointerType!=='touch')return;
    if(handle(e)){if(e.cancelable)e.preventDefault();e.stopPropagation();}
  },{capture:true,passive:false});
  function sync() {
    pinch.reset();
    onPinchStart();
    expanded(false);
    if (media.matches) slot.append(buttons, share, status);
    else { buttonsHome.after(buttons); shareHome.after(share); statusHome.after(status); }
  }
  toggle.addEventListener('click', () => expanded(!live.classList.contains('preview-expanded')));
  if (media.addEventListener) media.addEventListener('change', sync);
  else media.addListener(sync);
  sync();
}
