/* HIMA core — store, i18n, formatting, UI kit, router, drawer, gateway.
   Two portals only: event organizer and insurance company. Front-end demo; data lives in this browser's localStorage. */
(function(){
'use strict';
const D=window.HIMA_DATA;
const $=id=>document.getElementById(id);
const HIMA=window.HIMA={D,pages:{},sel:{},listeners:[],state:{lang:'ar',portal:null,page:null,stack:[]}};
const state=HIMA.state;
window.state=state;
window.$=$;

/* ---------- i18n + formatting ---------- */
const T=(ar,en)=>state.lang==='en'?(en===undefined?ar:en):ar;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nf=()=>new Intl.NumberFormat(state.lang==='en'?'en-US':'ar-SA-u-nu-latn',{maximumFractionDigits:1});
const fmtN=n=>nf().format(Number(n)||0);
const fmtSAR=n=>state.lang==='en'?'SAR '+fmtN(n):fmtN(n)+' ر.س';
const fmtM=n=>{const v=(Number(n)||0)/1e6;const t=nf().format(Math.round(v*10)/10);return state.lang==='en'?`SAR ${t}M`:`${t} مليون ر.س`};
const fmtPct=n=>fmtN(Math.round((Number(n)||0)*10)/10)+'%';
const rng=(a,b)=>a===b?a:'\u202A'+a+' → '+b+'\u202C';
const today=()=>new Date().toISOString().slice(0,10);
const pad=(n,l=4)=>String(n).padStart(l,'0');
const LBL={
 type:id=>(D.TYPES[id]||[id,id])[state.lang==='en'?1:0],
 hazard:id=>(D.HAZARDS[id]||[id,id])[state.lang==='en'?1:0],
 cause:id=>(D.CAUSES[id]||[id,id])[state.lang==='en'?1:0],
 region:r=>state.lang==='en'?(D.REGION_EN[r]||r):r,
 city:c=>state.lang==='en'?(D.CITY_EN[c]||c):c,
 cover:id=>{for(const g of D.COVER){const i=g.items.find(x=>x[0]===id);if(i)return i[state.lang==='en'?2:1]}return id},
 coverCat:id=>{const g=D.COVER.find(x=>x.cat===id);return g?g[state.lang==='en'?'en':'ar']:id}
};
const STATUS={
 pending:['قيد مراجعة شركة التأمين','Under insurer review','amber'],
 offers_sent:['تم إرسال العروض','Offers sent','blue'],
 offer_accepted:['تم قبول عرض — بانتظار الوثيقة','Offer accepted — awaiting policy','blue'],
 policy_issued:['وثيقة صادرة','Policy issued','green'],
 rejected:['مرفوض من شركة التأمين','Declined by insurer','red'],
 offers_declined:['رفض المنظم العروض','Offers declined by organizer','red'],
 draft:['مسودة','Draft','amber'],sent:['مرسل','Sent','blue'],accepted:['مقبول','Accepted','green'],declined:['مرفوض','Declined','red'],
 active:['سارية','Active','green'],expired:['منتهية','Expired','amber'],
 under_review:['قيد المراجعة','Under review','amber'],approved:['مقبولة','Approved','green'],claim_rejected:['مرفوضة','Rejected','red'],
 open:['مفتوح','Open','amber'],closed:['مغلق','Closed','green'],
 covered:['مغطى','Covered','green'],partial:['تغطية جزئية','Partially covered','amber'],not_covered:['غير مغطى','Not covered','red'],assessing:['قيد التقييم','Being assessed','amber'],
 upcoming:['قادمة','Upcoming','blue'],ongoing:['جارية','Ongoing','green'],ended:['منتهية','Ended','amber'],none:['لم يُطلب تأمين','No insurance requested','gray'],archived:['مؤرشفة','Archived','gray']
};
const stLabel=c=>(STATUS[c]||[c,c])[state.lang==='en'?1:0];
const pill=(code,extra)=>`<span class="pill ${(STATUS[code]||[])[2]||''}">${esc(extra||stLabel(code))}</span>`;
const evName=e=>e?(state.lang==='en'&&e.nameEn?e.nameEn:e.name):'—';
const evVenue=e=>e?(state.lang==='en'&&e.venueEn?e.venueEn:e.venue):'';

/* ---------- store ---------- */
const KEY='hima:db:v2';
function seedDB(){
  const S=JSON.parse(JSON.stringify(D.SEED));
  const db={v:2,events:S.events,policies:S.policies,incidents:[],claims:[],requests:[],offers:[],alerts:[],referrals:[],rescues:[],studies:[]};
  S.closed.forEach((c,i)=>{
    db.incidents.push(Object.assign({},c,{status:'closed',owner:'market',description:''}));
    db.claims.push({id:'CLM-H'+pad(i+1,3),eventId:c.eventId,policyId:c.policyId,incidentId:c.id,owner:'market',amount:c.loss,approved:c.paid,status:c.claimStatus==='paid'?'approved':'claim_rejected',coverageType:D.CAUSE_COVER[c.cause],description:'',decisionNote:c.claimStatus==='paid'?'':'استثناء أو خطر غير مغطى',submittedAt:c.closedAt,decidedAt:c.closedAt,source:'seed'});
  });
  const me=D.MY_ORG;
  db.events.push(
   {id:'EV-M01',owner:'me',orgName:me,name:'مؤتمر ومعرض الأعمال (تجريبي)',nameEn:'Business Conference & Expo (demo)',type:'exhibition',region:'الرياض',city:'الرياض',venue:'مركز معارض افتراضي — الرياض',infra:'INF-RYD-M',supplier:'',start:'2027-03-08',end:'2027-03-11',license:'LIC-DEMO-5501',budget:10e6,exposure:3e6,mode:'indoor',attendance:null,limit:10e6,tags:['infrastructure'],crowd:2,safety:3,medical:true,emergency:true,security:true,description:'معرض دولي بعارضين ورعاة لمدة أربعة أيام (سيناريو تجريبي).',status:'active',createdAt:'2026-11-20'},
   {id:'EV-M02',owner:'me',orgName:me,name:'ملتقى رياضي مجتمعي (تجريبي)',nameEn:'Community Sports Meet (demo)',type:'sports',region:'المنطقة الشرقية',city:'الدمام',venue:'صالة رياضية افتراضية — الدمام',infra:'INF-DMM-S',supplier:'',start:'2026-11-20',end:'2026-11-21',license:'LIC-DEMO-5502',budget:6.5e6,exposure:2e6,mode:'indoor',attendance:8000,limit:6e6,tags:['crowd'],crowd:2,safety:3,medical:true,emergency:true,security:true,description:'ملتقى رياضي مجتمعي (انتهى — مثال لوثيقة ومطالبة).',status:'ended',createdAt:'2026-10-01'});
  db.requests.push(
   {id:'REQ-0001',eventId:'EV-M01',owner:'me',coverages:['cancellation','postponement','nonrecoverable','civil_liability','property_damage'],limit:10e6,notes:'مطلوب تغطية الإلغاء والتكاليف غير المستردة.',status:'offers_sent',submittedAt:'2026-11-22',history:[['2026-11-22','submitted'],['2026-11-25','offers_sent']]},
   {id:'REQ-0002',eventId:'EV-M02',owner:'me',coverages:['civil_liability','injuries','accidents','equipment'],limit:6e6,notes:'',status:'policy_issued',submittedAt:'2026-10-03',policyId:'HIMA-EVT-POL-0030',acceptedOfferId:'OFF-0004',history:[['2026-10-03','submitted'],['2026-10-06','offers_sent'],['2026-10-08','offer_accepted'],['2026-10-09','policy_issued']]});
  const ins='شركة التأمين النموذجية';
  db.offers.push(
   {id:'OFF-0001',requestId:'REQ-0001',insurer:ins,label:'الخيار أ — أساسي',limit:5e6,premium:120000,deductiblePct:10,exclusions:['الحرب والإرهاب','الإهمال المتعمد','الأوبئة'],coverages:['cancellation','nonrecoverable'],validUntil:'2026-12-31',status:'sent',sentAt:'2026-11-25'},
   {id:'OFF-0002',requestId:'REQ-0001',insurer:ins,label:'الخيار ب — متوازن',limit:8e6,premium:150000,deductiblePct:7.5,exclusions:['الحرب والإرهاب','الإهمال المتعمد'],coverages:['cancellation','postponement','nonrecoverable','civil_liability'],validUntil:'2026-12-31',status:'sent',sentAt:'2026-11-25'},
   {id:'OFF-0003',requestId:'REQ-0001',insurer:ins,label:'الخيار ج — شامل',limit:10e6,premium:185000,deductiblePct:5,exclusions:['الحرب والإرهاب'],coverages:['cancellation','postponement','nonrecoverable','civil_liability','property_damage'],validUntil:'2026-12-31',status:'sent',sentAt:'2026-11-25'},
   {id:'OFF-0004',requestId:'REQ-0002',insurer:ins,label:'الخيار ب — متوازن',limit:6e6,premium:66000,deductiblePct:7.5,exclusions:['الحرب والإرهاب','الإهمال المتعمد'],coverages:['civil_liability','injuries','accidents','equipment'],validUntil:'2026-10-31',status:'accepted',sentAt:'2026-10-06'});
  db.policies.push({id:'HIMA-EVT-POL-0030',eventId:'EV-M02',requestId:'REQ-0002',offerId:'OFF-0004',owner:'me',coverages:['civil_liability','injuries','accidents','equipment'],limit:6e6,premium:66000,deductiblePct:7.5,exclusions:['الحرب والإرهاب','الإهمال المتعمد'],start:'2026-11-20',end:'2026-11-21',issuedAt:'2026-10-09',uwYear:2026});
  db.incidents.push({id:'INC-0001',eventId:'EV-M02',policyId:'HIMA-EVT-POL-0030',eventType:'sports',cause:'power_outage',loss:180000,coverageStatus:'assessing',status:'open',owner:'me',date:'2026-11-20',description:'انقطاع الكهرباء عن لوحة النتائج وأنظمة الصوت لمدة 40 دقيقة.',complete:true,source:'user'});
  db.claims.push({id:'CLM-0001',eventId:'EV-M02',policyId:'HIMA-EVT-POL-0030',incidentId:'INC-0001',owner:'me',amount:150000,approved:null,status:'under_review',coverageType:'equipment',description:'تعويض تكلفة تشغيل مولدات بديلة وإعادة تجهيز أنظمة الصوت.',descriptionEn:'Compensation for the cost of running backup generators and re-setting the sound systems.',files:['فاتورة-المولدات.pdf'],decisionNote:'',submittedAt:'2026-11-23',decidedAt:null,source:'user'});
  return db;
}
HIMA.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(HIMA.db))}catch(e){console.warn('HIMA storage unavailable',e)}};
function loadDB(){
  try{const raw=localStorage.getItem(KEY);if(raw){const d=JSON.parse(raw);if(d&&d.v===2&&Array.isArray(d.events)){D.SEED.events.forEach(s=>{const e=d.events.find(x=>x.id===s.id);if(e&&s.techVendor&&!e.techVendor)e.techVendor=s.techVendor});return d}}}catch(_){}
  return seedDB();
}
HIMA.db=loadDB();
HIMA.resetData=()=>{HIMA.db=seedDB();HIMA.save();HIMA.sel={};};
HIMA.nextId=(coll,prefix,len=4,sep='-')=>{
  let max=0;(HIMA.db[coll]||[]).forEach(x=>{const m=String(x.id).match(/(\d+)$/);if(m&&String(x.id).startsWith(prefix))max=Math.max(max,+m[1])});
  return prefix+sep+pad(max+1,len);
};
HIMA.byId=(coll,id)=>(HIMA.db[coll]||[]).find(x=>x.id===id);
HIMA.eventStatus=e=>{const t=today();if(e.status==='archived')return'archived';return e.end<t?'ended':e.start<=t?'ongoing':'upcoming'};
HIMA.policyStatus=p=>p.end<today()?'expired':'active';

/* ---------- toast + modal ---------- */
HIMA.toast=(msg,kind)=>{
  let box=$('toastBox');if(!box){box=document.createElement('div');box.id='toastBox';box.setAttribute('role','status');box.setAttribute('aria-live','polite');document.body.appendChild(box)}
  const t=document.createElement('div');t.className='toast '+(kind||'');t.textContent=msg;box.appendChild(t);setTimeout(()=>t.remove(),4200);
};
HIMA.openModal=(title,html,opts={})=>{
  let m=$('himaModal');
  if(!m){m=document.createElement('div');m.id='himaModal';m.className='hx-modal';m.innerHTML='<div class="hx-modal-card" role="dialog" aria-modal="true" aria-labelledby="himaModalTitle"><div class="hx-modal-head"><h3 id="himaModalTitle"></h3><button type="button" class="drawer-close" id="himaModalClose" aria-label="Close">×</button></div><div class="hx-modal-body" id="himaModalBody"></div></div>';document.body.appendChild(m);
    m.addEventListener('click',e=>{if(e.target===m)HIMA.closeModal()});$('himaModalClose').onclick=()=>HIMA.closeModal();
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){HIMA.closeModal();closeDrawer()}})}
  $('himaModalTitle').textContent=title;$('himaModalBody').innerHTML=html;m.classList.toggle('wide',!!opts.wide);m.classList.add('open');document.body.classList.add('modal-open');
  $('himaModalClose').setAttribute('aria-label',T('إغلاق','Close'));
};
HIMA.closeModal=()=>{const m=$('himaModal');if(m){m.classList.remove('open');document.body.classList.remove('modal-open')}};

/* ---------- UI kit ---------- */
const ui=HIMA.ui={
  kpi:(label,value,sub,tone)=>`<div class="hx-kpi ${tone||''}"><small>${esc(label)}</small><strong>${value}</strong>${sub?`<em>${sub}</em>`:''}</div>`,
  bars:(rows,opts={})=>`<div class="hx-bars">${rows.map(r=>`<div class="hx-bar-row"><span class="hx-bar-label">${esc(r.label)}</span><span class="hx-bar-track"><i style="width:${Math.max(0,Math.min(100,r.pct))}%;${r.color?`background:${r.color}`:''}"></i></span><b>${r.text??fmtPct(r.pct)}</b></div>`).join('')}</div>`,
  stack:(segs)=>{const tot=segs.reduce((a,s)=>a+Math.max(0,s.value),0)||1;return `<div class="hx-stack" role="img" aria-label="${esc(segs.map(s=>s.label+' '+fmtPct(s.value/tot*100)).join(', '))}">${segs.map(s=>`<span class="hx-seg ${s.cls||''}" style="flex:${Math.max(0,s.value)} 1 0">${s.value/tot>=.07?`<b>${esc(s.short??fmtPct(s.value/tot*100))}</b>`:''}</span>`).join('')}</div><div class="hx-legend">${segs.map(s=>`<span><i class="hx-dot ${s.cls||''}"></i>${esc(s.label)}: <b>${s.text??fmtM(s.value)}</b></span>`).join('')}</div>`},
  donut:(pct,centerText,cls)=>{const p=Math.max(0,Math.min(100,pct));return `<div class="hx-donut ${cls||''}" style="--p:${p}%" role="img" aria-label="${esc(centerText)}"><span>${esc(centerText)}</span></div>`},
  table:(heads,rows,cls)=>`<div class="tablewrap"><table class="${cls||''}"><thead><tr>${heads.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`,
  empty:(msg)=>`<div class="empty">${esc(msg)}</div>`,
  cover:(ids)=>`<span class="hx-chips">${(ids||[]).map(i=>`<span class="hx-chip">${esc(LBL.cover(i))}</span>`).join('')}</span>`,
  back:(label,target)=>`<button type="button" class="btn ghost hx-back" onclick="goBack('${target||''}')">${state.lang==='en'?'←':'→'} ${esc(label||T('رجوع','Back'))}</button>`,
  note:(txt,kind)=>`<div class="notice ${kind||''}">${txt}</div>`,
  disclaimer:(txt)=>`<div class="hx-disclaimer"><span data-hima-icon="infoCircle" aria-hidden="true"></span><p>${txt}</p></div>`,
  head:(portal,title,sub,extra)=>`<div class="page-intro"><span class="pill">${esc(portal==='organizer'?T('بوابة منظم الفعالية','Event organizer portal'):T('بوابة شركة التأمين','Insurance company portal'))}</span><h2>${esc(title)}</h2>${sub?`<p class="muted">${sub}</p>`:''}${extra||''}</div>`,
  coverPicker:(name,selected=[],only)=>D.COVER.map(g=>{const items=g.items.filter(i=>!only||only.includes(i[0]));if(!items.length)return'';return `<fieldset class="hx-cover-group"><legend>${esc(LBL.coverCat(g.cat))}</legend>${items.map(i=>`<label class="hx-check"><input type="checkbox" name="${name}" value="${i[0]}" ${selected.includes(i[0])?'checked':''}><span>${esc(LBL.cover(i[0]))}</span></label>`).join('')}</fieldset>`}).join(''),
  readChecks:(root,name)=>[...(root||document).querySelectorAll(`input[name="${name}"]:checked`)].map(x=>x.value),
  regionOptions:(sel)=>Object.keys(D.REGIONS).map(r=>`<option value="${esc(r)}" ${r===sel?'selected':''}>${esc(LBL.region(r))}</option>`).join(''),
  cityOptions:(region,sel)=>(D.REGIONS[region]||[]).map(c=>`<option value="${esc(c)}" ${c===sel?'selected':''}>${esc(LBL.city(c))}</option>`).join(''),
  typeOptions:(sel,all)=>(all?`<option value="all">${esc(T('كل الأنواع','All types'))}</option>`:'')+Object.keys(D.TYPES).map(t=>`<option value="${t}" ${t===sel?'selected':''}>${esc(LBL.type(t))}</option>`).join('')
};
window.escapeHtml=esc;

/* ---------- pages + router ---------- */
HIMA.registerPage=(id,def)=>{HIMA.pages[id]=Object.assign({id},def)};
function snapshotForms(root){const v={};root.querySelectorAll('input,select,textarea').forEach(el=>{if(!el.id||el.type==='file'||el.type==='password')return;v[el.id]=(el.type==='checkbox'||el.type==='radio')?{c:el.checked}:{v:el.value}});return v}
function restoreForms(root,v){Object.entries(v).forEach(([id,x])=>{const el=root.querySelector('#'+CSS.escape(id));if(!el)return;if('c'in x)el.checked=x.c;else el.value=x.v})}
HIMA.mount=(id,force)=>{
  const def=HIMA.pages[id];if(!def)return null;
  let el=$(id);
  if(!el){el=document.createElement('section');el.className='page';el.id=id;$('pages').appendChild(el)}
  if(force||el.dataset.lang!==state.lang){
    const snap=(el.dataset.lang&&force!=='fresh')?snapshotForms(el):null;
    el.innerHTML=def.build();el.dataset.lang=state.lang;
    if(id!==HIMA.homeOf(def.portal))el.insertAdjacentHTML('afterbegin',HIMA.backBar(id));
    if(def.afterBuild)def.afterBuild(el);
    if(HIMA.afterMount)HIMA.afterMount(id,el,def);
    if(snap)restoreForms(el,snap);
    if(window.HIMAIcons)HIMAIcons.hydrate(el);
  }
  return el;
};
HIMA.refresh=(id)=>{id=id||state.page;const def=HIMA.pages[id];if(!def||!def.refresh)return;def.refresh($(id));if(window.HIMAIcons)HIMAIcons.hydrate($(id))};
HIMA.homeOf=p=>p==='organizer'?'organizer':'insurer';
/* consistent back bar at the top of every inner page: previous page in this portal, else the portal home */
HIMA.backBar=(id)=>`<div class="hx-backbar"><button type="button" class="hx-backbtn" onclick="goBack()" aria-label="${esc(T('رجوع إلى الصفحة السابقة','Back to the previous page'))}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/></svg><span>${esc(T('رجوع','Back'))}</span></button>${id&&HIMA.pages[id]&&HIMA.pages[id].portal==='insurer'?crumb(id):''}</div>`;
const crumb=id=>{const m=MENU.insurer.find(x=>x[0]===id);return m?`<nav class="hx-crumb" aria-label="${esc(T('موضعك الحالي','You are here'))}"><button type="button" onclick="showPage('insurer')">${esc(T('بوابة شركة التأمين','Insurance portal'))}</button><span aria-hidden="true">›</span><b>${esc(T(m[2],m[3]))}</b></nav>`:''};
function showPage(id,opts={}){
  const def=HIMA.pages[id];if(!def)return false;
  if(state.portal&&def.portal!==state.portal)return false;
  if(!state.portal)return false;
  HIMA.mount(id);
  document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id===id));
  if(state.page&&state.page!==id&&opts.push!==false&&opts.back!==true)state.stack.push(state.page);
  state.page=id;
  def.refresh&&def.refresh($(id),opts);
  if(window.HIMAIcons)HIMAIcons.hydrate($(id));
  markDrawer();
  try{const h='#'+state.portal+'/'+id;if(opts.push!==false&&location.hash!==h)history.pushState({portal:state.portal,page:id},'',h);else if(opts.push===false)history.replaceState({portal:state.portal,page:id},'',h)}catch(_){}
  if(opts.scroll!==false)window.scrollTo({top:0,behavior:'auto'});
  HIMA.emit('page',id);
  return true;
}
function goBack(fallback){
  closeDrawer();
  let prev=state.stack.pop();
  if(!prev||!HIMA.pages[prev]||HIMA.pages[prev].portal!==state.portal)prev=fallback||HIMA.homeOf(state.portal);
  if(prev===state.page)prev=HIMA.homeOf(state.portal);
  showPage(prev,{back:true});
}
HIMA.on=(fn)=>HIMA.listeners.push(fn);
HIMA.emit=(type,v)=>HIMA.listeners.forEach(fn=>{try{fn(type,v)}catch(e){console.warn(e)}});
/* open a page with some selection payload */
HIMA.go=(id,sel)=>{if(sel)Object.assign(HIMA.sel,sel);closeModal();return showPage(id)};
window.hgo=HIMA.go;

/* ---------- drawer menus ---------- */
const MENU={
 organizer:[['organizer','dashboard','لوحة المنظم','Organizer dashboard'],['organizerEvents','calendar','جميع الفعاليات','All events'],['organizerCreate','plusCircle','إضافة فعالية','Add event'],['organizerInsuranceRequest','shieldPlus','طلب تأمين فعالية','Request event insurance'],['organizerRequests','fileSearch','متابعة الطلبات والعروض','Requests & offers'],['organizerRisk','shieldCheck','ملف المخاطر الموحد','Unified risk file'],['organizerInsights','radar','مؤشراتي وتوصياتي','My indicators & recommendations'],['organizerPolicies','fileCheck','الوثائق والتغطيات','Policies & coverage'],['organizerClaims','claim','مطالبات الفعاليات','Event claims'],['organizerIncidents','alertTriangle','سجل الحوادث','Incident register'],['organizerAccount','user','حساب المنظم','Organizer account']],
 insurer:[['insurer','control','غرفة حِمى كنترول','HIMA CONTROL room'],['insurerRequests','fileSearch','طلبات تأمين الفعاليات','Event insurance requests'],['insurerRadar','radar','رادار تراكم المخاطر','HIMA RADAR — risk accumulation'],['insurerCapital','capital','حِمى كابيتال','HIMA CAPITAL'],['insurerIndex','gauge','مؤشر الفجوة التأمينية','HIMA INDEX — insurance gap'],['insurerIntelligence','brain','قاعدة الذكاء التأميني','HIMA INTELLIGENCE'],['insurerPolicies','fileCheck','الوثائق والتغطيات','Policies & coverage'],['insurerClaims','claim','مطالبات الفعاليات','Event claims'],['insurerIncidents','alertTriangle','سجل الحوادث','Incident register'],['insurerReports','chart','التقارير والحساب','Reports & account']]
};
HIMA.MENU=MENU;
HIMA.claimNote=c=>{const n=(c&&c.decisionNote)||'';return n==='استثناء أو خطر غير مغطى'?T(n,'Exclusion or peril not covered'):n};
/* one-line "what is this section for" texts (insurer portal) — used by the drawer, the Control start guide and breadcrumbs */
HIMA.DESC={
 insurer:['نظرة شاملة على المحفظة والتنبيهات والمهام','Portfolio overview, alerts and tasks'],
 insurerRequests:['راجع طلبات المنظّمين، حلّل التعرض، أعدّ العروض وأصدر الوثائق','Review organizer requests, analyse exposure, build offers and issue policies'],
 insurerRadar:['اكتشف تجمّع الفعاليات جغرافيًا وزمنيًا وعبر الاعتماد المشترك (DNA)','Spot event clustering by place, time and shared dependencies (DNA)'],
 insurerCapital:['جرّب الاحتفاظ وإعادة التأمين وقارن بدائل معالجة الخطر (Decision)','Test retention and reinsurance and compare risk-treatment options (Decision)'],
 insurerIndex:['قِس الفجوة التأمينية واستكشف فرص المنتجات (Product Lab)','Measure the insurance gap and explore product opportunities (Product Lab)'],
 insurerIntelligence:['مؤشرات بقواعد حسابية: كفاية التسعير والمخاطر الناشئة وفجوات المنتجات','Rule-based indicators: pricing adequacy, emerging risks, product gaps'],
 insurerPolicies:['الوثائق السارية وتغطياتها واستثناءاتها','In-force policies, covers and exclusions'],
 insurerClaims:['راجع مطالبات المنظّمين وسجّل قرارك','Review organizer claims and record your decision'],
 insurerIncidents:['سجل الحوادث وحالة كل منها','Incident register and the status of each'],
 insurerReports:['تقارير وإحصائيات وبيانات الحساب','Reports, statistics and account details']
};
function buildDrawer(){
  ['organizer','insurer'].forEach(p=>{
    const g=document.querySelector(`[data-portal-menu="${p}"]`);if(!g)return;
    g.innerHTML=`<div class="drawer-group-title">${esc(p==='organizer'?T('خدمات منظم الفعالية','Organizer services'):T('خدمات شركة التأمين','Insurer services'))}</div>`+
     MENU[p].map((m,i)=>`<button type="button" class="drawer-link" data-menu-page="${m[0]}" onclick="goFromDrawer('${m[0]}')"><span class="drawer-icon" aria-hidden="true" data-hima-icon="${m[1]}"></span><span class="link-label">${p==='insurer'?`<small class="menu-num">${i+1}</small>`:''}${esc(T(m[2],m[3]))}${p==='insurer'&&HIMA.DESC[m[0]]?`<small class="link-desc">${esc(T(HIMA.DESC[m[0]][0],HIMA.DESC[m[0]][1]))}</small>`:''}</span><span class="link-arrow" aria-hidden="true" data-hima-directional="true" data-hima-icon="chevronLeft"></span></button>`).join('');
  });
  if(window.HIMAIcons)HIMAIcons.hydrate($('himaDrawer'));
  markDrawer();
}
function markDrawer(){document.querySelectorAll('[data-menu-page]').forEach(b=>b.classList.toggle('active',b.dataset.menuPage===state.page))}
function openDrawer(){const o=$('drawerOverlay');if(!o)return;o.classList.add('open');o.setAttribute('aria-hidden','false');$('menuTrigger').setAttribute('aria-expanded','true');document.body.classList.add('drawer-open')}
function closeDrawer(){const o=$('drawerOverlay');if(!o)return;o.classList.remove('open');o.setAttribute('aria-hidden','true');$('menuTrigger')?.setAttribute('aria-expanded','false');document.body.classList.remove('drawer-open')}
function toggleDrawer(){$('drawerOverlay')?.classList.contains('open')?closeDrawer():openDrawer()}
function goFromDrawer(id){closeDrawer();state.stack=[];showPage(id)}

/* ---------- portals ---------- */
function applyChrome(){
  const ar=state.lang==='ar';
  document.documentElement.lang=state.lang;document.documentElement.dir=ar?'rtl':'ltr';
  document.querySelectorAll('[data-ar]').forEach(el=>{el.textContent=el.dataset[state.lang]??el.dataset.ar});
  document.querySelectorAll('[data-ar-label]').forEach(el=>el.setAttribute('aria-label',el.dataset[ar?'arLabel':'enLabel']));
  $('langBtn').textContent=ar?'English':'العربية';
  const names={organizer:T('بوابة منظم الفعالية','Event organizer portal'),insurer:T('بوابة شركة التأمين','Insurance company portal')};
  $('portalChip').textContent=names[state.portal]||'';
  $('drawerSubtitle').textContent=names[state.portal]||'';
  document.title='حِمى | HIMA';
  buildDrawer();
}
function enterPortal(role){
  if(!['organizer','insurer'].includes(role))return;
  state.portal=role;state.stack=[];state.page=null;
  document.body.classList.remove('portal-organizer','portal-insurer');
  document.body.classList.add('portal-active','portal-'+role);
  $('roleGateway').hidden=true;$('landingHero').hidden=true;$('exitPortalBtn').hidden=false;$('portalChip').hidden=false;$('menuTrigger').hidden=false;
  applyChrome();
  showPage(HIMA.homeOf(role));
  HIMA.emit('portal',role);
}
function exitPortal(){
  closeDrawer();closeModal();
  state.portal=null;state.page=null;state.stack=[];
  document.body.classList.remove('portal-active','portal-organizer','portal-insurer');
  $('roleGateway').hidden=false;$('landingHero').hidden=false;$('exitPortalBtn').hidden=true;$('portalChip').hidden=true;$('menuTrigger').hidden=true;
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  try{history.pushState({},'','#gateway')}catch(_){}
  window.scrollTo({top:0});
  HIMA.emit('portal',null);
}
function toggleLang(){
  state.lang=state.lang==='ar'?'en':'ar';
  applyChrome();
  if(state.portal&&state.page){HIMA.mount(state.page,true);HIMA.refresh(state.page)}
  HIMA.emit('lang',state.lang);
}
function resetDemo(){
  if(!confirm(T('هل تريد إعادة ضبط بيانات التجربة إلى الحالة الأولى؟ ستُحذف الفعاليات والطلبات التي أضفتها.','Reset the demo data to its initial state? Events and requests you added will be deleted.')))return;
  HIMA.resetData();
  document.querySelectorAll('.page').forEach(p=>p.remove());
  closeDrawer();closeModal();
  if(state.portal){const p=state.portal;state.stack=[];state.page=null;showPage(HIMA.homeOf(p))}
  HIMA.toast(T('تمت إعادة ضبط بيانات التجربة.','Demo data has been reset.'));
}
/* hash routing / browser back */
window.addEventListener('popstate',e=>{
  const m=(location.hash||'').match(/^#(organizer|insurer)\/(\w+)/);
  if(!m){if(state.portal)exitPortal();return}
  if(state.portal!==m[1])enterPortal(m[1]);
  if(HIMA.pages[m[2]])showPage(m[2],{push:false});
});
Object.assign(window,{showPage,goBack,enterPortal,exitPortal,toggleLang,resetDemo,openDrawer,closeDrawer,toggleDrawer,goFromDrawer,closeModal:HIMA.closeModal});
Object.assign(HIMA,{rng,T,esc,fmtN,fmtSAR,fmtM,fmtPct,today,pad,LBL,STATUS,stLabel,pill,evName,evVenue,applyChrome,enterPortal,showPage});
HIMA.boot=()=>{applyChrome();if(window.HIMAIcons)HIMAIcons.hydrate(document)};
})();
