// Legal pages remain readable in both languages even without JavaScript.
const select=document.getElementById('language');
let lang=(navigator.language||'en').startsWith('ja')?'ja':'en';
try{const saved=localStorage.getItem('stc-language');if(saved==='ja'||saved==='en')lang=saved;}catch{}
function render(){document.documentElement.lang=lang;select.value=lang;for(const el of document.querySelectorAll('[data-legal-lang]'))el.hidden=el.dataset.legalLang!==lang;}
select.addEventListener('change',()=>{lang=select.value;try{localStorage.setItem('stc-language',lang);}catch{}render();});
render();
