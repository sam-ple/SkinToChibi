import { OUTLINE_LIMITS } from './outline.js';
import { SHADOW_DEFAULTS, SHADOW_PRESETS, activeShadowPreset } from './shadow.js';
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function btn(text,fn){let b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;}
function range(host,label,min,max,val,step,change){const row=document.createElement('label');row.className='range';const text=document.createElement('span');text.textContent=label;const r=document.createElement('input'),n=document.createElement('input');r.type='range';n.type='number';for(const el of [r,n]){el.min=min;el.max=max;el.step=step;el.value=val;el.setAttribute('aria-label',label)}r.addEventListener('input',()=>{n.value=r.value;change(+r.value)});n.addEventListener('change',()=>{let v=n.value===''?+r.value:clamp(+n.value,min,max);if(!Number.isFinite(v))v=+r.value;n.value=r.value=v;change(+r.value)});row.append(text,r,n);host.append(row);}
export function mountEffectsControls(cfg,t,update){
function renderOutline(){
  const host=$('outlineControls');host.replaceChildren();
  for(const [kind,label] of [['outer','outerLine'],['inner','innerLine']]){
    const section=document.createElement('div');section.className='outline-section';
    const title=document.createElement('div');title.className='control-title';title.textContent=t(label);section.append(title);
    const colors=document.createElement('div');colors.className='outline-colors';colors.setAttribute('role','group');colors.setAttribute('aria-label',t(label));
    const key=kind+'Color';
    for(const [name,color] of [['white','#ffffff'],['black','#000000'],['gray','#808080']]){
      const b=btn('',()=>{cfg[key]=color;for(const el of colors.children){el.setAttribute('aria-pressed',String(el.dataset.color===color));el.classList.toggle('active',el.dataset.color===color);}update()});
      b.dataset.color=color;b.setAttribute('aria-pressed',String(cfg[key]===color));b.classList.toggle('active',cfg[key]===color);
      const dot=document.createElement('span');dot.className='outline-dot';dot.style.backgroundColor=color;dot.setAttribute('aria-hidden','true');b.append(dot,document.createTextNode(t(name)));colors.append(b);
    }
    section.append(colors);range(section,t('lineWidth'),0,OUTLINE_LIMITS[kind],cfg[kind+'Width'],1,v=>{cfg[kind+'Width']=v;update()});host.append(section);
  }
}
function renderShadows(){
  const host=$('shadowControls');host.replaceChildren();
  for(const [key,sliders] of [['dropShadow',[['dropOpacity',0,100],['dropDistance',0,20],['dropBlur',0,20]]],['groundShadow',[['groundOpacity',0,100]]]]){
    const section=document.createElement('div');section.className='shadow-section';
    const label=document.createElement('label');label.className='line';
    const text=document.createElement('span');text.textContent=t(key);
    const check=document.createElement('input');check.type='checkbox';check.id=key;check.checked=cfg[key];
    check.addEventListener('change',()=>{cfg[key]=check.checked;renderShadows();update()});
    label.append(text,check);if(key==='groundShadow')section.append(label);
    let syncPreset=()=>{};
    if(key==='dropShadow'){
      const header=document.createElement('div');header.className='shadow-preset-heading';
      const title=document.createElement('span');title.className='control-title';title.textContent=t('dropShadow');
      const custom=document.createElement('small');custom.textContent=t('shadowCustom');custom.setAttribute('aria-live','polite');
      header.append(title,custom);section.append(header);
      const row=document.createElement('div');row.className='shadow-presets';row.setAttribute('role','group');row.setAttribute('aria-label',t('shadowPreset'));
      for(const [id,name] of [['none','shadowNone'],['soft','shadowSoft']]){
        const b=btn(t(name),()=>{Object.assign(cfg,SHADOW_PRESETS[id]);renderShadows();update()});
        b.dataset.shadowPreset=id;row.append(b);
      }
      section.append(row);
      syncPreset=()=>{const active=activeShadowPreset(cfg);custom.hidden=active!=='custom';for(const b of row.children){const on=b.dataset.shadowPreset===active;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}};
      syncPreset();
      if(cfg.dropShadow){
        const direction=document.createElement('div');direction.className='shadow-direction';
        const name=document.createElement('span');name.className='control-title';name.textContent=t('shadowDirection');direction.append(name);
        const group=document.createElement('div');group.className='choice-buttons direction-buttons';group.id='dropDirectionChoices';group.setAttribute('role','group');group.setAttribute('aria-label',t('shadowDirection'));
        const sync=()=>{for(const b of group.children){const on=b.dataset.direction===cfg.dropDirection;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));}};
        for(const id of ['upLeft','upRight','downLeft','downRight']){const b=btn(t(id),()=>{cfg.dropDirection=id;sync();update()});b.dataset.direction=id;group.append(b);}
        sync();direction.append(group);section.append(direction);
      }
    }
    if(cfg[key])for(const [name,min,max] of sliders)range(section,t(name),min,max,cfg[name],1,v=>{cfg[name]=v;syncPreset();update()});
    host.append(section);
  }
}
  $('resetShadow').addEventListener('click',()=>{Object.assign(cfg,SHADOW_DEFAULTS);renderShadows();update()});
  $('resetOutline').addEventListener('click',()=>{Object.assign(cfg,{outerWidth:0,innerWidth:0,outerColor:'#ffffff',innerColor:'#808080'});renderOutline();update()});
  return {renderOutline,renderShadows};
}
