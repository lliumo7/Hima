/* HIMA continuity layer: restores language, active portal/page, selections and in-progress form values after a refresh.
   Data records are persisted separately by the store (localStorage key hima:db:v2). Browser-local only — no cross-device sync. */
(function(){
'use strict';
const H=window.HIMA,KEY='hima:continuity:v2';
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(_){return null}};
const forms=()=>{const v={};document.querySelectorAll('#pages input,#pages select,#pages textarea').forEach(el=>{if(!el.id||el.type==='file'||el.type==='password'||el.closest('.hx-modal'))return;v[el.id]=(el.type==='checkbox'||el.type==='radio')?{c:el.checked}:{v:el.value}});return v};
function write(){
  try{const s=H.state;const sel={};['requestId','insReq','riskEvent','clusterKey','radarRequest','ix','intType','rf','capitalDraft','irFilter','icFilter','iiType','iiStatus','ipFilter'].forEach(k=>{if(H.sel[k]!==undefined)sel[k]=H.sel[k]});
    localStorage.setItem(KEY,JSON.stringify({v:2,lang:s.lang,portal:s.portal,page:s.page,sel,forms:forms(),at:Date.now()}))}catch(_){}
}
H.on(t=>{if(t==='page'||t==='portal'||t==='lang')write()});
document.addEventListener('input',()=>{clearTimeout(window.__hs);window.__hs=setTimeout(write,300)},true);
document.addEventListener('change',write,true);
window.addEventListener('pagehide',write);
function restore(){
  H.boot();
  const s=read(),m=(location.hash||'').match(/^#(organizer|insurer)\/(\w+)/);
  if(s&&s.v===2){
    if(s.lang==='en'&&H.state.lang!=='en'){H.state.lang='en';H.applyChrome()}
    Object.assign(H.sel,s.sel||{});
    const portal=m?m[1]:s.portal,page=m?m[2]:s.page;
    if(portal){H.enterPortal(portal);if(page&&H.pages[page]&&H.pages[page].portal===portal&&page!==H.homeOf(portal)){H.mount(page);const el=document.getElementById(page);if(s.forms&&s.page===page){Object.entries(s.forms).forEach(([id,x])=>{const f=el.querySelector('#'+CSS.escape(id));if(!f)return;if('c'in x)f.checked=x.c;else f.value=x.v})}H.showPage(page)}}
  }else if(m){H.enterPortal(m[1]);if(H.pages[m[2]])H.showPage(m[2])}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',restore,{once:true});else restore();
})();
