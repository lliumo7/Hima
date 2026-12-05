/* HIMA workflows — ORGANIZER portal pages + shared helpers (unified risk file, event/claim/incident forms). */
(function(){
'use strict';
const H=window.HIMA,D=H.D,{T,esc,fmtN,fmtSAR,fmtM,fmtPct,pill,LBL,evName,evVenue,ui,calc}=Object.assign({},H,{ui:H.ui,calc:H.calc});
const $=id=>document.getElementById(id);
const db=()=>H.db;
const myEvents=()=>db().events.filter(e=>e.owner==='me'&&e.status!=='archived');
const OPEN_REQ=['pending','offers_sent','offer_accepted'];
const latestReq=eid=>db().requests.filter(r=>r.eventId===eid).slice(-1)[0];
const eventInsCode=e=>{const r=latestReq(e.id);if(r)return r.status;return db().policies.some(p=>p.eventId===e.id)?'policy_issued':'none'};
const photo=t=>`assets/events/${['sports','concert','gaming','festival','exhibition','entertainment'].includes(t)?t:'festival'}.jpg`;
const row=(k,v)=>`<div class="hx-row"><span>${esc(k)}</span><b>${v}</b></div>`;
const dateRange=e=>H.rng(e.start,e.end);
H.helpers={myEvents,eventInsCode,photo,row,dateRange,OPEN_REQ,latestReq};
const slug=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return h.toString(36).toUpperCase()};

/* ---------- unified risk file (shared by organizer and insurer) ---------- */
H.riskFileHTML=function(eventId,opts={}){
  const f=calc.riskFile(eventId);if(!f)return ui.empty(T('لا توجد فعالية مختارة.','No event selected.'));
  const e=f.event,r=f.risk;
  const req=f.requests.slice(-1)[0];
  const factors=r.factors.length?`<ul class="hx-factors">${r.factors.map(x=>`<li><span>${esc(x.label)}</span><b>+${x.pts}</b></li>`).join('')}</ul>`:'';
  const clusters=!opts.insurer?`<p class="muted">${T('تنبيهات تراكم المخاطر على مستوى المحفظة متاحة لشركة التأمين فقط ولا تُعرض في بوابة المنظّم.','Portfolio-level risk-accumulation alerts are available to the insurer only and are not shown in the organizer portal.')}</p>`:f.clusters.length?f.clusters.map(c=>{const sc=calc.scenario(c,{lossPct:D.SETTINGS.defaultLossPct,limit:calc.internalLimit(c.city)});return `<div class="hx-mini-card"><b>${esc(LBL.city(c.city))} · ${esc(H.rng(c.start,c.end))}</b><span>${T('فعاليات مترابطة','Linked events')}: ${c.count} · ${T('إجمالي الحدود','Total limits')}: ${fmtM(c.limit)}</span><span>${T('الخطر المشترك','Shared hazard')}: ${esc(LBL.hazard(c.mainHazard))}</span><span class="pill ${sc.level==='breach'?'red':sc.level==='near'?'amber':'green'}">${sc.level==='breach'?T('يتجاوز حد التعرض','Exceeds exposure limit'):sc.level==='near'?T('قريب من الحد','Near limit'):T('ضمن الحد','Within limit')}</span>${opts.insurer?`<button type="button" class="btn secondary" onclick="hgo('insurerRadar',{clusterKey:'${esc(c.key)}'})">${T('فتح في الرادار','Open in Radar')}</button>`:''}</div>`}).join(''):`<p class="muted">${T('لا يوجد تجمع مخاطر مشترك مع فعاليات أخرى حاليًا.','No shared-risk cluster with other events at the moment.')}</p>`;
  return `<div class="hx-riskfile">
   <div class="hx-rf-head"><div><span class="pill">${T('ملف المخاطر الموحد','Unified risk file')}</span><h3>${esc(evName(e))}</h3><small class="muted">${esc(e.id)} · ${esc(LBL.type(e.type))}</small></div><div class="hx-score ${calc.levelClass(r.level)}"><b>${r.score}</b><small>/100 · ${esc(calc.levelLabel(r.level))}</small></div></div>
   <div class="hx-cols">
    <section><h4>${T('بيانات الفعالية','Event data')}</h4>
     ${row(T('المدينة / المنطقة','City / region'),esc(LBL.city(e.city))+' / '+esc(LBL.region(e.region)))}
     ${row(T('الموقع','Venue'),esc(evVenue(e)))}
     ${row(T('تاريخ البداية والنهاية','Start – end date'),esc(dateRange(e)))}
     ${row(T('بيانات الترخيص','Licence'),esc(e.license||'—'))}
     ${row(T('الميزانية','Budget'),fmtSAR(e.budget))}
     ${row(T('قيمة التعرض المالي','Financial exposure'),fmtSAR(e.exposure))}
     ${row(T('الموقع','Venue type'),e.mode==='indoor'?T('داخلي','Indoor'):T('خارجي','Outdoor'))}
     ${row(T('عدد الحضور (اختياري)','Attendance (optional)'),e.attendance?fmtN(e.attendance):T('غير مُدخل','Not provided'))}
     ${row(T('حدود التغطية المطلوبة','Requested coverage limit'),fmtSAR(e.limit))}
     ${row(T('معرّف المورد الحرج','Critical supplier ID'),esc(e.supplier||'—'))}
    </section>
    <section><h4>${T('مؤشر المخاطر الاسترشادي','Indicative risk indicator')}</h4>
     ${factors}
     ${!r.attendanceProvided?`<p class="muted">${T('لم يُدخل عدد الحضور؛ حُسب المؤشر دون هذا العامل.','Attendance not provided; the score was computed without this factor.')}</p>`:''}
     <p class="muted small">${T('مؤشر توضيحي مبني على قواعد حسابية، لا يُستخدم وحده للتسعير أو قرار القبول.','Illustrative rule-based indicator; not to be used alone for pricing or acceptance decisions.')}</p>
    </section>
   </div>
   <h4>${T('التغطيات والطلبات','Covers & requests')}</h4>
   ${req?`<div class="hx-mini-card"><b>${esc(req.id)} ${pill(req.status)}</b><span>${T('الحد المطلوب','Requested limit')}: ${fmtSAR(req.limit)}</span>${ui.cover(req.coverages)}</div>`:`<p class="muted">${T('لم يُقدَّم طلب تأمين بعد.','No insurance request yet.')}</p>`}
   <h4>${T('الوثائق','Policies')}</h4>
   ${f.policies.length?f.policies.map(p=>`<div class="hx-mini-card"><b>${esc(p.id)} ${pill(H.policyStatus(p))}</b><span>${T('الحد','Limit')}: ${fmtSAR(p.limit)} · ${T('القسط','Premium')}: ${fmtSAR(p.premium)} · ${T('التحمل','Deductible')}: ${fmtPct(p.deductiblePct)}</span>${ui.cover(p.coverages)}</div>`).join(''):`<p class="muted">${T('لا توجد وثائق.','No policies.')}</p>`}
   <h4>${T('الحوادث والمطالبات','Incidents & claims')}</h4>
   ${f.incidents.length||f.claims.length?`<p>${T('حوادث','Incidents')}: <b>${f.incidents.length}</b> · ${T('مطالبات','Claims')}: <b>${f.claims.length}</b></p>`:`<p class="muted">${T('لا توجد حوادث أو مطالبات.','No incidents or claims.')}</p>`}
   <h4>${T('تراكم المخاطر','Risk accumulation')}</h4>${clusters}
  </div>`;
};
H.openRiskFile=(id,insurer)=>H.openModal(T('ملف المخاطر الموحد','Unified risk file'),H.riskFileHTML(id,{insurer}),{wide:true});
window.openRiskFile=H.openRiskFile;

/* ---------- ORGANIZER DASHBOARD ---------- */
H.registerPage('organizer',{portal:'organizer',
 build(){return `
 <div class="org-pro-dashboard">
  <section class="org-hero"><img src="assets/events/hero.jpg" alt="" class="org-hero-image">
   <div class="org-hero-copy"><span class="org-eyebrow">${T('حِمى — بوابة المنظم','HIMA — Organizer portal')}</span><h2>${T('مرحبًا بك في بوابة منظم الفعاليات','Welcome to the event organizer portal')}</h2><p>${T('سجّل فعالياتك، واطلب التأمين، وقارن العروض، وتابع الوثائق والمطالبات من مكان واحد.','Register events, request insurance, compare offers and track policies and claims in one place.')}</p><button class="org-hero-button" onclick="showPage('organizerCreate')" type="button">＋ ${T('إضافة فعالية جديدة','Add a new event')}</button></div></section>
  <section class="org-kpi-grid">
   <article class="org-kpi org-kpi-purple"><span class="org-kpi-icon" data-hima-icon="calendar"></span><div><small>${T('إجمالي الفعاليات','Total events')}</small><strong id="oK1">0</strong></div></article>
   <article class="org-kpi org-kpi-amber"><span class="org-kpi-icon" data-hima-icon="shieldCheck"></span><div><small>${T('طلبات قيد المتابعة','Open requests')}</small><strong id="oK2">0</strong></div></article>
   <article class="org-kpi org-kpi-blue"><span class="org-kpi-icon" data-hima-icon="layers"></span><div><small>${T('عروض بانتظار قرارك','Offers awaiting you')}</small><strong id="oK3">0</strong></div></article>
   <article class="org-kpi org-kpi-lavender"><span class="org-kpi-icon" data-hima-icon="fileCheck"></span><div><small>${T('وثائق صادرة','Policies issued')}</small><strong id="oK4">0</strong></div></article>
  </section>
  <section class="org-workflow-panel"><div class="org-section-title"><div><span class="org-section-kicker">${T('خطواتك القادمة','Your next steps')}</span><h3>${T('مسار تأمين الفعالية','Event insurance journey')}</h3><p>${T('من تسجيل الفعالية حتى المطالبة','From registering the event to claims')}</p></div><span class="org-section-symbol" data-hima-icon="layers"></span></div>
   <div class="org-workflow-track"><button onclick="showPage('organizerCreate')" type="button"><span class="org-step-icon" data-hima-icon="plusCircle"></span><b>${T('تسجيل الفعالية','Register event')}</b><small>${T('بياناتها وملف المخاطر','Data & risk file')}</small></button><i></i><button onclick="showPage('organizerInsuranceRequest')" type="button"><span class="org-step-icon" data-hima-icon="shieldPlus"></span><b>${T('طلب التأمين','Request insurance')}</b><small>${T('اختر التغطيات','Choose covers')}</small></button><i></i><button onclick="showPage('organizerRequests')" type="button"><span class="org-step-icon" data-hima-icon="layers"></span><b>${T('مقارنة العروض','Compare offers')}</b><small>${T('الأقساط والاستثناءات والتحمل','Premiums, exclusions, deductible')}</small></button><i></i><button onclick="showPage('organizerPolicies')" type="button"><span class="org-step-icon" data-hima-icon="fileCheck"></span><b>${T('الوثيقة والمطالبات','Policy & claims')}</b><small>${T('المتابعة والتجديد','Follow up & renew')}</small></button></div></section>
  <div class="org-dashboard-bottom"><section class="org-events-panel"><div class="org-panel-heading"><div><span class="org-section-kicker">${T('آخر التحديثات','Latest')}</span><h3>${T('أحدث الفعاليات','Latest events')}</h3></div><button onclick="showPage('organizerEvents')" type="button">${T('عرض الكل','View all')} ←</button></div><div id="oRecent" class="org-events-table-wrap"></div></section>
   <aside class="org-insights-column"><section class="org-insight-card"><div class="org-panel-heading"><div><span class="org-section-kicker">${T('ملخص سريع','Quick summary')}</span><h3>${T('تأمين الفعاليات','Events insurance')}</h3></div></div><div class="org-insight-content"><div class="org-donut" id="oDonut"><span id="oDonutTxt">0%</span></div><div class="org-insight-legend"><p><i class="dot-published"></i> ${T('مؤمّنة','Insured')} <b id="oLg1">0</b></p><p><i class="dot-pending"></i> ${T('قيد المتابعة','In progress')} <b id="oLg2">0</b></p><p><i class="dot-draft"></i> ${T('لم يُطلب تأمينها','Not requested')} <b id="oLg3">0</b></p></div></div></section>
    <section class="org-insight-card org-upcoming-card"><div class="org-panel-heading"><div><span class="org-section-kicker">${T('لا تفوّت موعدًا','Stay on schedule')}</span><h3>${T('الفعاليات القادمة','Upcoming events')}</h3></div></div><div id="oUpcoming" class="org-upcoming-list"></div></section></aside></div>
  ${ui.disclaimer(T('بيانات تجريبية: الطلبات والعروض والوثائق هنا للتوضيح فقط، وقرار القبول والتسعير وإصدار الوثيقة من اختصاص شركة التأمين.','Demo data: requests, offers and policies here are illustrative only; acceptance, pricing and policy issuance are decided by the insurer.'))}
 </div>`},
 refresh(){
  const ev=myEvents(),reqs=db().requests.filter(r=>r.owner==='me'),pol=db().policies.filter(p=>p.owner==='me');
  $('oK1').textContent=ev.length;$('oK2').textContent=reqs.filter(r=>OPEN_REQ.includes(r.status)).length;$('oK3').textContent=reqs.filter(r=>r.status==='offers_sent').length;$('oK4').textContent=pol.length;
  const codes=ev.map(eventInsCode),ins=codes.filter(c=>c==='policy_issued').length,prog=codes.filter(c=>OPEN_REQ.includes(c)).length,none=ev.length-ins-prog;
  const pct=ev.length?Math.round(ins/ev.length*100):0;$('oDonut').style.setProperty('--org-pct',pct+'%');$('oDonutTxt').textContent=pct+'%';$('oLg1').textContent=ins;$('oLg2').textContent=prog;$('oLg3').textContent=none;
  const recent=ev.slice().sort((a,b)=>b.start.localeCompare(a.start)).slice(0,5);
  $('oRecent').innerHTML=recent.length?`<table class="org-events-table"><thead><tr><th>${T('الفعالية','Event')}</th><th>${T('التاريخ','Date')}</th><th>${T('حالة التأمين','Insurance')}</th><th>${T('الحالة','Status')}</th></tr></thead><tbody>${recent.map(e=>`<tr class="org-event-row" tabindex="0" role="button" onclick="openRiskFile('${e.id}')" onkeydown="if(event.key==='Enter')openRiskFile('${e.id}')"><td><b>${esc(evName(e))}</b><small>${esc(LBL.city(e.city))}</small></td><td>${esc(e.start)}</td><td><span class="org-status status-neutral">${esc(H.stLabel(eventInsCode(e)))}</span></td><td><span class="org-status status-neutral">${esc(H.stLabel(H.eventStatus(e)))}</span></td></tr>`).join('')}</tbody></table>`:`<div class="org-table-empty">${T('لا توجد فعاليات بعد.','No events yet.')}</div>`;
  const up=ev.filter(e=>e.end>=H.today()).sort((a,b)=>a.start.localeCompare(b.start)).slice(0,3);
  $('oUpcoming').innerHTML=up.length?up.map(e=>`<div class="org-upcoming-item"><span class="org-upcoming-date">${esc(e.start)}</span><div><b>${esc(evName(e))}</b><small>${esc(LBL.city(e.city))}</small></div></div>`).join(''):`<div class="org-upcoming-empty">${T('لا توجد فعاليات قادمة.','No upcoming events.')}</div>`;
 }});

/* ---------- ALL EVENTS ---------- */
H.registerPage('organizerEvents',{portal:'organizer',
 build(){return ui.head('organizer',T('جميع الفعاليات','All events'),T('فعالياتك المسجلة وحالة التأمين لكل منها. يمكنك التعديل أو طلب التأمين أو فتح ملف المخاطر.','Your registered events and their insurance status. Edit, request insurance or open the risk file.'))+`<div class="hx-toolbar"><button class="btn" onclick="HIMA.sel.editEvent=null;showPage('organizerCreate')" type="button">＋ ${T('إضافة فعالية','Add event')}</button></div><div id="evGrid" class="hx-event-grid"></div>`},
 refresh(){
  const ev=myEvents().sort((a,b)=>b.start.localeCompare(a.start));
  $('evGrid').innerHTML=ev.length?ev.map(e=>{const c=eventInsCode(e),canReq=!OPEN_REQ.includes(c)&&H.eventStatus(e)!=='ended';return `<article class="hx-event-card"><div class="hx-event-photo"><img src="${photo(e.type)}" alt="" loading="lazy"><span class="hx-event-type">${esc(LBL.type(e.type))}</span></div><div class="hx-event-body"><h4>${esc(evName(e))}</h4><p class="muted">${esc(LBL.city(e.city))} · ${esc(dateRange(e))}</p><p class="muted">${T('الميزانية','Budget')}: ${fmtM(e.budget)} · ${T('التعرض','Exposure')}: ${fmtM(e.exposure)}</p><div class="hx-badges">${pill(c)} ${pill(H.eventStatus(e))}</div><div class="hx-actions"><button class="btn secondary" onclick="openRiskFile('${e.id}')" type="button">${T('ملف المخاطر','Risk file')}</button><button class="btn secondary" onclick="HIMA.sel.editEvent='${e.id}';showPage('organizerCreate')" type="button">${T('تعديل','Edit')}</button>${canReq?`<button class="btn" onclick="hgo('organizerInsuranceRequest',{requestEvent:'${e.id}'})" type="button">${T('طلب تأمين','Request insurance')}</button>`:''}<button class="btn ghost" onclick="deleteEvent('${e.id}')" type="button">${T('حذف','Delete')}</button></div></div></article>`}).join(''):ui.empty(T('لا توجد فعاليات. ابدأ بإضافة فعاليتك الأولى.','No events yet. Start by adding your first event.'));
 }});
window.deleteEvent=function(id){
  const e=H.byId('events',id);if(!e)return;
  const linked=db().requests.some(r=>r.eventId===id)||db().policies.some(p=>p.eventId===id);
  if(!confirm(linked?T('الفعالية مرتبطة بطلبات أو وثائق، وسيتم أرشفتها للحفاظ على السجل. متابعة؟','This event is linked to requests or policies and will be archived to keep the record. Continue?'):T('هل تريد حذف الفعالية؟','Delete this event?')))return;
  if(linked)e.status='archived';else db().events=db().events.filter(x=>x.id!==id);
  H.save();H.refresh('organizerEvents');H.toast(linked?T('تمت أرشفة الفعالية.','Event archived.'):T('تم حذف الفعالية.','Event deleted.'));
};

/* ---------- ADD / EDIT EVENT ---------- */
H.registerPage('organizerCreate',{portal:'organizer',
 build(){
  const e=H.byId('events',HIMA.sel.editEvent)||{};
  const region=e.region||'الرياض';
  return ui.head('organizer',e.id?T('تعديل الفعالية','Edit event'):T('إضافة فعالية جديدة','Add a new event'),T('أدخل بيانات الفعالية مرة واحدة؛ ستُستخدم تلقائيًا في ملف المخاطر وطلب التأمين.','Enter the event data once; it is reused automatically in the risk file and insurance request.'))+`
  <div class="card"><form id="evForm" novalidate><input type="hidden" id="evEditId" value="${esc(e.id||'')}">
   <div class="grid">
    <div class="field span6"><label for="evName">${T('اسم الفعالية','Event name')} *</label><input id="evName" maxlength="100" value="${esc(e.name||'')}" placeholder="${T('مثال: نهائي بطولة كرة القدم','e.g. Championship final')}"></div>
    <div class="field span6"><label for="evType">${T('نوع الفعالية','Event type')} *</label><select id="evType">${ui.typeOptions(e.type||'sports')}</select></div>
    <div class="field span6"><label for="evRegion">${T('المنطقة','Region')} *</label><select id="evRegion">${ui.regionOptions(region)}</select></div>
    <div class="field span6"><label for="evCity">${T('المدينة','City')} *</label><select id="evCity">${ui.cityOptions(region,e.city)}</select></div>
    <div class="field span6"><label for="evVenue">${T('الموقع / المكان','Venue')} *</label><input id="evVenue" value="${esc(e.venue||'')}" placeholder="${T('اسم الملعب أو المركز','Stadium or venue name')}"></div>
    <div class="field span6"><label for="evMode">${T('الموقع داخلي أو خارجي','Indoor or outdoor')} *</label><select id="evMode"><option value="indoor" ${e.mode==='indoor'?'selected':''}>${T('داخلي','Indoor')}</option><option value="outdoor" ${e.mode!=='indoor'?'selected':''}>${T('خارجي','Outdoor')}</option></select></div>
    <div class="field span6"><label for="evStart">${T('تاريخ بداية الفعالية','Start date')} *</label><input id="evStart" type="date" value="${esc(e.start||'')}"></div>
    <div class="field span6"><label for="evEnd">${T('تاريخ نهاية الفعالية','End date')} *</label><input id="evEnd" type="date" value="${esc(e.end||'')}"></div>
    <div class="field span6"><label for="evLicense">${T('بيانات الترخيص (رقم الترخيص)','Licence data (licence no.)')}</label><input id="evLicense" value="${esc(e.license||'')}" placeholder="LIC-0000"></div>
    <div class="field span6"><label for="evSupplier">${T('معرّف المورد الحرج (عند توفره)','Critical supplier ID (if available)')}</label><input id="evSupplier" value="${esc(e.supplier||'')}" placeholder="SUP-XXXX-00"><small class="muted">${T('يُستخدم في رصد تركز المخاطر بين الفعاليات التي تتشارك المورد نفسه.','Used to detect risk concentration between events sharing the same supplier.')}</small></div>
    <div class="field span4"><label for="evBudget">${T('الميزانية (ريال)','Budget (SAR)')} *</label><input id="evBudget" type="number" min="0" step="1000" value="${e.budget??''}"></div>
    <div class="field span4"><label for="evExposure">${T('قيمة التعرض المالي (ريال)','Financial exposure (SAR)')} *</label><input id="evExposure" type="number" min="0" step="1000" value="${e.exposure??''}"></div>
    <div class="field span4"><label for="evLimit">${T('حدود التغطية المطلوبة (ريال)','Requested coverage limit (SAR)')} *</label><input id="evLimit" type="number" min="0" step="1000" value="${e.limit??''}"></div>
    <div class="field span6"><label for="evAttendance">${T('عدد الحضور المتوقع (اختياري)','Expected attendance (optional)')}</label><input id="evAttendance" type="number" min="0" value="${e.attendance||''}"><small class="muted">${T('اختياري عند تقييم الخطر؛ يضيف دقة للمؤشر إن توفر.','Optional for risk assessment; adds precision to the indicator when available.')}</small></div>
    <div class="field span3"><label for="evCrowd">${T('مستوى الازدحام المتوقع','Expected crowding')}</label><select id="evCrowd"><option value="1" ${e.crowd==1?'selected':''}>${T('منخفض','Low')}</option><option value="2" ${(e.crowd==2||!e.crowd)?'selected':''}>${T('متوسط','Medium')}</option><option value="3" ${e.crowd==3?'selected':''}>${T('مرتفع','High')}</option></select></div>
    <div class="field span3"><label for="evSafety">${T('جاهزية السلامة','Safety readiness')}</label><select id="evSafety"><option value="3" ${e.safety==3?'selected':''}>${T('مكتملة','Complete')}</option><option value="2" ${(e.safety==2||!e.safety)?'selected':''}>${T('جزئية','Partial')}</option><option value="1" ${e.safety==1?'selected':''}>${T('تحتاج تحسين','Needs improvement')}</option></select></div>
   </div>
   <div class="check-grid hx-checks"><label><input id="evMedical" type="checkbox" ${e.medical?'checked':''}> ${T('توفر فريق إسعافي','Medical team available')}</label><label><input id="evEmergency" type="checkbox" ${e.emergency?'checked':''}> ${T('خطة ومخارج طوارئ','Emergency plan & exits')}</label><label><input id="evSecurity" type="checkbox" ${e.security?'checked':''}> ${T('خطة أمن وتنظيم حشود','Security & crowd plan')}</label></div>
   <div class="field"><label for="evDesc">${T('وصف الفعالية ومعلومات إضافية','Description & extra information')}</label><textarea id="evDesc" rows="3">${esc(e.description||'')}</textarea></div>
   <div class="notice" id="evRisk">${T('اضغط «تحليل المخاطر» لمعاينة المؤشر الاسترشادي قبل الحفظ.','Press “Analyse risk” to preview the indicative score before saving.')}</div>
   <div id="evMsg" class="notice warn hide" role="alert"></div>
   <div class="hx-actions"><button class="btn secondary" type="button" onclick="previewEventRisk()">${T('تحليل المخاطر ومؤشرات السلامة','Analyse risk & safety indicators')}</button><button class="btn" type="button" onclick="saveEvent(false)">${T('حفظ الفعالية','Save event')}</button><button class="btn" type="button" onclick="saveEvent(true)">${T('حفظ وطلب التأمين','Save & request insurance')}</button><button class="btn ghost" type="button" onclick="goBack('organizerEvents')">${T('إلغاء','Cancel')}</button></div>
  </form></div>`},
 afterBuild(el){
  $('evRegion').addEventListener('change',()=>{$('evCity').innerHTML=ui.cityOptions($('evRegion').value)});
 },
 refresh(){
  const want=HIMA.sel.editEvent||'';
  if(($('evEditId')?.value||'')!==want){HIMA.mount('organizerCreate','fresh')}
 }});
function readEventForm(){
  const g=id=>$(id).value.trim(),n=id=>Number($(id).value)||0;
  return {name:g('evName'),type:$('evType').value,region:$('evRegion').value,city:$('evCity').value,venue:g('evVenue'),mode:$('evMode').value,start:$('evStart').value,end:$('evEnd').value,license:g('evLicense'),supplier:g('evSupplier'),budget:n('evBudget'),exposure:n('evExposure'),limit:n('evLimit'),attendance:n('evAttendance')||null,crowd:+$('evCrowd').value,safety:+$('evSafety').value,medical:$('evMedical').checked,emergency:$('evEmergency').checked,security:$('evSecurity').checked,description:g('evDesc')};
}
window.previewEventRisk=function(){
  const f=readEventForm(),r=calc.riskScore(f);
  $('evRisk').className='notice '+(r.level==='high'?'warn':'');
  $('evRisk').innerHTML=`<b>${T('المؤشر الاسترشادي','Indicative score')}: ${r.score}/100 — ${esc(calc.levelLabel(r.level))}</b><br>${r.factors.map(x=>esc(x.label)+' (+'+x.pts+')').join('، ')}<br><small>${T('مؤشر توضيحي لا يُستخدم للتسعير أو قرارات السلامة الفعلية.','Illustrative; not for pricing or real safety decisions.')}</small>`;
};
window.saveEvent=function(thenRequest){
  const f=readEventForm(),msg=$('evMsg');const err=[];
  if(!f.name)err.push(T('اسم الفعالية','event name'));if(!f.venue)err.push(T('الموقع','venue'));if(!f.start)err.push(T('تاريخ البداية','start date'));if(!f.end)err.push(T('تاريخ النهاية','end date'));
  if(f.start&&f.end&&f.end<f.start){msg.className='notice warn';msg.textContent=T('تاريخ النهاية يجب ألا يسبق تاريخ البداية.','End date must not be before the start date.');return}
  if(!(f.budget>0))err.push(T('الميزانية','budget'));if(!(f.limit>0))err.push(T('حدود التغطية المطلوبة','requested coverage limit'));
  if(f.exposure<0||f.exposure>f.budget*10&&f.budget>0)err.push(T('قيمة التعرض المالي','financial exposure'));
  if(err.length){msg.className='notice warn';msg.textContent=T('يرجى استكمال/تصحيح: ','Please complete/correct: ')+err.join('، ');return}
  msg.className='notice warn hide';
  const tags=[];if(f.mode==='outdoor')tags.push('weather');else tags.push('infrastructure');if(f.crowd>=3||(f.attendance||0)>=20000)tags.push('crowd');if(f.type==='gaming')tags.push('cyber');
  const infra='INF-U-'+slug(f.city+'|'+f.venue);
  const id=$('evEditId').value;let e=id?H.byId('events',id):null;
  if(e)Object.assign(e,f,{tags,infra,nameEn:e.nameEn&&e.name===f.name?e.nameEn:undefined});
  else{e=Object.assign({id:H.nextId('events','EV-M',2,''),owner:'me',orgName:D.MY_ORG,status:'active',createdAt:H.today(),tags,infra},f);db().events.push(e)}
  H.save();HIMA.sel.editEvent=null;
  H.toast(T('تم حفظ الفعالية.','Event saved.'),'good');
  HIMA.mount('organizerCreate','fresh');
  if(thenRequest)hgo('organizerInsuranceRequest',{requestEvent:e.id});else showPage('organizerEvents');
};

/* ---------- REQUEST INSURANCE ---------- */
H.registerPage('organizerInsuranceRequest',{portal:'organizer',
 build(){return ui.head('organizer',T('طلب تأمين فعالية','Request event insurance'),T('اختر فعاليتك؛ تُجلب بياناتها تلقائيًا من الفعالية المسجلة دون إعادة إدخال. الموافقة والتسعير وإصدار الوثيقة من اختصاص شركة التأمين.','Pick your event; its data is pulled from the registered event with no re-entry. Acceptance, pricing and issuance are the insurer’s decision.'))+`
 <div class="grid"><div class="card span7"><div class="field"><label for="rqEvent">${T('الفعالية','Event')} *</label><select id="rqEvent"></select></div>
  <div id="rqSummary" class="hx-summary"></div>
  <h3 class="subheading">${T('التغطيات المطلوبة','Requested covers')} *</h3>
  <p class="muted">${T('اختر أنواع الحماية التي ترغب أن تدرسها شركة التأمين.','Choose the protections you want the insurer to consider.')}</p>
  <div id="rqCovers"></div>
  <div class="field"><label for="rqLimit">${T('حدود التغطية المطلوبة (ريال)','Requested coverage limit (SAR)')} *</label><input id="rqLimit" type="number" min="0" step="1000"></div>
  <div class="field"><label for="rqNotes">${T('ملاحظات لشركة التأمين','Notes for the insurer')}</label><textarea id="rqNotes" rows="2"></textarea></div>
  <div id="rqMsg" class="notice warn hide" role="alert"></div>
  <div class="hx-actions"><button class="btn" type="button" onclick="submitRequest()">${T('إرسال طلب التأمين إلى شركة التأمين','Send insurance request to the insurer')}</button><button class="btn ghost" type="button" onclick="goBack('organizer')">${T('رجوع','Back')}</button></div></div>
  <div class="card span5"><h3>${T('رحلة الطلب','Request journey')}</h3><ol class="workflow-list"><li>${T('تسجيل بيانات الفعالية','Register event data')}</li><li>${T('إرسال الطلب مع التغطيات','Send request with covers')}</li><li>${T('إعداد شركة التأمين للعروض','Insurer prepares offers')}</li><li>${T('مقارنتك للعروض وقبول أحدها','You compare and accept one')}</li><li>${T('إصدار الوثيقة من شركة التأمين','Insurer issues the policy')}</li></ol>${ui.note(T('لا تصدر المنصة قرار قبول أو رفض آليًا.','The platform never issues an automatic accept/decline decision.'))}</div></div>`},
 afterBuild(){$('rqEvent').addEventListener('change',()=>fillRequestForm());},
 refresh(){
  const ev=myEvents().filter(e=>H.eventStatus(e)!=='ended'||HIMA.sel.requestEvent===e.id);
  const want=HIMA.sel.requestEvent||$('rqEvent').value;
  $('rqEvent').innerHTML=`<option value="">${T('اختر فعالية مسجلة','Select a registered event')}</option>`+ev.map(e=>`<option value="${e.id}">${esc(evName(e))} — ${esc(LBL.city(e.city))}</option>`).join('');
  if(want&&ev.some(e=>e.id===want))$('rqEvent').value=want;
  fillRequestForm(true);
 }});
function fillRequestForm(keepSel){
  const e=H.byId('events',$('rqEvent').value),ren=HIMA.sel.renewOf?H.byId('policies',HIMA.sel.renewOf):null;
  $('rqMsg').className='notice warn hide';
  if(!e){$('rqSummary').innerHTML=`<p class="muted">${T('اختر فعالية لعرض بياناتها.','Select an event to see its data.')}</p>`;$('rqCovers').innerHTML=ui.coverPicker('rqCov',['civil_liability']);$('rqLimit').value='';return}
  const r=calc.riskScore(e);
  $('rqSummary').innerHTML=`<div class="hx-mini-card"><b>${esc(evName(e))}</b><span>${esc(LBL.type(e.type))} · ${esc(LBL.city(e.city))} · ${esc(dateRange(e))}</span><span>${T('الميزانية','Budget')}: ${fmtM(e.budget)} · ${T('التعرض','Exposure')}: ${fmtM(e.exposure)} · ${esc(e.mode==='indoor'?T('داخلي','Indoor'):T('خارجي','Outdoor'))}</span><span class="pill ${calc.levelClass(r.level)}">${T('مؤشر المخاطر','Risk')}: ${r.score}/100</span> <button type="button" class="btn secondary" onclick="openRiskFile('${e.id}')">${T('عرض ملف المخاطر','View risk file')}</button></div>`+(ren?`<div class="notice good">${T('تجديد الوثيقة','Renewal of policy')} ${esc(ren.id)}</div>`:'');
  const last=db().requests.filter(x=>x.eventId===e.id).slice(-1)[0];
  const sel=ren?ren.coverages:(last?last.coverages:['civil_liability']);
  $('rqCovers').innerHTML=ui.coverPicker('rqCov',sel);
  $('rqLimit').value=ren?ren.limit:(e.limit||'');
}
window.submitRequest=function(){
  const e=H.byId('events',$('rqEvent').value),msg=$('rqMsg'),covers=ui.readChecks($('rqCovers'),'rqCov'),limit=Number($('rqLimit').value)||0;
  const warn=t=>{msg.className='notice warn';msg.textContent=t};
  if(!e)return warn(T('اختر الفعالية أولًا.','Select an event first.'));
  if(db().requests.some(r=>r.eventId===e.id&&OPEN_REQ.includes(r.status)))return warn(T('يوجد طلب قائم لهذه الفعالية. تابعه من «متابعة الطلبات والعروض».','An open request already exists for this event. Track it under “Requests & offers”.'));
  if(!covers.length)return warn(T('اختر تغطية واحدة على الأقل.','Select at least one cover.'));
  if(!(limit>0))return warn(T('أدخل حدود التغطية المطلوبة (أكبر من صفر).','Enter a requested coverage limit greater than zero.'));
  const r={id:H.nextId('requests','REQ'),eventId:e.id,owner:'me',coverages:covers,limit,notes:$('rqNotes').value.trim(),status:'pending',submittedAt:H.today(),history:[[H.today(),'submitted']]};
  if(HIMA.sel.renewOf)r.renewalOf=HIMA.sel.renewOf;
  e.limit=limit;db().requests.push(r);H.save();HIMA.sel.renewOf=null;HIMA.sel.requestEvent=null;
  H.toast(T('تم إرسال الطلب إلى شركة التأمين.','Request sent to the insurer.'),'good');
  hgo('organizerRequests',{requestId:r.id});
};

/* ---------- OFFERS COMPARISON (shared) ---------- */
H.offersTable=function(req,role){
  const offers=db().offers.filter(o=>o.requestId===req.id&&(role==='insurer'||o.status!=='draft'));
  if(!offers.length)return `<p class="muted">${role==='insurer'?T('لم تُعدّ عروضًا بعد.','No offers prepared yet.'):T('لم تصل عروض بعد.','No offers received yet.')}</p>`;
  const live=offers.filter(o=>o.status!=='declined');const minP=Math.min(...live.map(o=>o.premium)),maxL=Math.max(...live.map(o=>o.limit));
  const canAct=role==='organizer'&&req.status==='offers_sent';
  const cols=offers.map(o=>{const tags=[];if(live.includes(o)&&o.premium===minP)tags.push(`<span class="pill green">${T('الأقل قسطًا','Lowest premium')}</span>`);if(live.includes(o)&&o.limit===maxL)tags.push(`<span class="pill blue">${T('الأعلى حدًا','Highest limit')}</span>`);
    return {o,head:`<b>${esc(o.label)}</b><br><small>${esc(o.insurer)}</small><div>${tags.join(' ')}</div>`}});
  const R=(label,fn)=>`<tr><th scope="row">${label}</th>${cols.map(c=>`<td>${fn(c.o)}</td>`).join('')}</tr>`;
  return `<div class="tablewrap"><table class="hx-compare"><thead><tr><th>${T('بند المقارنة','Comparison item')}</th>${cols.map(c=>`<th>${c.head}</th>`).join('')}</tr></thead><tbody>
   ${R(T('القسط','Premium'),o=>`<b>${fmtSAR(o.premium)}</b>`)}
   ${R(T('حد التغطية','Coverage limit'),o=>fmtSAR(o.limit))}
   ${R(T('معدل القسط إلى الحد','Premium ÷ limit'),o=>fmtPct(o.premium/o.limit*100))}
   ${R(T('نسبة التحمل','Deductible'),o=>fmtPct(o.deductiblePct))}
   ${R(T('التغطيات','Covers'),o=>ui.cover(o.coverages))}
   ${R(T('الاستثناءات','Exclusions'),o=>(o.exclusions||[]).length?`<ul class="hx-ul">${o.exclusions.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'—')}
   ${R(T('صلاحية العرض حتى','Valid until'),o=>esc(o.validUntil||'—'))}
   ${R(T('الحالة','Status'),o=>pill(o.status))}
   ${canAct?R(T('القرار','Decision'),o=>o.status==='sent'?`<button class="btn" type="button" onclick="decideOffer('${o.id}',true)">${T('قبول العرض','Accept offer')}</button> <button class="btn ghost" type="button" onclick="decideOffer('${o.id}',false)">${T('رفض','Decline')}</button>`:'—'):''}
  </tbody></table></div>`;
};
window.decideOffer=function(id,accept){
  const o=H.byId('offers',id),r=o&&H.byId('requests',o.requestId);if(!o||!r||r.status!=='offers_sent')return;
  if(accept){
    db().offers.filter(x=>x.requestId===r.id).forEach(x=>{if(x.id===id)x.status='accepted';else if(x.status==='sent')x.status='declined'});
    r.status='offer_accepted';r.acceptedOfferId=id;r.history.push([H.today(),'offer_accepted']);H.toast(T('تم قبول العرض. بانتظار إصدار الوثيقة من شركة التأمين.','Offer accepted. Awaiting policy issuance by the insurer.'),'good');
  }else{
    o.status='declined';
    if(!db().offers.some(x=>x.requestId===r.id&&x.status==='sent')){r.status='offers_declined';r.history.push([H.today(),'offers_declined'])}
    H.toast(T('تم رفض العرض.','Offer declined.'));
  }
  H.save();H.refresh('organizerRequests');
};
H.timeline=r=>`<ol class="hx-timeline">${(r.history||[]).map(h=>`<li><b>${esc(h[0])}</b> ${esc({submitted:T('تم تقديم الطلب','Request submitted'),offers_sent:T('أُرسلت العروض','Offers sent'),offer_accepted:T('قُبل عرض','Offer accepted'),policy_issued:T('صدرت الوثيقة','Policy issued'),rejected:T('رفضت شركة التأمين الطلب','Insurer declined'),offers_declined:T('رُفضت العروض','Offers declined')}[h[1]]||h[1])}</li>`).join('')}</ol>`;

/* ---------- TRACK REQUESTS ---------- */
H.registerPage('organizerRequests',{portal:'organizer',
 build(){return ui.head('organizer',T('متابعة الطلبات والعروض','Requests & offers'),T('تابع حالة كل طلب، واستعرض عروض شركة التأمين وقارن الأقساط والحدود والاستثناءات ونسبة التحمل.','Track each request, review the insurer’s offers and compare premiums, limits, exclusions and deductible.'))+`<div id="rqBody"></div>`},
 refresh(){
  const body=$('rqBody'),sel=HIMA.sel.requestId&&H.byId('requests',HIMA.sel.requestId);
  const mine=db().requests.filter(r=>r.owner==='me').slice().reverse();
  if(sel){
    const e=H.byId('events',sel.eventId),offers=db().offers.filter(o=>o.requestId===sel.id);
    const pol=sel.policyId&&H.byId('policies',sel.policyId);
    body.innerHTML=ui.back(T('كل الطلبات','All requests'),'organizerRequests').replace('goBack(','closeReq(').replace(`'organizerRequests'`,'')+`
    <div class="card"><div class="row"><h3>${esc(sel.id)} — ${esc(evName(e))}</h3>${pill(sel.status)}</div>${sel.renewalOf?`<span class="pill">${T('تجديد','Renewal')}</span>`:''}
     <div class="hx-cols"><section>${row(T('الفعالية','Event'),esc(evName(e)))}${row(T('تاريخ الفعالية','Event dates'),esc(dateRange(e)))}${row(T('تاريخ الطلب','Submitted'),esc(sel.submittedAt))}${row(T('الحد المطلوب','Requested limit'),fmtSAR(sel.limit))}${row(T('ملاحظاتك','Your notes'),esc(sel.notes||'—'))}<h4>${T('التغطيات المطلوبة','Requested covers')}</h4>${ui.cover(sel.coverages)}<p><button class="btn secondary" type="button" onclick="openRiskFile('${e.id}')">${T('ملف المخاطر الموحد','Unified risk file')}</button></p></section><section><h4>${T('سجل الطلب','Timeline')}</h4>${H.timeline(sel)}${sel.rejectReason?`<div class="notice warn"><b>${T('سبب الرفض','Reason')}:</b> ${esc(sel.rejectReason)}</div>`:''}${sel.status==='offer_accepted'?ui.note(T('قبلت عرضًا. بانتظار إصدار الوثيقة من شركة التأمين.','You accepted an offer. Awaiting policy issuance by the insurer.'),'good'):''}${pol?`<div class="notice good">${T('الوثيقة','Policy')}: <b>${esc(pol.id)}</b> <button class="btn secondary" type="button" onclick="showPage('organizerPolicies')">${T('عرض الوثائق','View policies')}</button></div>`:''}</section></div></div>
    <div class="card"><h3>${T('عروض شركة التأمين','Insurer offers')}</h3>${H.offersTable(sel,'organizer')}${ui.note(T('العروض استرشادية ولا تُعد تغطية سارية إلا بإصدار الوثيقة من شركة التأمين. المقارنة هنا بين خيارات العرض المقدمة؛ يمكن توسيعها لعدة شركات عند توفر أكثر من شركة على المنصة.','Offers are indicative and not in force until the insurer issues a policy. The comparison is across the options offered; it extends to several insurers once more than one is on the platform.'))}</div>`;
  }else{
    body.innerHTML=mine.length?`<div class="request-list">${mine.map(r=>{const e=H.byId('events',r.eventId);const n=db().offers.filter(o=>o.requestId===r.id&&o.status!=='draft').length;return `<article class="request-card"><div class="request-card-head"><div><h4>${esc(evName(e))}</h4><small>${esc(r.id)} · ${esc(r.submittedAt)}${r.renewalOf?' · '+T('تجديد','Renewal'):''}</small></div>${pill(r.status)}</div><div class="request-details">${T('الحد المطلوب','Requested limit')}: ${fmtSAR(r.limit)} · ${T('العروض','Offers')}: ${n}<br>${ui.cover(r.coverages)}</div><div class="hx-actions"><button class="btn" type="button" onclick="hgo('organizerRequests',{requestId:'${r.id}'})">${T('عرض التفاصيل','View details')}</button></div></article>`}).join('')}</div>`:ui.empty(T('لا توجد طلبات. قدّم طلب تأمين من صفحة «طلب تأمين فعالية».','No requests yet. Submit one from “Request event insurance”.'));
  }
 }});
window.closeReq=function(){HIMA.sel.requestId=null;H.refresh('organizerRequests')};

/* ---------- UNIFIED RISK FILE PAGE ---------- */
H.registerPage('organizerRisk',{portal:'organizer',
 build(){return ui.head('organizer',T('ملف المخاطر الموحد','Unified risk file'),T('ملف واحد لكل فعالية يجمع بياناتها والمخاطر والتغطيات والطلبات؛ تعتمد عليه شركة التأمين عند مراجعة الطلب.','One file per event gathering its data, risks, covers and requests; the insurer relies on it when reviewing a request.'))+`<div class="card"><div class="field"><label for="rfEvent">${T('الفعالية','Event')}</label><select id="rfEvent"></select></div></div><div id="rfBody"></div>`},
 afterBuild(){$('rfEvent').addEventListener('change',()=>{HIMA.sel.riskEvent=$('rfEvent').value;H.refresh('organizerRisk')})},
 refresh(){
  const ev=myEvents();if(!HIMA.sel.riskEvent||!ev.some(e=>e.id===HIMA.sel.riskEvent))HIMA.sel.riskEvent=(ev[0]||{}).id;
  $('rfEvent').innerHTML=ev.map(e=>`<option value="${e.id}" ${e.id===HIMA.sel.riskEvent?'selected':''}>${esc(evName(e))}</option>`).join('');
  $('rfBody').innerHTML=`<div class="card">${HIMA.sel.riskEvent?H.riskFileHTML(HIMA.sel.riskEvent):ui.empty(T('لا توجد فعاليات.','No events.'))}</div>`;
 }});

/* ---------- POLICIES (organizer) ---------- */
H.policyCard=function(p,role){
  const e=H.byId('events',p.eventId),st=H.policyStatus(p);
  return `<article class="request-card"><div class="request-card-head"><div><small>${esc(p.id)}</small><h4>${esc(evName(e))}</h4></div>${pill(st)}</div><div class="request-details">${T('الحد','Limit')}: <b>${fmtSAR(p.limit)}</b> · ${T('القسط','Premium')}: <b>${fmtSAR(p.premium)}</b> · ${T('التحمل','Deductible')}: <b>${fmtPct(p.deductiblePct)}</b><br>${T('الفترة','Period')}: ${esc(H.rng(p.start,p.end))} · ${T('الطلب','Request')}: ${esc(p.requestId||'—')} · ${T('العرض المعتمد','Accepted offer')}: ${esc(p.offerId||'—')}<br>${ui.cover(p.coverages)}<br><small class="muted">${T('الاستثناءات','Exclusions')}: ${esc((p.exclusions||[]).join('، ')||'—')}</small></div>${role==='organizer'?`<div class="hx-actions"><button class="btn secondary" type="button" onclick="hgo('organizerClaims',{claimPolicy:'${p.id}',claimEvent:'${p.eventId}'})">${T('تقديم مطالبة','File a claim')}</button><button class="btn" type="button" onclick="renewPolicy('${p.id}')">${T('تجديد الوثيقة','Renew policy')}</button></div>`:''}</article>`;
};
H.registerPage('organizerPolicies',{portal:'organizer',
 build(){return ui.head('organizer',T('الوثائق والتغطيات','Policies & coverage'),T('وثائق تأمين فعالياتك فقط، مرتبطة بالطلبات والعروض المعتمدة.','Insurance policies of your own events only, linked to the requests and accepted offers.'))+`<div id="polList" class="request-list"></div>${ui.disclaimer(T('وثائق تجريبية للتوضيح ولا تمثل تغطية تأمينية فعلية.','Demo policies for illustration; not actual insurance cover.'))}`},
 refresh(){const mine=db().policies.filter(p=>p.owner==='me').slice().reverse();$('polList').innerHTML=mine.length?mine.map(p=>H.policyCard(p,'organizer')).join(''):ui.empty(T('لا توجد وثائق بعد. تصدر الوثيقة بعد قبولك عرضًا وإصدار شركة التأمين لها.','No policies yet. A policy appears after you accept an offer and the insurer issues it.'))}});
window.renewPolicy=function(id){const p=H.byId('policies',id);if(!p)return;hgo('organizerInsuranceRequest',{requestEvent:p.eventId,renewOf:id})};

/* ---------- INCIDENT REGISTER (both portals) ---------- */
H.incidentTable=function(list,role){
  if(!list.length)return ui.empty(T('لا توجد حوادث.','No incidents.'));
  return ui.table([T('الرقم','ID'),T('الفعالية','Event'),T('السبب','Cause'),T('التاريخ','Date'),T('قيمة الخسارة','Loss'),T('حالة التغطية','Coverage'),T('الحالة','Status'),T('الوثيقة / المطالبة','Policy / claim')],list.map(i=>{const e=H.byId('events',i.eventId);const c=db().claims.find(x=>x.incidentId===i.id);return `<tr><td><b>${esc(i.id)}</b></td><td>${esc(evName(e))}</td><td>${esc(LBL.cause(i.cause))}</td><td>${esc(i.date)}</td><td>${fmtSAR(i.loss)}</td><td>${pill(i.coverageStatus)}</td><td>${pill(i.status)}</td><td><small>${esc(i.policyId||'—')}<br>${c?`<a href="javascript:void(0)" onclick="hgo('${role==='insurer'?'insurerClaims':'organizerClaims'}',{claimFocus:'${c.id}'})">${esc(c.id)}</a>`:T('لا مطالبة','No claim')}</small></td></tr>`}));
};
H.registerPage('organizerIncidents',{portal:'organizer',
 build(){return ui.head('organizer',T('سجل الحوادث','Incident register'),T('سجّل الحوادث المرتبطة بفعالياتك ووثائقها؛ تُربط بالمطالبات وتُتاح عند إغلاقها للتحليل في قاعدة الذكاء التأميني.','Log incidents of your events and policies; they link to claims and, once closed, feed the insurer’s intelligence base.'))+`
 <div class="card"><h3>${T('تسجيل حادث','Log an incident')}</h3><div class="grid"><div class="field span6"><label for="inEvent">${T('الفعالية','Event')} *</label><select id="inEvent"></select></div><div class="field span6"><label for="inPolicy">${T('الوثيقة المرتبطة','Linked policy')}</label><select id="inPolicy"></select></div><div class="field span4"><label for="inCause">${T('سبب الحادث','Cause')} *</label><select id="inCause">${Object.keys(D.CAUSES).map(c=>`<option value="${c}">${esc(LBL.cause(c))}</option>`).join('')}</select></div><div class="field span4"><label for="inDate">${T('تاريخ الحادث','Incident date')} *</label><input id="inDate" type="date"></div><div class="field span4"><label for="inLoss">${T('قيمة الخسارة التقديرية (ريال)','Estimated loss (SAR)')} *</label><input id="inLoss" type="number" min="0"></div><div class="field span12"><label for="inDesc">${T('الوصف','Description')}</label><textarea id="inDesc" rows="2"></textarea></div></div><div id="inMsg" class="notice warn hide" role="alert"></div><button class="btn" type="button" onclick="logIncident()">${T('تسجيل الحادث','Log incident')}</button></div>
 <div class="card"><h3>${T('حوادث فعالياتي','My events’ incidents')}</h3><div id="inList"></div></div>`},
 afterBuild(){$('inEvent').addEventListener('change',fillIncidentPolicies)},
 refresh(){
  const ev=myEvents().filter(e=>e.start<=H.today());$('inEvent').innerHTML=ev.map(e=>`<option value="${e.id}">${esc(evName(e))}</option>`).join('');
  fillIncidentPolicies();
  $('inList').innerHTML=H.incidentTable(db().incidents.filter(i=>i.owner==='me').slice().reverse(),'organizer');
 }});
function fillIncidentPolicies(){const id=$('inEvent').value;$('inPolicy').innerHTML=`<option value="">${T('بدون وثيقة','No policy')}</option>`+db().policies.filter(p=>p.eventId===id).map(p=>`<option value="${p.id}" selected>${esc(p.id)}</option>`).join('')}
window.logIncident=function(){
  const m=$('inMsg'),e=H.byId('events',$('inEvent').value),date=$('inDate').value,loss=Number($('inLoss').value);
  const w=t=>{m.className='notice warn';m.textContent=t};
  if(!e)return w(T('لا توجد فعالية بدأت بعد لتسجيل حادث عليها.','No started event is available to log an incident on.'));
  if(!date)return w(T('أدخل تاريخ الحادث.','Enter the incident date.'));
  if(date<e.start||date>e.end)return w(T('تاريخ الحادث يجب أن يقع ضمن فترة الفعالية.','The incident date must fall within the event period.'));
  if(!(loss>=0)||$('inLoss').value==='')return w(T('أدخل قيمة الخسارة التقديرية.','Enter the estimated loss.'));
  m.className='notice warn hide';
  const inc={id:H.nextId('incidents','INC'),eventId:e.id,policyId:$('inPolicy').value||null,eventType:e.type,cause:$('inCause').value,loss,coverageStatus:'assessing',status:'open',owner:'me',date,description:$('inDesc').value.trim(),complete:true,source:'user'};
  db().incidents.push(inc);H.save();H.toast(T('تم تسجيل الحادث.','Incident logged.'),'good');$('inLoss').value='';$('inDesc').value='';H.refresh('organizerIncidents');
};

/* ---------- EVENT CLAIMS (organizer files, insurer decides) ---------- */
H.claimCard=function(c,role){
  const e=H.byId('events',c.eventId),i=H.byId('incidents',c.incidentId),p=H.byId('policies',c.policyId);
  return `<article class="request-card ${HIMA.sel.claimFocus===c.id?'focus':''}" id="clm-${c.id}"><div class="request-card-head"><div><small>${esc(c.id)}</small><h4>${esc(evName(e))}</h4></div>${pill(c.status)}</div><div class="request-meta"><div><small>${T('الوثيقة','Policy')}</small><b>${esc(c.policyId)}</b></div><div><small>${T('الحادث','Incident')}</small><b>${esc(c.incidentId)} — ${esc(i?LBL.cause(i.cause):'')}</b></div><div><small>${T('نوع التغطية','Cover type')}</small><b>${esc(LBL.cover(c.coverageType))}</b></div><div><small>${T('المبلغ المطالب به','Claimed')}</small><b>${fmtSAR(c.amount)}</b></div><div><small>${T('المبلغ المعتمد','Approved')}</small><b>${c.approved==null?'—':fmtSAR(c.approved)}</b></div><div><small>${T('تاريخ التقديم','Submitted')}</small><b>${esc(c.submittedAt)}</b></div></div><p>${esc(T(c.description||'',c.descriptionEn||c.description||''))}</p>${(c.files||[]).length?`<p class="muted">${T('المرفقات (أسماء فقط في النموذج التجريبي)','Attachments (names only in this demo)')}: ${c.files.map(esc).join('، ')}</p>`:''}${c.decisionNote?`<div class="notice ${c.status==='approved'?'good':'warn'}"><b>${T('قرار شركة التأمين','Insurer decision')}:</b> ${esc(HIMA.claimNote(c))}</div>`:''}</article>`;
};
H.registerPage('organizerClaims',{portal:'organizer',
 build(){return ui.head('organizer',T('مطالبات الفعاليات','Event claims'),T('قدّم مطالبة على وثيقة تأمين فعاليتك مرتبطة بحادث، وتابع قرار شركة التأمين. مطالبات الفعاليات فقط.','File a claim under your event’s policy linked to an incident and follow the insurer’s decision. Event claims only.'))+`
 <div class="card"><h3>${T('تقديم مطالبة جديدة','File a new claim')}</h3><div class="grid">
  <div class="field span6"><label for="clEvent">${T('الفعالية','Event')} *</label><select id="clEvent"></select></div>
  <div class="field span6"><label for="clPolicy">${T('الوثيقة','Policy')} *</label><select id="clPolicy"></select></div>
  <div class="field span6"><label for="clIncident">${T('الحادث المرتبط','Linked incident')} *</label><select id="clIncident"></select></div>
  <div class="field span6"><label for="clCover">${T('نوع التغطية المطالب بها','Cover being claimed')} *</label><select id="clCover"></select></div>
  <div class="field span6"><label for="clAmount">${T('المبلغ المطالب به (ريال)','Claimed amount (SAR)')} *</label><input id="clAmount" type="number" min="0" step="100"></div>
  <div class="field span6"><label for="clFiles">${T('المرفقات (حد 10MB للملف)','Attachments (10MB per file)')}</label><input id="clFiles" type="file" multiple></div>
  <div class="field span12"><label for="clDesc">${T('وصف المطالبة','Claim description')} *</label><textarea id="clDesc" rows="3"></textarea></div></div>
  <div id="clMsg" class="notice warn hide" role="alert"></div><button class="btn" type="button" onclick="submitClaim()">${T('إرسال المطالبة إلى شركة التأمين','Send claim to the insurer')}</button>
  <p class="muted small">${T('لا يوجد حادث مناسب؟ سجّله أولًا من «سجل الحوادث».','No suitable incident? Log it first in “Incident register”.')}</p></div>
 <div class="card"><h3>${T('مطالباتي','My claims')}</h3><div id="clList" class="request-list"></div></div>`},
 afterBuild(){$('clEvent').addEventListener('change',()=>fillClaimPolicies());$('clPolicy').addEventListener('change',()=>fillClaimIncidents());},
 refresh(){
  const evs=myEvents().filter(e=>db().policies.some(p=>p.eventId===e.id));
  $('clEvent').innerHTML=evs.length?evs.map(e=>`<option value="${e.id}">${esc(evName(e))}</option>`).join(''):`<option value="">${T('لا توجد فعالية بوثيقة','No event with a policy')}</option>`;
  if(HIMA.sel.claimEvent&&evs.some(e=>e.id===HIMA.sel.claimEvent))$('clEvent').value=HIMA.sel.claimEvent;
  fillClaimPolicies();
  const mine=db().claims.filter(c=>c.owner==='me').slice().reverse();
  $('clList').innerHTML=mine.length?mine.map(c=>H.claimCard(c,'organizer')).join(''):ui.empty(T('لم تقدّم مطالبات بعد.','No claims filed yet.'));
  if(HIMA.sel.claimFocus){const el=$('clm-'+HIMA.sel.claimFocus);if(el)el.scrollIntoView({block:'center'});HIMA.sel.claimFocus=null}
 }});
function fillClaimPolicies(){
  const eid=$('clEvent').value,pols=db().policies.filter(p=>p.eventId===eid);
  $('clPolicy').innerHTML=pols.map(p=>`<option value="${p.id}">${esc(p.id)}</option>`).join('');
  if(HIMA.sel.claimPolicy&&pols.some(p=>p.id===HIMA.sel.claimPolicy))$('clPolicy').value=HIMA.sel.claimPolicy;
  HIMA.sel.claimPolicy=null;fillClaimIncidents();
}
function fillClaimIncidents(){
  const p=H.byId('policies',$('clPolicy').value);
  const incs=p?db().incidents.filter(i=>i.eventId===p.eventId&&i.status==='open'&&!db().claims.some(c=>c.incidentId===i.id)&&(!i.policyId||i.policyId===p.id)):[];
  $('clIncident').innerHTML=incs.length?incs.map(i=>`<option value="${i.id}">${esc(i.id)} — ${esc(LBL.cause(i.cause))} — ${esc(i.date)}</option>`).join(''):`<option value="">${T('لا توجد حوادث مفتوحة غير مطالَب بها','No open unclaimed incidents')}</option>`;
  $('clCover').innerHTML=p?p.coverages.map(c=>`<option value="${c}">${esc(LBL.cover(c))}</option>`).join(''):'';
  const i0=incs[0];if(i0&&$('clCover')){const want=D.CAUSE_COVER[i0.cause];if(p.coverages.includes(want))$('clCover').value=want}
}
window.submitClaim=function(){
  const m=$('clMsg'),w=t=>{m.className='notice warn';m.textContent=t};
  const p=H.byId('policies',$('clPolicy').value),inc=H.byId('incidents',$('clIncident').value),amount=Number($('clAmount').value),desc=$('clDesc').value.trim();
  if(!p)return w(T('اختر فعالية لها وثيقة.','Choose an event that has a policy.'));
  if(!inc)return w(T('اختر حادثًا مفتوحًا مرتبطًا بالمطالبة.','Choose an open incident to link the claim to.'));
  if(inc.date<p.start||inc.date>p.end)return w(T('تاريخ الحادث خارج فترة الوثيقة.','The incident date is outside the policy period.'));
  if(!(amount>0))return w(T('أدخل مبلغًا مطالبًا به أكبر من صفر.','Enter a claimed amount greater than zero.'));
  if(amount>p.limit)return w(T('المبلغ المطالب به يتجاوز حد الوثيقة.','The claimed amount exceeds the policy limit.'));
  if(!desc)return w(T('أدخل وصف المطالبة.','Enter a claim description.'));
  const files=[...($('clFiles').files||[])];if(files.some(f=>f.size>10*1024*1024))return w(T('يوجد ملف يتجاوز 10MB.','A file exceeds 10MB.'));
  m.className='notice warn hide';
  const c={id:H.nextId('claims','CLM'),eventId:p.eventId,policyId:p.id,incidentId:inc.id,owner:'me',amount,approved:null,status:'under_review',coverageType:$('clCover').value,description:desc,files:files.map(f=>f.name),decisionNote:'',submittedAt:H.today(),decidedAt:null,source:'user'};
  db().claims.push(c);inc.loss=Math.max(inc.loss||0,amount);H.save();
  $('clAmount').value='';$('clDesc').value='';$('clFiles').value='';
  H.toast(T('تم إرسال المطالبة ('+c.id+') إلى شركة التأمين.','Claim '+c.id+' sent to the insurer.'),'good');H.refresh('organizerClaims');
};

/* ---------- ORGANIZER ACCOUNT ---------- */
H.registerPage('organizerAccount',{portal:'organizer',
 build(){return ui.head('organizer',T('حساب المنظم','Organizer account'),T('حساب تجريبي لا يتطلب تسجيلًا حقيقيًا.','A demo account that requires no real sign-up.'))+`<div class="card">${row(T('الجهة','Organisation'),esc(T(D.MY_ORG,'Demo organizer (my account)')))}${row(T('الدور','Role'),T('منظم فعاليات','Event organiser'))}${row(T('الصلاحيات','Permissions'),T('الاطلاع على فعالياتك ووثائقك وطلباتك ومطالباتك فقط','View your own events, policies, requests and claims only'))}${row(T('تخزين البيانات','Data storage'),T('محليًا في هذا المتصفح (localStorage)','Locally in this browser (localStorage)'))}<div class="hx-actions"><button class="btn secondary" onclick="toggleLang()" type="button">${T('تغيير اللغة','Change language')}</button><button class="btn ghost" onclick="resetDemo()" type="button">${T('إعادة ضبط بيانات التجربة','Reset demo data')}</button></div></div>${ui.disclaimer(T('لا توجد مزامنة بين الأجهزة أو المستخدمين ولا تكامل فعلي مع شركات التأمين؛ ذلك يتطلب خادمًا وواجهات API وصلاحيات.','There is no cross-device or multi-user sync and no live insurer integration; those require a server, APIs and permissions.'))}`},
 refresh(){}});
})();
