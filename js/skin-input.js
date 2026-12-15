// Optional third-party lookup. No request is made until the lookup form is submitted.
export const MAX_SKIN_BYTES=5*1024*1024;
export function usernameURL(value){
  const name=value.trim();
  if(!/^[A-Za-z0-9_]{3,16}$/.test(name))throw new Error('Invalid Java username');
  return 'https://mc-heads.net/skin/'+encodeURIComponent(name);
}
export async function validatePNG(blob){
  if(blob.size>MAX_SKIN_BYTES)throw new Error('PNG too large');
  const header=await blob.slice(0,33).arrayBuffer(), sig=new Uint8Array(header);
  if(sig.length!==33||![137,80,78,71,13,10,26,10].every((v,i)=>v===sig[i]))throw new Error('Invalid PNG');
  const view=new DataView(header);
  if(view.getUint32(8)!==13||String.fromCharCode(...sig.slice(12,16))!=='IHDR')throw new Error('Invalid PNG header');
  const w=view.getUint32(16),h=view.getUint32(20);
  if(![64,128].includes(w)||(h!==w&&h!==w/2))throw new Error('Unsupported skin dimensions');
  return blob;
}
export async function fetchSkin(name,signal,request=fetch){
  const res=await request(usernameURL(name),{signal,mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!res.ok)throw new Error('Lookup failed');
  if(Number(res.headers.get('content-length'))>MAX_SKIN_BYTES)throw new Error('PNG too large');
  return validatePNG(await res.blob());
}
// A single request sequence for local files, sample and remote lookups. New input wins.
export function mountSkinInputs({normalize,apply,setBusy,status,t}){
  const $=id=>document.getElementById(id),input=$('minecraftName'),button=$('lookupSkin'),notice=$('lookupStatus');
  let seq=0,controller=null,lookupMessage='';
  function report(key){lookupMessage=key;notice.textContent=key?t(key):'';notice.hidden=!key;}
  function translate(){input.placeholder=t('lookupPlaceholder');report(lookupMessage);}
  async function run(kind,value){
    const id=++seq;controller?.abort();const current=controller=new AbortController();let url,timer;
    const remote=kind==='remote';setBusy(true);button.disabled=remote;report(remote?'lookupBusy':'');
    try{
      let src=value;
      if(kind!=='sample'){
        if(remote)timer=setTimeout(()=>current.abort(),15000);
        const blob=remote?await fetchSkin(value,current.signal):await validatePNG(value);
        if(id!==seq||current.signal.aborted)throw new Error('Cancelled');
        url=URL.createObjectURL(blob);src=url;
      }
      const normalized=await normalize(src);
      if(id!==seq)return;
      if(current.signal.aborted)throw new Error('Timed out');
      await apply(normalized);
      if(id!==seq)return;
      if(remote)report('lookupReady');
      status('ready');
    }catch{
      if(id===seq){if(remote)report('lookupFail');else status('invalid');}
    }finally{
      clearTimeout(timer);if(url)URL.revokeObjectURL(url);
      if(id===seq){button.disabled=false;setBusy(false);}
    }
  }
  function sample(){return run('sample','./assets/demo-skin.png');}
  function file(f){if(f)return run('file',f);}
  $('lookupForm').addEventListener('submit',e=>{e.preventDefault();if(button.disabled)return;try{usernameURL(input.value);}catch{report('lookupInvalid');return;}run('remote',input.value);});
  $('skinFile').addEventListener('change',e=>{file(e.target.files[0]);e.target.value='';});
  const drop=$('drop');for(const ev of ['dragenter','dragover'])drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('over');});
  drop.addEventListener('dragleave',()=>drop.classList.remove('over'));
  drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');file(e.dataTransfer.files[0]);});
  $('demo').addEventListener('click',sample);
  return {sample,translate};
}
