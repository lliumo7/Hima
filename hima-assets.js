/* HIMA asset guard — if any logo/photo file fails to load (blocked, unreadable, wrong base path), swap in an embedded copy of the SAME approved image
   so a broken-image icon never appears. Fallback data is loaded on demand from hima-fallback.js. */
(function(){
'use strict';
var q=[],script=null;
function key(src){var m=/assets\/(?:brand|events)\/([\w-]+)\.(?:png|jpg)/.exec(src||'');return m?m[1]:null}
function load(cb){
  if(window.HIMA_FALLBACK)return cb();
  q.push(cb);if(script)return;
  script=document.createElement('script');script.src='hima-fallback.js?v=31';
  script.onload=script.onerror=function(){var l=q.splice(0);l.forEach(function(f){f()})};
  document.head.appendChild(script);
}
function apply(img){
  var k=key(img.getAttribute('src')),d=window.HIMA_FALLBACK&&window.HIMA_FALLBACK[k];
  if(d){img.style.display='';img.setAttribute('data-fb','1');img.src=d}else{img.classList.add('img-missing')}
}
function bad(img){return img.tagName==='IMG'&&!img.getAttribute('data-fb')&&key(img.getAttribute('src'))}
window.addEventListener('error',function(e){var t=e.target;if(t&&bad(t))load(function(){apply(t)})},true);
function sweep(){[].forEach.call(document.images,function(i){if(bad(i)&&i.complete&&i.naturalWidth===0)load(function(){apply(i)})})}
document.addEventListener('DOMContentLoaded',sweep);window.addEventListener('load',function(){sweep();setTimeout(sweep,800)});
window.HIMA_checkImages=sweep;
/* favicon */
var pr=new Image();pr.onerror=function(){load(function(){var l=document.querySelector('link[rel="icon"]');if(l&&window.HIMA_FALLBACK)l.href=window.HIMA_FALLBACK['hima-icon']})};pr.src='assets/brand/hima-icon.png';
})();
