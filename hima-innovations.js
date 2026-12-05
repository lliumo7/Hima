/* HIMA innovations — CONTROL, RADAR, CAPITAL, INDEX, INTELLIGENCE and Reports.
   All figures come from the single demo dataset (hima-data.js + the live demo records). Illustrative, not market data. */
(function(){
'use strict';
const H=window.HIMA,D=H.D,S=D.SETTINGS,{T,esc,fmtN,fmtSAR,fmtM,fmtPct,pill,LBL,evName}=H,ui=H.ui,calc=H.calc,{row,dateRange}=H.helpers;
const $=id=>document.getElementById(id);const db=()=>H.db;
const demo=()=>`<span class="hx-demo">DEMO</span>`;
const head=(title,sub,tag)=>ui.head('insurer',title,sub,`<div class="hx-tags">${demo()}<span class="pill">${tag}</span></div>`);
const num=id=>Number($(id).value);

/* =============== 1. HIMA CONTROL =============== */
H.registerPage('insurer',{portal:'insurer',
 build(){
  const GROUPS=[[T('العمليات اليومية','Daily operations'),T('طلبات التأمين والوثائق والمطالبات والحوادث','Requests, policies, claims and incidents'),['insurerRequests','insurerPolicies','insurerClaims','insurerIncidents']],
   [T('تحليل المخاطر والقرار','Risk analysis & decisions'),T('افحص التراكم والأثر المالي قبل قرار الاكتتاب','Check accumulation and financial effect before underwriting'),['insurerRadar','insurerCapital']],
   [T('السوق والمنتجات','Market & products'),T('الفجوات التأمينية ومؤشرات القواعد وفرص المنتجات','Insurance gaps, rule-based indicators and product ideas'),['insurerIndex','insurerIntelligence']],
   [T('التقارير والحساب','Reports & account'),T('إحصائيات المحفظة وبيانات الحساب','Portfolio statistics and account details'),['insurerReports']]];
  const card=id=>{const m=H.MENU.insurer.find(x=>x[0]===id),n=H.MENU.insurer.findIndex(x=>x[0]===id)+1;return `<button class="hx-link" type="button" onclick="showPage('${id}')"><span data-hima-icon="${m[1]}"></span><b><i class="hx-n">${n}</i> ${esc(T(m[2],m[3]))}</b><small>${esc(T(H.DESC[id][0],H.DESC[id][1]))}</small></button>`};
  return `<div class="hx-banner hx-hero"><div><span class="org-eyebrow">HIMA CONTROL</span><h2>${T('غرفة حِمى كنترول','HIMA CONTROL room')}</h2><p>${T('نظرة واحدة على محفظتك: ما يحتاج انتباهك الآن، ثم أدوات التحليل والقرار.','One view of your portfolio: what needs attention now, then the analysis and decision tools.')}</p></div>${demo()}</div>
  <section class="card hx-start" aria-labelledby="ctStartT"><div class="hx-start-head"><h3 id="ctStartT">${T('ابدأ من هنا','Start here')}</h3><span class="muted small">${T('أربع خطوات تغطي عملك المعتاد','Four steps cover your usual work')}</span></div>
   <div class="hx-startgrid">
    <div class="hx-step1"><span class="hx-stepno">1</span><div><h4>${T('راجع طلبات تأمين الفعاليات','Review event insurance requests')}</h4><p>${T('هذه نقطة البداية: افتح الطلبات الواردة من المنظّمين، راجع بياناتها، حلّل التعرض وأعدّ العروض.','This is where to begin: open requests received from organizers, check their data, analyse exposure and prepare offers.')}</p><div class="hx-actions"><button class="btn" type="button" onclick="showPage('insurerRequests')">${T('افتح طلبات التأمين','Open insurance requests')}</button><span class="hx-count" id="ctStartCount"></span></div></div></div>
    <ol class="hx-ministeps">
     <li><span class="hx-stepno sm">2</span><div><b>${T('حلّل قبل القرار','Analyse before deciding')}</b><small>${T('افحص التراكم والأثر المالي.','Check accumulation and financial effect.')}</small><span class="hx-inline"><button class="btn secondary" type="button" onclick="showPage('insurerRadar')">${T('الرادار','Radar')}</button><button class="btn secondary" type="button" onclick="showPage('insurerCapital')">${T('كابيتال','Capital')}</button></span></div></li>
     <li><span class="hx-stepno sm">3</span><div><b>${T('أصدر وتابع','Issue and follow up')}</b><small>${T('الوثائق والمطالبات والحوادث.','Policies, claims and incidents.')}</small><span class="hx-inline"><button class="btn secondary" type="button" onclick="showPage('insurerPolicies')">${T('الوثائق','Policies')}</button><button class="btn secondary" type="button" onclick="showPage('insurerClaims')">${T('المطالبات','Claims')}</button></span></div></li>
     <li><span class="hx-stepno sm">4</span><div><b>${T('راقب الأداء','Monitor performance')}</b><small>${T('المؤشرات أدناه والتقارير.','The indicators below and the reports.')}</small><span class="hx-inline"><button class="btn secondary" type="button" onclick="showPage('insurerReports')">${T('التقارير','Reports')}</button></span></div></li>
    </ol></div>
   <p class="muted small hx-tip">${T('☰ تفتح كل الأقسام من أي مكان، و«رجوع» يعيدك للصفحة السابقة. القرار النهائي دائمًا بيدك.','☰ opens every section from anywhere and “Back” returns to the previous page. The final decision is always yours.')}</p></section>
  <div id="ctKpis" class="hx-kpis five"></div>
  <div class="hx-two"><section class="card"><h3>${T('تحتاج انتباهك','Needs your attention')}</h3><div id="ctTasks" class="hx-tasks"></div>
    <h4 class="hx-sub">${T('تنبيهات تراكم المخاطر','Risk accumulation alerts')}</h4><div id="ctAlerts"></div>
    <h4 class="hx-sub">${T('تنبيهات الترابط عبر المدن (HIMA DNA)','Cross-city dependency alerts (HIMA DNA)')}</h4><div id="ctDna"></div></section>
   <section class="card"><h3>${T('توزيع المحفظة حسب أنواع الفعاليات','Portfolio by event type')}</h3><p class="muted small">${T('حصة كل نوع من إجمالي حدود التغطية السارية.','Share of each type in total in-force limits.')}</p><div id="ctDist"></div></section></div>
  <section class="card"><h3>${T('أقسام البوابة','Portal sections')}</h3>${GROUPS.map(g=>`<div class="hx-group"><div class="hx-group-head"><h4>${esc(g[0])}</h4><span class="muted small">${esc(g[1])}</span></div><div class="hx-links hx-map">${g[2].map(card).join('')}</div></div>`).join('')}</section>
  <section class="card"><h3>${T('الفعاليات المؤمّنة','Insured events')} <span class="hx-count" id="ctEvCount"></span></h3><p class="muted small">${T('كل فعالية بوثيقة سارية أو قادمة. افتح ملف المخاطر لأي فعالية، أو اضغط «إنقاذ» لمقارنة تكلفة الإنقاذ بتعويض الإلغاء.','Every event with an in-force or upcoming policy. Open an event’s risk file, or press “Rescue” to compare rescue cost with the cancellation indemnity.')}</p><div id="ctEvents"></div></section>
  <details class="card hx-fold" id="ctRescueWrap"><summary><b>HIMA RESCUE</b> <span class="muted">${T('مقارنة تكلفة إنقاذ الفعالية بتعويض الإلغاء — اضغط للفتح','Rescue cost vs cancellation indemnity — click to open')}</span> <span class="hx-count" id="ctRescueBadge"></span></summary><div id="ctRescue"></div></details>
  ${ui.disclaimer(T('جميع المؤشرات المعروضة تجريبية وليست بيانات سوق فعلية، ولا تمثل قرارات اكتتابية.','All indicators shown are demo values, not real market data, and are not underwriting decisions.'))}`},
 refresh(){
  const c=calc.control();
  $('ctKpis').innerHTML=ui.kpi(T('الفعاليات المؤمّن عليها','Insured events'),fmtN(c.insured))+ui.kpi(T('إجمالي حدود التغطية','Total coverage limits'),fmtM(c.limit))+ui.kpi(T('الأقساط المكتتبة','Written premiums'),fmtSAR(c.premium))+ui.kpi(T('نسبة الخسارة','Loss ratio'),fmtPct(c.lossRatio),T('مطالبات معتمدة ÷ أقساط','approved claims ÷ premiums'),c.lossRatio>65?'red':'')+ui.kpi(T('تنبيهات تراكم المخاطر','Accumulation alerts'),c.alerts.length,'',c.alerts.length?'amber':'');
  const tot=Object.values(c.byType).reduce((a,b)=>a+b,0)||1;
  $('ctDist').innerHTML=ui.bars(Object.entries(c.byType).sort((a,b)=>b[1]-a[1]).map(([t,v])=>({label:LBL.type(t),pct:v/tot*100,text:fmtPct(v/tot*100)+' · '+fmtM(v)})));
  $('ctAlerts').innerHTML=c.alerts.length?c.alerts.map((a,i)=>`<button type="button" class="hx-alert ${a.level}" onclick="openAlert(${i})"><span data-hima-icon="alertTriangle"></span><span><b>${a.level==='breach'?T('تجاوز حد التعرض','Exposure limit exceeded'):T('اقتراب من حد التعرض','Approaching exposure limit')} — ${esc(LBL.city(a.cluster.city))}</b><small>${a.cluster.count} ${T('فعاليات','events')} · ${fmtM(a.cluster.limit)} · ${esc(a.cluster.start)} → ${esc(a.cluster.end)}</small></span></button>`).join(''):ui.empty(T('لا تنبيهات حاليًا.','No alerts at the moment.'));
  HIMA.sel._alerts=c.alerts;
  $('ctTasks').innerHTML=[[T('طلبات قيد المراجعة','Requests pending review'),c.pendingRequests,'insurerRequests'],[T('وثائق بانتظار الإصدار','Policies awaiting issuance'),c.acceptedAwaiting,'insurerPolicies'],[T('مطالبات قيد المراجعة','Claims under review'),c.pendingClaims,'insurerClaims'],[T('مقترحات إنقاذ جديدة','New rescue proposals'),c.pendingRescues,'insurer'],[T('إحالات بانتظار المكتتب','Referrals awaiting underwriter'),c.referrals,'insurerCapital']].map(([l,n,p])=>`<button class="hx-link" type="button" onclick="showPage('${p}')"><b class="big">${n}</b><small>${l}</small></button>`.replace('class="hx-link"',n>0?'class="hx-link hot"':'class="hx-link"')).join('');
  $('ctStartCount').innerHTML=c.pendingRequests>0?`<span class="pill amber">${T(c.pendingRequests+' طلب بانتظار المراجعة',c.pendingRequests+' request(s) awaiting review')}</span>`:`<span class="pill green">${T('لا طلبات بانتظار المراجعة','No requests awaiting review')}</span>`;
  $('ctRescueBadge').innerHTML=c.pendingRescues>0?`<span class="pill amber">${T(c.pendingRescues+' مقترح جديد',c.pendingRescues+' new')}</span>`:'';
  if(c.pendingRescues>0)$('ctRescueWrap').open=true;
  HIMA.sel._dna=c.dna;
  $('ctDna').innerHTML=c.dna.length?c.dna.map((s,i)=>`<button type="button" class="hx-alert ${s.level==='high'?'breach':'near'}" onclick="hgo('insurerRadar',{rdTab:'dna',dnaKey:HIMA.sel._dna[${i}].key,dnaSim:null})"><span data-hima-icon="alertTriangle"></span><span><b>${esc(calc.dnaFactorLabel(s.type))} · ${esc(s.factorId)}${s.crossCity?' — '+T('عابر للمدن','cross-city'):''}</b><small>${s.count} ${T('فعاليات','events')} · ${s.cities.map(x=>esc(LBL.city(x))).join(' · ')} · ${fmtM(s.limit)} · ${esc(calc.levelLabel(s.level))}</small></span></button>`).join(''):ui.empty(T('لا روابط اعتماد مشترك بمستوى متوسط أو مرتفع.','No shared-dependency links at medium or high level.'));
  rescueRender();
  const ev=db().policies.filter(p=>H.policyStatus(p)==='active').map(p=>({p,e:H.byId('events',p.eventId)})).filter(x=>x.e).sort((a,b)=>a.e.start.localeCompare(b.e.start));
  $('ctEvCount').textContent='('+ev.length+')';
  $('ctEvents').innerHTML=ui.table([T('الفعالية','Event'),T('المدينة','City'),T('التاريخ','Date'),T('حد التغطية','Coverage limit'),T('الحالة','Status'),''],ev.map(({p,e})=>`<tr><td><b>${esc(evName(e))}</b></td><td>${esc(LBL.city(e.city))}</td><td>${esc(dateRange(e))}</td><td>${fmtM(p.limit)}</td><td>${pill(H.eventStatus(e))}</td><td><button class="btn secondary" type="button" onclick="openRiskFile('${e.id}',true)">${T('ملف المخاطر','Risk file')}</button> <button class="btn ghost" type="button" onclick="rsPick('${e.id}');$('ctRescueWrap').open=true;$('ctRescueWrap').scrollIntoView({behavior:'smooth',block:'start'})">${T('إنقاذ','Rescue')}</button></td></tr>`));
 }});
window.openAlert=function(i){
  const a=(HIMA.sel._alerts||[])[i];if(!a)return;const c=a.cluster;
  H.openModal(T('تفاصيل التنبيه','Alert details'),`<div class="notice ${a.level==='breach'?'warn':''}"><b>${a.level==='breach'?T('الخسارة المقدرة تتجاوز حد التعرض','Estimated loss exceeds exposure limit'):T('الخسارة المقدرة قريبة من حد التعرض','Estimated loss is near the exposure limit')}</b></div>
   ${row(T('المدينة','City'),esc(LBL.city(c.city)))}${row(T('الفترة','Period'),esc(H.rng(c.start,c.end)))}${row(T('الخطر المشترك','Shared hazard'),esc(LBL.hazard(a.hazard)))}${row(T('إجمالي حدود التغطية','Total limits'),fmtM(c.limit))}${row(T('نسبة الخسارة المفترضة','Assumed loss ratio'),fmtPct(a.lossPct))}${row(T('الخسارة المقدرة','Estimated loss'),fmtM(a.sc.loss))}${row(T('حد التعرض الداخلي','Internal exposure limit'),fmtM(a.limit))}${row(T('الزيادة عن الحد','Excess over limit'),fmtM(a.sc.excess))}
   <h4>${T('الفعاليات المترابطة','Linked events')}</h4><ul class="hx-ul">${c.events.map(e=>`<li>${esc(e.name)} — ${fmtM(e.limit)} (${esc(e.start)})</li>`).join('')}</ul><p>${esc(a.sc.rec)}</p>
   <div class="hx-actions"><button class="btn" type="button" onclick="hgo('insurerRadar',{clusterKey:'${esc(c.key)}'})">${T('فتح في الرادار','Open in Radar')}</button><button class="btn secondary" type="button" onclick="simulateInCapital('${esc(c.key)}',${a.lossPct},${a.limit})">${T('محاكاة في كابيتال','Simulate in Capital')}</button></div>`,{wide:true});
};

/* =============== 2. HIMA RADAR =============== */
function radarItems(){
  const rq=HIMA.sel.radarRequest&&H.byId('requests',HIMA.sel.radarRequest);
  const cand=rq&&calc.candidateFromRequest(rq);
  const base=calc.portfolio().filter(x=>!cand||x.id!==cand.id);
  return {rq,cand,items:cand?base.concat(cand):base,base};
}
H.registerPage('insurerRadar',{portal:'insurer',
 build(){return head(T('رادار تراكم المخاطر','Risk accumulation radar'),T('يكشف تجمّع الفعاليات المؤمّنة جغرافيًا وزمنيًا وبالمورد والبنية التحتية المشتركة، لمساعدتك على اكتشاف تركز المخاطر قبل قبول أخطار إضافية.','Detects insured events clustering by place, time, supplier and shared infrastructure, to spot risk concentration before accepting more risk.'),'HIMA RADAR')+`
  <div id="rdCand"></div><div id="rdTabs" class="hx-tabs"></div><p class="muted small hx-tabhint">${T('التجمع الجغرافي والزمني: فعاليات في المدينة والفترة نفسها. HIMA DNA: فعاليات تعتمد على المورد أو المزود أو البنية نفسها ولو في مدن مختلفة.','Geographic & time: events in the same city and period. HIMA DNA: events depending on the same supplier, vendor or infrastructure, even in different cities.')}</p><div id="rdDna" class="hide"></div><div id="rdGeo">
  <div class="card"><div class="grid"><div class="field span3"><label for="rdCity">${T('المدينة','City')}</label><select id="rdCity" onchange="radarFilter()"></select></div><div class="field span3"><label for="rdFrom">${T('من تاريخ','From')}</label><input id="rdFrom" type="date" onchange="radarFilter()"></div><div class="field span3"><label for="rdTo">${T('إلى تاريخ','To')}</label><input id="rdTo" type="date" onchange="radarFilter()"></div><div class="field span3"><label for="rdHaz">${T('نوع الخطر','Hazard type')}</label><select id="rdHaz" onchange="radarFilter()"><option value="all">${T('الكل','All')}</option>${Object.keys(D.HAZARDS).map(h=>`<option value="${h}">${esc(LBL.hazard(h))}</option>`).join('')}</select></div></div><button class="btn ghost" type="button" onclick="radarClear()">${T('مسح المرشحات','Clear filters')}</button></div>
  <div id="rdClusters"></div><div id="rdDetail"></div></div>
  ${ui.disclaimer(T('تمثيل بياني مبسط للتجمعات حسب المدينة والزمن؛ لا توجد خريطة جغرافية حية في هذه النسخة (تحتاج تكامل خرائط فعليًا). الأرقام تجريبية.','A simplified chart of clusters by city and time; there is no live geographic map in this version (it needs a real map integration). Figures are demo values.'))}`},
 refresh(){
  const {rq,cand,items}=radarItems();
  const cities=[...new Set(items.map(x=>x.city))];const f=HIMA.sel.rf||(HIMA.sel.rf={city:'all',from:'',to:'',hazard:'all'});
  if(rq&&cand&&!HIMA.sel._rqApplied){f.city=cand.city;f.from='';f.to='';f.hazard='all';HIMA.sel._rqApplied=rq.id}
  if(!rq)HIMA.sel._rqApplied=null;
  $('rdCity').innerHTML=`<option value="all">${T('كل المدن','All cities')}</option>`+cities.map(c=>`<option value="${esc(c)}">${esc(LBL.city(c))}</option>`).join('');
  $('rdCity').value=f.city;$('rdFrom').value=f.from;$('rdTo').value=f.to;$('rdHaz').value=f.hazard;
  $('rdCand').innerHTML=rq?`<div class="notice good"><b>${T('فحص تراكم لطلب','Accumulation check for request')} ${esc(rq.id)}</b> — ${esc(evName(H.byId('events',rq.eventId)))} (${fmtM(rq.limit)}). ${T('أُضيف الطلب إلى المحفظة افتراضيًا لمعاينة أثره على التركز.','The request was added hypothetically to the portfolio to preview its effect on concentration.')} <button class="btn ghost" type="button" onclick="radarDropRequest()">${T('إزالة الطلب من الفحص','Remove request from the check')}</button> <button class="btn secondary" type="button" onclick="hgo('insurerRequests',{insReq:'${rq.id}'})">${T('العودة إلى الطلب','Back to request')}</button></div>`:'';
  const cls=calc.clusters(items,f);
  if(!HIMA.sel.clusterKey||!cls.some(c=>c.key===HIMA.sel.clusterKey))HIMA.sel.clusterKey=(cls[0]||{}).key||null;
  const sel=cls.find(c=>c.key===HIMA.sel.clusterKey);
  $('rdClusters').innerHTML=`<div class="card"><h3>${T('التجمعات المكتشفة','Detected clusters')} (${cls.length})</h3>${cls.length?`<div class="hx-cluster-list">${cls.map(c=>{const sc=calc.scenario(c,{lossPct:S.defaultLossPct,limit:calc.internalLimit(c.city)});return `<button type="button" class="hx-cluster ${c.key===HIMA.sel.clusterKey?'on':''}" onclick="HIMA.sel.clusterKey='${esc(c.key)}';HIMA.sel.simKey=null;HIMA.refresh('insurerRadar')"><b>${esc(LBL.city(c.city))} · ${esc(H.rng(c.start,c.end))}</b><span>${c.count} ${T('فعاليات مترابطة','linked events')} · ${fmtM(c.limit)}</span><span>${T('الخطر المشترك','Shared hazard')}: ${esc(LBL.hazard(c.mainHazard))}</span><span class="pill ${sc.level==='breach'?'red':sc.level==='near'?'amber':'green'}">${sc.level==='breach'?T('يتجاوز حد التعرض','Exceeds limit'):sc.level==='near'?T('قريب من الحد','Near limit'):T('ضمن الحد','Within limit')}</span>${c.hasCandidate?`<span class="pill blue">${T('يتضمن طلبًا مفترضًا','Includes hypothetical request')}</span>`:''}</button>`}).join('')}</div>`:ui.empty(T('لا توجد تجمعات ضمن هذه المرشحات. جرّب توسيع الفترة أو إلغاء المرشحات.','No clusters match these filters. Try widening the period or clearing filters.'))}</div>`;
  $('rdDetail').innerHTML=sel?clusterDetail(sel):'';
  if(sel)runSimPreview();
  rdTabsRender();
 }});
window.radarFilter=function(){HIMA.sel.rf={city:$('rdCity').value,from:$('rdFrom').value,to:$('rdTo').value,hazard:$('rdHaz').value};HIMA.sel.clusterKey=null;HIMA.sel.simKey=null;H.refresh('insurerRadar')};
window.radarClear=function(){HIMA.sel.rf={city:'all',from:'',to:'',hazard:'all'};HIMA.sel.clusterKey=null;H.refresh('insurerRadar')};
window.radarDropRequest=function(){HIMA.sel.radarRequest=null;HIMA.sel._rqApplied=null;HIMA.sel.clusterKey=null;H.refresh('insurerRadar')};
function timeline(c){
  const a=Date.parse(c.start+'T00:00:00Z')-3*864e5,b=Date.parse(c.end+'T00:00:00Z')+3*864e5,span=b-a;
  return `<div class="hx-gantt" dir="ltr">${c.events.map(e=>{const l=(Date.parse(e.start+'T00:00:00Z')-a)/span*100,w=Math.max(3,(Date.parse(e.end+'T00:00:00Z')-Date.parse(e.start+'T00:00:00Z')+864e5)/span*100);return `<div class="hx-gantt-row"><span class="hx-gantt-label" dir="auto">${esc(e.name)}</span><span class="hx-gantt-track"><i class="${e.candidate?'cand':''}" style="left:${l}%;width:${Math.min(w,100-l)}%" title="${esc(H.rng(e.start,e.end))}">${fmtN(e.limit/1e6)}M</i></span></div>`}).join('')}<div class="hx-gantt-axis"><span>${esc(new Date(a).toISOString().slice(0,10))}</span><span>${esc(new Date(b).toISOString().slice(0,10))}</span></div></div>`;
}
function clusterDetail(c){
  const hz=c.hazards.map(([h,n])=>`<span class="hx-chip">${esc(LBL.hazard(h))} ×${n}</span>`).join('')||'—';
  const sup=c.suppliers.map(([h,n])=>`<span class="hx-chip">${esc(h)} ×${n}</span>`).join('')||'—',inf=c.infra.map(([h,n])=>`<span class="hx-chip">${esc(h)} ×${n}</span>`).join('')||'—';
  const key=c.key;if(HIMA.sel.simKey!==key){HIMA.sel.simKey=key;HIMA.sel.sim={hazard:c.mainHazard,lossPct:S.defaultLossPct,limit:calc.internalLimit(c.city)}}
  const s=HIMA.sel.sim;
  return `<div class="card"><h3>${T('تفاصيل التجمع','Cluster details')} — ${esc(LBL.city(c.city))}</h3>
   <div class="hx-kpis">${ui.kpi(T('الفعاليات المترابطة','Linked events'),c.count)}${ui.kpi(T('إجمالي حدود التغطية','Total coverage limits'),fmtM(c.limit))}${ui.kpi(T('المدينة','City'),esc(LBL.city(c.city)))}${ui.kpi(T('الفترة الزمنية','Period'),`<span class="sm">${esc(H.rng(c.start,c.end))}</span>`)}${ui.kpi(T('نوع الخطر المشترك','Shared hazard'),esc(LBL.hazard(c.mainHazard)))}</div>
   <h4>${T('تحليل العوامل المشتركة','Shared-factor analysis')}</h4><div class="hx-cols"><section><b>${T('أخطار مشتركة','Shared hazards')}</b><div>${hz}</div></section><section><b>${T('موردون مشتركون','Shared suppliers')}</b><div>${sup}</div><b>${T('بنية تحتية مشتركة','Shared infrastructure')}</b><div>${inf}</div></section></div>
   <h4>${T('الجدول الزمني للتجمع (تمثيل مبسط)','Cluster timeline (simplified)')}</h4>${timeline(c)}
   <h4>${T('محاكاة سيناريو خطر مشترك','Shared-hazard scenario simulation')}</h4>
   <div class="grid"><div class="field span4"><label for="smHaz">${T('الخطر المشترك','Shared hazard')}</label><select id="smHaz" onchange="runSimPreview()">${Object.keys(D.HAZARDS).map(h=>`<option value="${h}" ${h===s.hazard?'selected':''}>${esc(LBL.hazard(h))}</option>`).join('')}</select></div><div class="field span4"><label for="smLoss">${T('نسبة الخسارة المفترضة %','Assumed loss ratio %')}</label><input id="smLoss" type="number" min="0" max="100" step="1" value="${s.lossPct}" oninput="runSimPreview()"></div><div class="field span4"><label for="smLimit">${T('حد التعرض الداخلي (ريال)','Internal exposure limit (SAR)')}</label><input id="smLimit" type="number" min="0" step="1000000" value="${s.limit}" oninput="runSimPreview()"></div></div>
   <div id="smResult"></div>
   <div class="hx-actions"><button class="btn" type="button" onclick="runSimIssue()">${T('تشغيل المحاكاة وإصدار تنبيه عند التجاوز','Run simulation & raise alert if exceeded')}</button><button class="btn secondary" type="button" onclick="simulateInCapital('${esc(c.key)}')">${T('محاكاة في كابيتال','Simulate in Capital')}</button></div></div>`;
}
function simInputs(){return {hazard:$('smHaz').value,lossPct:Math.max(0,Math.min(100,num('smLoss')||0)),limit:Math.max(0,num('smLimit')||0)}}
window.runSimPreview=function(){
  const {items}=radarItems(),f=HIMA.sel.rf,c=calc.clusters(items,f).find(x=>x.key===HIMA.sel.clusterKey);if(!c||!$('smLoss'))return;
  const s=simInputs();HIMA.sel.sim=s;const r=calc.scenario(c,s);
  let before='';
  if(c.hasCandidate){const cand=c.events.find(e=>e.candidate);const b=Object.assign({},c,{limit:c.limit-cand.limit});const rb=calc.scenario(b,s);before=`<div class="notice"><b>${T('أثر الطلب المفترض','Effect of the hypothetical request')}:</b> ${T('قبل','before')} ${fmtM(rb.loss)} → ${T('بعد','after')} ${fmtM(r.loss)} (${T('حد','limit')} ${fmtM(s.limit)})</div>`}
  $('smResult').innerHTML=`<div class="hx-kpis">${ui.kpi(T('الخسارة المقدرة','Estimated loss'),fmtM(r.loss),fmtPct(s.lossPct)+' × '+fmtM(c.limit),r.level==='breach'?'red':'')}${ui.kpi(T('حد التعرض الداخلي','Internal exposure limit'),fmtM(s.limit))}${ui.kpi(T('الزيادة عن الحد','Excess over limit'),fmtM(r.excess),'',r.excess>0?'red':'green')}</div>${ui.stack([{label:T('ضمن الحد','Within limit'),value:Math.min(r.loss,s.limit),cls:'ok',text:fmtM(Math.min(r.loss,s.limit))},{label:T('زيادة عن الحد','Over the limit'),value:r.excess,cls:'bad',text:fmtM(r.excess)}])}${before}<div class="notice ${r.level==='breach'?'warn':r.level==='near'?'':'good'}"><b>${r.level==='breach'?T('تنبيه: تجاوز حد التعرض','Alert: exposure limit exceeded'):r.level==='near'?T('تنبيه استباقي: قريب من الحد','Early warning: close to limit'):T('ضمن الحد','Within limit')}</b><br>${esc(r.rec)}<br><small>${T('توصية استرشادية؛ القرار النهائي لشركة التأمين.','Indicative recommendation; the final decision rests with the insurer.')}</small></div>`;
};
window.runSimIssue=function(){
  runSimPreview();const {items}=radarItems(),c=calc.clusters(items,HIMA.sel.rf).find(x=>x.key===HIMA.sel.clusterKey),s=HIMA.sel.sim,r=calc.scenario(c,s);
  if(r.level==='ok')return H.toast(T('لا تجاوز لحد التعرض؛ لم يصدر تنبيه.','No breach; no alert raised.'));
  if(c.hasCandidate)return H.toast(T('الفحص يتضمن طلبًا مفترضًا؛ لا يصدر تنبيه دائم لمحفظة لم تتغير بعد.','The check includes a hypothetical request; no permanent alert is raised for an unchanged portfolio.'));
  const ok=calc.issueAlert(c,s.hazard,s.lossPct,s.limit);H.toast(ok?T('أُصدر تنبيه وسيظهر في HIMA CONTROL.','Alert raised; it now appears in HIMA CONTROL.'):T('التنبيه قائم مسبقًا في HIMA CONTROL.','The alert already exists in HIMA CONTROL.'),ok?'good':'');
};
window.simulateInCapital=function(key,lossPct,limit){
  const {items}=radarItems(),c=calc.clusters(items,HIMA.sel.rf||{}).find(x=>x.key===key)||calc.clusters(items).find(x=>x.key===key)||calc.clusters(calc.portfolio()).find(x=>x.key===key);if(!c)return;
  const s=HIMA.sel.sim&&HIMA.sel.simKey===key?HIMA.sel.sim:null;
  hgo('insurerCapital',{capitalDraft:{source:'radar',clusterKey:key,limit:c.limit,lossPct:lossPct!=null?lossPct:(s?s.lossPct:S.defaultLossPct),retentionPct:S.defaultRetentionPct,internalLimit:limit!=null?limit:(s?s.limit:calc.internalLimit(c.city)),parts:{city:c.city,count:c.count},events:c.events.map(e=>({id:e.id,name:e.name,limit:e.limit,candidate:!!e.candidate}))}});
};

/* =============== 3. HIMA CAPITAL =============== */
H.registerPage('insurerCapital',{portal:'insurer',
 build(){return head(T('حِمى كابيتال — محاكي الاحتفاظ وإعادة التأمين','HIMA CAPITAL — retention & reinsurance simulator'),T('قدّر أثر قبول خطر كبير على صافي خسارتك بعد إعادة التأمين. عدّل المدخلات وستتغير النتائج فورًا.','Estimate the effect of accepting a large risk on your net loss after reinsurance. Edit the inputs and results update instantly.'),'HIMA CAPITAL')+`
  <div id="cpSource"></div>
  <div class="grid"><div class="card span5"><h3>${T('المدخلات','Inputs')}</h3>
   <div class="field"><label for="cpLimit">${T('حدود التغطية (ريال)','Coverage limits (SAR)')}</label><input id="cpLimit" type="number" min="0" step="1000000" value="100000000" oninput="capCalc()"></div>
   <div class="field"><label for="cpLoss">${T('نسبة الخسارة المفترضة %','Assumed loss ratio %')}</label><input id="cpLoss" type="number" min="0" max="100" step="1" value="60" oninput="capCalc()"></div>
   <div class="field"><label for="cpRet">${T('نسبة احتفاظ شركة التأمين %','Insurer retention %')}</label><input id="cpRet" type="number" min="0" max="100" step="1" value="40" oninput="capCalc()"></div>
   <div class="field"><label for="cpRe">${T('نسبة حصة معيد التأمين % (ناتجة عن الحساب)','Reinsurer share % (computed)')}</label><input id="cpRe" type="text" readonly value="60%"></div>
   <div id="cpMsg" class="notice warn hide" role="alert"></div>
   <div class="hx-actions"><button class="btn ghost" type="button" onclick="capReset()">${T('إعادة الضبط','Reset')}</button><button class="btn secondary" type="button" onclick="showPage('insurerRadar')">${T('العودة إلى الرادار','Back to Radar')}</button></div></div>
  <div class="card span7"><h3>${T('النتائج','Results')}</h3><div id="cpOut"></div></div></div>
  <div class="card" id="dcCard"><h3>HIMA DECISION · ${T('بدائل معالجة الخطر','Risk-treatment alternatives')} ${demo()}</h3><p class="muted small">${T('تحوّل نتائج الرادار والمحاكاة أعلاه إلى بدائل عملية تقارن أثرها المالي. القرار النهائي للمكتتب، ولا تقبل المنصة الطلب أو ترفضه تلقائيًا.','Turns the Radar results and simulation above into practical alternatives with their financial effect. The final decision rests with the underwriter; the platform neither accepts nor rejects automatically.')}</p>
   <div class="grid"><div class="field span3"><label for="dcIl">${T('حد التعرض الداخلي (ريال)','Internal exposure limit (SAR)')}</label><input id="dcIl" type="number" min="0" step="1000000" oninput="dcCalc()"></div>
   <div class="field span3"><label for="dcCess">${T('نسبة إعادة التأمين المقترحة %','Proposed reinsurance cession %')}</label><input id="dcCess" type="number" min="0" max="100" step="1" oninput="dcCalc()"></div>
   <div class="field span3"><label for="dcCut">${T('تخفيض حدود التغطية %','Coverage-limit reduction %')}</label><input id="dcCut" type="number" min="0" max="100" step="1" oninput="dcCalc()"></div>
   <div class="field span3"><label for="dcMoveSel">${T('الفعالية المقترح تغيير موعدها','Event proposed to reschedule')}</label><select id="dcMoveSel" onchange="dcMovePick()"></select></div>
   <div class="field span4"><label for="dcMove">${T('حدود الفعالية المنقولة (ريال)','Limits of the rescheduled event (SAR)')}</label><input id="dcMove" type="number" min="0" step="1000000" oninput="dcCalc()"></div></div>
   <div id="dcMsg" class="notice warn hide" role="alert"></div><div id="dcOut"></div>
   <h4>${T('الإحالات المسجلة','Recorded referrals')}</h4><div id="dcRefs"></div></div>
  <div class="card"><h3>${T('المعادلات','Formulas')}</h3><ul class="hx-ul"><li>${T('إجمالي الخسارة = حدود التغطية × نسبة الخسارة','Total loss = coverage limits × loss ratio')}</li><li>${T('صافي حصة شركة التأمين = إجمالي الخسارة × نسبة الاحتفاظ','Insurer net share = total loss × retention')}</li><li>${T('حصة معيد التأمين = إجمالي الخسارة − صافي حصة الشركة','Reinsurer share = total loss − insurer net share')}</li></ul>${ui.disclaimer(T('محاكاة مبسطة لإعادة التأمين النسبية؛ لا تمثل احتساب الملاءة أو رأس المال الرقابي الفعلي، وتفترض إعادة تأمين نسبية بلا حدود أو استثناءات.','A simplified proportional-reinsurance simulation; it is not a solvency or regulatory capital calculation and assumes proportional reinsurance without limits or exclusions.'))}</div>`},
 refresh(){
  const d=HIMA.sel.capitalDraft;
  if(d&&!d.applied){$('cpLimit').value=Math.round(d.limit);$('cpLoss').value=d.lossPct;$('cpRet').value=d.retentionPct;d.applied=true;HIMA.sel.dcInit=false}
  if(!HIMA.sel.dcInit){dcInit();HIMA.sel.dcInit=true}
  const src=HIMA.sel.capitalDraft;
  $('cpSource').innerHTML=src?`<div class="notice good"><b>${src.source==='radar'?T('بيانات مرسلة من HIMA RADAR','Data passed from HIMA RADAR'):src.source==='dna'?T('بيانات مرسلة من HIMA DNA','Data passed from HIMA DNA'):T('بيانات طلب التأمين','Insurance request data')}:</b> ${esc(srcLabel(src))} — ${T('حدود التغطية','limits')} ${fmtM(src.limit)}. ${T('يمكنك تعديل أي مدخل.','You can edit any input.')} ${src.source==='radar'||src.source==='dna'?`<button class="btn secondary" type="button" onclick="HIMA.sel.rdTab='${src.source==='dna'?'dna':'geo'}';showPage('insurerRadar')">${T('العودة إلى الرادار','Back to Radar')}</button>`:`<button class="btn secondary" type="button" onclick="hgo('insurerRequests',{insReq:'${src.requestId}'})">${T('العودة إلى الطلب','Back to request')}</button>`} <button class="btn ghost" type="button" onclick="HIMA.sel.capitalDraft=null;capReset()">${T('مسح البيانات المرسلة','Clear passed data')}</button></div>`:'';
  capCalc();renderRefs();
  if(HIMA.sel.focusDecision){HIMA.sel.focusDecision=false;setTimeout(()=>{const c=$('dcCard');if(c)c.scrollIntoView({behavior:'smooth',block:'start'})},50)}
 }});
const srcLabel=d=>d.parts?(d.parts.dnaType?`DNA · ${calc.dnaFactorLabel(d.parts.dnaType)} ${d.parts.factorId} · ${d.parts.count} ${T('فعاليات','events')}`:`${LBL.city(d.parts.city)} · ${d.parts.count} ${T('فعاليات','events')}`):(d.label||'');
window.capCalc=function(){
  const limit=num('cpLimit'),loss=num('cpLoss'),ret=num('cpRet'),m=$('cpMsg');
  const bad=!(limit>=0)||!(loss>=0&&loss<=100)||!(ret>=0&&ret<=100)||$('cpLimit').value===''||$('cpLoss').value===''||$('cpRet').value==='';
  if(bad){m.className='notice warn';m.textContent=T('أدخل حدودًا ≥ 0 ونسبتين بين 0 و100.','Enter limits ≥ 0 and two percentages between 0 and 100.');dcCalc();return}
  m.className='notice warn hide';
  const r=calc.capital({limit,lossPct:loss,retentionPct:ret});$('cpRe').value=fmtPct(r.reSharePct);
  const il=HIMA.sel.capitalDraft&&HIMA.sel.capitalDraft.internalLimit;
  $('cpOut').innerHTML=`<div class="hx-kpis">${ui.kpi(T('إجمالي الخسارة','Total loss'),fmtM(r.total),'',r.total>0?'red':'')}${ui.kpi(T('صافي حصة شركة التأمين','Insurer net share'),fmtM(r.net),fmtPct(ret),'')}${ui.kpi(T('حصة معيد التأمين','Reinsurer share'),fmtM(r.re),fmtPct(r.reSharePct),'')}</div>
   <h4>${T('توزيع إجمالي الخسارة','Split of total loss')}</h4>${ui.stack([{label:T('صافي شركة التأمين','Insurer net'),value:r.net,cls:'ok',text:fmtM(r.net)},{label:T('معيد التأمين','Reinsurer'),value:r.re,cls:'re',text:fmtM(r.re)}])}
   <h4>${T('الخسارة مقابل حدود التغطية','Loss vs coverage limits')}</h4><div class="hx-donut-row">${ui.donut(loss,fmtPct(loss))}<p class="muted">${T('الخسارة','Loss')} ${fmtM(r.total)} ${T('من أصل','of')} ${fmtM(limit)}</p></div>
   ${il?`<div class="notice ${r.net>il?'warn':'good'}"><b>${T('مقارنة بحد التعرض الداخلي من الرادار','Comparison with the Radar internal exposure limit')} (${fmtM(il)}):</b> ${T('إجمالي الخسارة','gross loss')} ${fmtM(r.total)} ${r.total>il?T('يتجاوز الحد','exceeds the limit'):T('ضمن الحد','is within the limit')}${T('، وصافي حصتك','; your net share is')} ${fmtM(r.net)} ${r.net>il?T('ما زال فوق الحد.','still above the limit.'):T('ضمن الحد بعد إعادة التأمين.','within the limit after reinsurance.')}</div>`:''}`;
  dcCalc();
};
window.capReset=function(){$('cpLimit').value=100000000;$('cpLoss').value=60;$('cpRet').value=40;dcInit();HIMA.sel.dcInit=true;capCalc()};

/* =============== 4. HIMA INDEX =============== */
H.registerPage('insurerIndex',{portal:'insurer',
 build(){return head(T('مؤشر الفجوة التأمينية','Insurance gap index'),T('يقيس الفجوة بين القيمة المعرضة والقابلة للتأمين وما تغطيه الوثائق فعليًا، وفق منهجية ونطاق موحدين.','Measures the gap between insurable exposed value and what policies actually cover, under one methodology and scope.'),'HIMA INDEX')+`
  <div class="notice"><b>${T('نطاق البيانات','Data scope')}:</b> ${T('عينة قطاعية افتراضية مستقلة عن محفظة الرادار والفعاليات المسجلة؛ لكل منهما نطاق حساب مستقل. وليست رقمًا وطنيًا فعليًا ولا بيانات رسمية.','A hypothetical sector sample, independent of the Radar portfolio and the registered events; each has its own calculation scope. It is not an actual national figure nor official data.')}</div>
  <div id="ixTabs" class="hx-tabs"></div><p class="muted small hx-tabhint">${T('مؤشر الفجوة: حجم المخاطر غير المغطاة في القطاع. Product Lab: فرص منتجات أولية مستخرجة من الحالات غير المغطاة.','Gap index: how much sector risk is uncovered. Product Lab: preliminary product opportunities drawn from uncovered cases.')}</p><div id="plOut" class="hide"></div><div id="ixGap">
  <div class="card"><div class="grid"><div class="field span4"><label for="ixPeriod">${T('الفترة','Period')}</label><select id="ixPeriod" onchange="ixFilter()"><option value="all">${T('كل الفترات','All periods')}</option><option value="2026-H1">2026 H1</option><option value="2026-H2">2026 H2</option></select></div><div class="field span4"><label for="ixRegion">${T('المنطقة','Region')}</label><select id="ixRegion" onchange="ixFilter()"><option value="all">${T('كل المناطق','All regions')}</option>${['الرياض','مكة المكرمة','المنطقة الشرقية','عسير'].map(r=>`<option value="${r}">${esc(LBL.region(r))}</option>`).join('')}</select></div><div class="field span4"><label for="ixHaz">${T('نوع الخطر','Hazard')}</label><select id="ixHaz" onchange="ixFilter()"><option value="all">${T('الكل','All')}</option>${Object.keys(D.HAZARDS).filter(h=>h!=='supplier').map(h=>`<option value="${h}">${esc(LBL.hazard(h))}</option>`).join('')}</select></div></div></div>
  <div id="ixOut"></div>
  <div class="card"><h3>${T('المنهجية','Methodology')}</h3><ol class="hx-ul"><li>${T('القيمة القابلة للتأمين = قيمة الخطر المعرضة في الفعاليات ضمن النطاق.','Insurable value = exposed risk value of the in-scope events.')}</li><li>${T('القيمة المغطاة الفعلية = حدود الوثائق الاسمية − الاستثناءات − الازدواج في الحساب. لا تُعد حدود الوثائق وحدها دليلًا على تغطية كامل الخطر.','Effective covered value = nominal policy limits − exclusions − double-counting. Policy limits alone are not proof that the whole risk is covered.')}</li><li>${T('القيمة غير المغطاة = القابلة للتأمين − المغطاة الفعلية.','Uncovered value = insurable − effective covered.')}</li><li><b>${T('نسبة الفجوة = (غير المغطاة ÷ القابلة للتأمين) × 100','Gap % = (uncovered ÷ insurable) × 100')}</b></li></ol>${ui.disclaimer(T('تحتاج النسخة الفعلية إلى منهجية قياس معتمدة وبيانات كافية ومتجانسة من مصادر مصرح لها.','A real version needs an approved measurement methodology and sufficient, consistent data from authorised sources.'))}</div></div>`},
 refresh(){
  const f=HIMA.sel.ix||(HIMA.sel.ix={period:'all',region:'all',hazard:'all'});$('ixPeriod').value=f.period;$('ixRegion').value=f.region;$('ixHaz').value=f.hazard;
  const r=calc.index(f),M=1e6;
  const byCov={};r.rows.forEach(x=>{const c=byCov[x.coverageType]=byCov[x.coverageType]||{ins:0,eff:0,nom:0};c.ins+=x.insurable;c.eff+=x.effective;c.nom+=x.nominal});
  $('ixOut').innerHTML=`<div class="hx-kpis">${ui.kpi(T('القيمة المعرضة والقابلة للتأمين','Exposed & insurable value'),fmtM(r.insurable))}${ui.kpi(T('القيمة المغطاة','Covered value'),fmtM(r.covered),'','green')}${ui.kpi(T('القيمة غير المغطاة','Uncovered value'),fmtM(r.uncovered),'','red')}${ui.kpi(T('نسبة الفجوة التأمينية','Insurance gap'),fmtPct(r.gapPct),'',r.gapPct>50?'red':'amber')}</div>
   <div class="card"><h3>${T('الجزء المغطى وغير المغطى','Covered vs uncovered')}</h3>${r.insurable?ui.stack([{label:T('مغطى','Covered'),value:r.covered,cls:'ok',text:fmtM(r.covered)},{label:T('غير مغطى','Uncovered'),value:r.uncovered,cls:'gap',text:fmtM(r.uncovered)}]):ui.empty(T('لا بيانات ضمن هذه المرشحات.','No data for these filters.'))}
   <p class="muted small">${T('حدود الوثائق الاسمية','Nominal policy limits')}: ${fmtM(r.nominal)} − ${T('استثناءات','exclusions')} ${fmtM(r.excl)} − ${T('ازدواج','duplication')} ${fmtM(r.dup)} = ${fmtM(r.covered)}</p></div>
   <div class="card"><h3>${T('حسب نوع التغطية','By coverage type')}</h3>${ui.table([T('نوع التغطية','Coverage type'),T('القابلة للتأمين','Insurable'),T('المغطاة','Covered'),T('غير المغطاة','Uncovered'),T('الفجوة','Gap')],Object.entries(byCov).map(([c,v])=>`<tr><td>${esc(LBL.cover(c))}</td><td>${fmtM(v.ins*M)}</td><td>${fmtM(v.eff*M)}</td><td>${fmtM(Math.max(0,v.ins-v.eff)*M)}</td><td>${fmtPct(Math.max(0,v.ins-v.eff)/v.ins*100)}</td></tr>`))}</div>
   <div class="card"><h3>${T('تفصيل حسب الفعالية والتغطية','Detail by event and coverage')}</h3>${ui.table([T('الفعالية النموذجية','Model event'),T('التغطية','Cover'),T('المنطقة','Region'),T('الفترة','Period'),T('القابلة للتأمين','Insurable'),T('حدود اسمية','Nominal limits'),T('استثناءات','Exclusions'),T('ازدواج','Duplication'),T('مغطاة فعليًا','Effective covered'),T('الفجوة','Gap')],r.rows.map(x=>`<tr><td>${esc(H.state.lang==='en'?x.eventLabelEn:x.eventLabel)}</td><td>${esc(LBL.cover(x.coverageType))}</td><td>${esc(LBL.region(x.region))}</td><td>${esc(x.period)}</td><td>${fmtM(x.insurable*M)}</td><td>${fmtM(x.nominal*M)}</td><td>−${fmtM(x.exclAdj*M)}</td><td>−${fmtM(x.dupAdj*M)}</td><td>${fmtM(x.effective*M)}</td><td>${fmtPct(Math.max(0,x.insurable-x.effective)/x.insurable*100)}</td></tr>`))}</div>`;
  ixTabsRender();
 }});
window.ixFilter=function(){HIMA.sel.ix={period:$('ixPeriod').value,region:$('ixRegion').value,hazard:$('ixHaz').value};H.refresh('insurerIndex')};

/* =============== 5. HIMA INTELLIGENCE =============== */
H.registerPage('insurerIntelligence',{portal:'insurer',
 build(){return head(T('قاعدة الذكاء التأميني','Insurance intelligence base'),T('قاعدة معرفية تجريبية للحوادث والمطالبات المغلقة تحوّل البيانات إلى مؤشرات وتوصيات قابلة للتفسير.','A demo knowledge base of closed incidents and claims turning data into explainable indicators and recommendations.'),'HIMA INTELLIGENCE')+`
  <div class="notice warn"><b>${T('شفافية المنهجية','Methodology transparency')}:</b> ${T('التحليلات هنا قواعد حسابية بسيطة على بيانات تجريبية؛ لا يوجد نموذج ذكاء اصطناعي مدرّب أو تعلم آلي فعلي.','Analytics here are simple calculation rules on demo data; there is no trained AI model or actual machine learning.')}</div>
  <div class="card"><div class="field"><label for="inTypeF">${T('نوع الفعالية','Event type')}</label><select id="inTypeF" onchange="HIMA.sel.intType=this.value;HIMA.refresh('insurerIntelligence')"></select></div></div>
  <div id="inOut"></div>`},
 refresh(){
  const t=HIMA.sel.intType||'all';$('inTypeF').innerHTML=ui.typeOptions(t,true);
  const a=calc.intel(t),tot=a.n||1;
  const stages=[[T('جمع البيانات','Data collection'),`${a.n} ${T('حادثًا ومطالبة مغلقة','closed incidents/claims')}`],[T('توحيد البيانات','Data harmonisation'),`${T('تصنيف الأخطار إلى','Hazards classed into')} ${a.causes.length} ${T('أسباب؛ سجلات ناقصة تحتاج معالجة','causes; incomplete records to fix')}: ${a.incomplete}`],[T('التحليل','Analysis'),`${T('تكرار وشدة وأسباب الخسائر','Loss frequency, severity and causes')}`],[T('دعم القرار','Decision support'),`${a.gaps.length} ${T('فجوات منتج،','product gaps,')} ${a.emerging.length} ${T('مخاطر ناشئة','emerging risks')}`],[T('تحديث النماذج','Model refresh'),`${T('آخر إغلاق حادث','Last closed incident')}: ${esc(a.last)}`]];
  $('inOut').innerHTML=`<div class="hx-steps">${stages.map((s,i)=>`<div class="hx-step"><span>${i+1}</span><b>${s[0]}</b><small>${s[1]}</small></div>`).join('')}</div>
  <div class="hx-kpis">${ui.kpi(T('حوادث ومطالبات مغلقة','Closed incidents / claims'),a.n)}${ui.kpi(T('إجمالي الخسائر','Total losses'),fmtSAR(a.totalLoss))}${ui.kpi(T('متوسط شدة الخسارة','Average severity'),fmtSAR(a.avgSeverity))}</div>
  <div class="grid"><div class="card span6"><h3>${T('أكثر أسباب الخسائر تكرارًا','Most frequent loss causes')}</h3>${ui.bars(a.causes.slice(0,6).map(c=>({label:LBL.cause(c.cause),pct:c.n/tot*100,text:`${c.n} · ${fmtPct(c.n/tot*100)}`})))}</div>
   <div class="card span6"><h3>${T('متوسط الشدة حسب نوع الفعالية','Average severity by event type')}</h3>${(()=>{const rows=Object.entries(a.byType).map(([k,v])=>({k,avg:v.loss/v.n,n:v.n}));const mx=Math.max(...rows.map(r=>r.avg),1);return ui.bars(rows.sort((x,y)=>y.avg-x.avg).map(r=>({label:LBL.type(r.k),pct:r.avg/mx*100,text:fmtSAR(r.avg)+' ('+r.n+')'})))})()}</div>
   <div class="card span6"><h3>${T('أسباب المطالبات','Claim reasons')}</h3>${ui.bars([[T('خطر مغطى (دُفعت)','Covered peril (paid)'),a.reasons.covered_peril],[T('تغطية جزئية','Partial cover'),a.reasons.partial],[T('استثناء / غير مغطى','Exclusion / not covered'),a.reasons.excluded_or_uncovered],[T('رفض بقرار المراجع','Rejected by reviewer'),a.reasons.rejected_by_insurer]].map(([l,v])=>({label:l,pct:v/Math.max(1,a.reasons.covered_peril+a.reasons.partial+a.reasons.excluded_or_uncovered+a.reasons.rejected_by_insurer)*100,text:String(v)})))}</div>
   <div class="card span6"><h3>${T('مؤشرات كفاية التسعير','Pricing adequacy indicators')}</h3>${a.priceRows.length?ui.table([T('النوع','Type'),T('الأقساط','Premiums'),T('الخسائر المدفوعة','Paid losses'),T('نسبة الخسارة','Loss ratio'),T('المؤشر','Indicator')],a.priceRows.map(r=>`<tr><td>${esc(LBL.type(r.type))}</td><td>${fmtSAR(r.premium)}</td><td>${fmtSAR(r.paid)}</td><td>${fmtPct(r.lr)}</td><td>${r.verdict==='review'?`<span class="pill red">${T('قد يحتاج مراجعة تسعير','May need repricing')}</span>`:r.verdict==='high'?`<span class="pill blue">${T('قد يكون السعر مرتفعًا','May be over-priced')}</span>`:`<span class="pill green">${T('كاف مبدئيًا','Adequate (initially)')}</span>`}</td></tr>`)):ui.empty(T('لا بيانات.','No data.'))}<p class="muted small">${T('قاعدة: أكثر من 65% يحتاج مراجعة، وأقل من 30% قد يكون مرتفعًا.','Rule: above 65% needs review, below 30% may be high.')}</p></div>
   <div class="card span6"><h3>${T('المخاطر الناشئة','Emerging risks')}</h3>${a.emerging.length?ui.table([T('السبب','Cause'),T('آخر 12 شهرًا','Last 12 months'),T('12 شهرًا قبلها','Prior 12 months')],a.emerging.map(e=>`<tr><td>${esc(LBL.cause(e.cause))}</td><td><b>${e.recent}</b></td><td>${e.prior}</td></tr>`)):ui.empty(T('لا مخاطر ناشئة ظاهرة.','No emerging risks visible.'))}<p class="muted small">${T('قاعدة: تكرار آخر 12 شهرًا ≥ 2 وأكبر من ضعف ونصف الفترة السابقة.','Rule: last-12-month count ≥ 2 and at least 1.5× the prior period.')}</p></div>
   <div class="card span6"><h3>${T('الفجوات في المنتجات التأمينية','Insurance product gaps')}</h3>${a.gaps.length?ui.table([T('السبب','Cause'),T('حالات','Cases'),T('غير مغطاة/جزئية','Not/partly covered'),T('الحصة','Share')],a.gaps.map(g=>`<tr><td>${esc(LBL.cause(g.cause))}</td><td>${g.n}</td><td>${g.notCov}</td><td>${fmtPct(g.share)}</td></tr>`)):ui.empty(T('لا فجوات واضحة.','No clear gaps.'))}<p class="muted small">${T('قاعدة: 25% فأكثر من حالات السبب غير مغطاة أو جزئية (حالتان على الأقل).','Rule: 25%+ of a cause’s cases uncovered or partial (at least 2 cases).')}</p></div></div>
  <div class="card"><h3>${T('توصيات وقائية استرشادية','Indicative preventive recommendations')}</h3><ul class="hx-ul">${a.causes.slice(0,3).map(c=>`<li><b>${esc(LBL.cause(c.cause))}:</b> ${esc(calc.recommendation(c.cause))}</li>`).join('')}</ul></div>
  <div class="card"><h3>${T('الحوادث والمطالبات المغلقة','Closed incidents & claims')}</h3>${ui.table([T('الرقم','ID'),T('نوع الفعالية','Event type'),T('السبب','Cause'),T('قيمة الخسارة','Loss'),T('حالة التغطية','Coverage'),T('التاريخ','Date')],a.inc.slice().sort((x,y)=>y.date.localeCompare(x.date)).slice(0,15).map(i=>`<tr><td>${esc(i.id)}</td><td>${esc(LBL.type(i.eventType))}</td><td>${esc(LBL.cause(i.cause))}</td><td>${fmtSAR(i.loss)}</td><td>${pill(i.coverageStatus)}</td><td>${esc(i.date)}</td></tr>`))}<p class="muted small">${T('تظهر هنا أيضًا الحوادث التي تُغلق بقرار مطالبة في بوابة شركة التأمين.','Incidents closed by a claim decision in the insurer portal also appear here.')}</p></div>
  ${ui.disclaimer(T('بيانات تجريبية. مشاركة البيانات بين الشركات مشروطة بالأساس النظامي والاتفاقيات والصلاحيات المناسبة.','Demo data. Sharing data between companies requires the proper legal basis, agreements and permissions.'))}`;
 }});


/* =============== HIMA DNA (inside RADAR) =============== */
const dnaF=()=>HIMA.sel.df||(HIMA.sel.df={factor:'all',cross:false,city:'all'});
const lvPill=l=>`<span class="pill ${calc.levelClass(l)}">${esc(calc.levelLabel(l))}</span>`;
window.rdTab=function(k){HIMA.sel.rdTab=k;H.refresh('insurerRadar')};
function rdTabsRender(){
  const tab=HIMA.sel.rdTab||'geo';
  $('rdTabs').innerHTML=[['geo',T('التجمع الجغرافي والزمني','Geographic & time accumulation')],['dna','HIMA DNA · '+T('الترابط عبر المدن','cross-city links')]].map(([k,l])=>`<button type="button" class="hx-tab ${tab===k?'on':''}" onclick="rdTab('${k}')">${l}</button>`).join('');
  $('rdGeo').classList.toggle('hide',tab!=='geo');$('rdDna').classList.toggle('hide',tab!=='dna');
  if(tab==='dna')renderDna();
}
function renderDna(){
  const {items}=radarItems(),f=dnaF(),all=calc.dna(items,{}),list=calc.dna(items,f);
  const cities=[...new Set(items.map(x=>x.city))];
  if(!HIMA.sel.dnaKey||!list.some(s=>s.key===HIMA.sel.dnaKey))HIMA.sel.dnaKey=(list[0]||{}).key||null;
  const sel=list.find(s=>s.key===HIMA.sel.dnaKey);
  const uniq=new Map();all.forEach(s=>s.events.forEach(e=>uniq.set(e.id,e)));
  const exp=[...uniq.values()].reduce((a,e)=>a+e.limit,0),cross=all.filter(s=>s.crossCity);
  $('rdDna').innerHTML=`<div class="notice"><b>HIMA DNA:</b> ${T('يكشف الاعتمادات المشتركة بين الفعاليات (مورد حرج، مزود تقني، بنية تحتية) حتى لو كانت في مدن مختلفة؛ المدينة ليست شرط ارتباط. يُعد الارتباط قائمًا عند اشتراك العامل نفسه وتقارب الفترات (فجوة لا تتجاوز '+S.dnaWindowDays+' أيام).','Detects shared dependencies between events (critical supplier, technology vendor, infrastructure) even across different cities; city is not a condition. A link exists when the same factor is shared and periods are close (gap of at most '+S.dnaWindowDays+' days).')}</div>
  <div class="hx-kpis">${ui.kpi(T('روابط DNA المكتشفة','DNA links found'),all.length)}${ui.kpi(T('روابط عابرة للمدن','Cross-city links'),cross.length,'',cross.length?'amber':'')}${ui.kpi(T('فعاليات مرتبطة','Linked events'),uniq.size)}${ui.kpi(T('تعرض الفعاليات المرتبطة','Exposure of linked events'),fmtM(exp),T('كل فعالية تُحسب مرة واحدة','each event counted once'))}</div>
  <div class="card"><div class="grid"><div class="field span4"><label for="dnFactor">${T('نوع العامل المشترك','Shared factor')}</label><select id="dnFactor" onchange="dnaFilter()"><option value="all">${T('الكل','All')}</option>${calc.dnaFactors.map(t=>`<option value="${t}" ${f.factor===t?'selected':''}>${esc(calc.dnaFactorLabel(t))}</option>`).join('')}</select></div>
   <div class="field span4"><label for="dnCity">${T('تتضمن المدينة','Includes city')}</label><select id="dnCity" onchange="dnaFilter()"><option value="all">${T('كل المدن','All cities')}</option>${cities.map(c=>`<option value="${esc(c)}" ${f.city===c?'selected':''}>${esc(LBL.city(c))}</option>`).join('')}</select></div>
   <div class="field span4"><label for="dnCross">${T('عرض الروابط','Show links')}</label><select id="dnCross" onchange="dnaFilter()"><option value="0" ${!f.cross?'selected':''}>${T('كل الروابط','All links')}</option><option value="1" ${f.cross?'selected':''}>${T('العابرة للمدن فقط','Cross-city only')}</option></select></div></div></div>
  <div class="card"><h3>${T('روابط الاعتماد المشترك','Shared-dependency links')} (${list.length})</h3>${list.length?`<div class="hx-cluster-list">${list.map(s=>`<button type="button" class="hx-cluster ${s.key===HIMA.sel.dnaKey?'on':''}" onclick="HIMA.sel.dnaKey='${esc(s.key)}';HIMA.sel.dnaSim=null;HIMA.refresh('insurerRadar')"><b>${esc(calc.dnaFactorLabel(s.type))} · ${esc(s.factorId)}</b><span>${s.count} ${T('فعاليات','events')} · ${fmtM(s.limit)}</span><span>${s.cities.map(c=>esc(LBL.city(c))).join(' · ')}</span><span>${lvPill(s.level)} ${s.crossCity?`<span class="pill blue">${T('عابر للمدن','Cross-city')}</span>`:''} ${s.hasCandidate?`<span class="pill blue">${T('يتضمن طلبًا مفترضًا','Includes hypothetical request')}</span>`:''}</span></button>`).join('')}</div>`:ui.empty(T('لا توجد روابط ضمن هذه المرشحات.','No links match these filters.'))}</div>
  <div id="dnaDetail">${sel?dnaDetail(sel):''}</div>`;
  if(sel)dnaRun();
}
window.dnaFilter=function(){HIMA.sel.df={factor:$('dnFactor').value,city:$('dnCity').value,cross:$('dnCross').value==='1'};HIMA.sel.dnaKey=null;H.refresh('insurerRadar')};
function dnaDetail(st){
  if(!HIMA.sel.dnaSim||HIMA.sel.dnaSim.key!==st.key)HIMA.sel.dnaSim={key:st.key,lossPct:S.defaultLossPct,limit:S.dnaInternalLimit};
  const s=HIMA.sel.dnaSim;
  const mark=(e,t)=>e[t]&&e[t]===st.factorId&&st.type===t?`<b class="hx-hit">${esc(e[t])}</b>`:esc(e[t]||'—');
  const also=st.also.map(a=>`<span class="hx-chip">${esc(calc.dnaFactorLabel(a.type))}: ${a.ids.map(([i,n])=>esc(i)+' ×'+n).join(', ')}</span>`).join('')||'—';
  return `<div class="card"><h3>${T('لماذا ارتبطت هذه الفعاليات؟','Why are these events linked?')}</h3>
   <div class="notice ${st.level==='high'?'warn':''}"><b>${esc(calc.dnaFactorLabel(st.type))}: ${esc(st.factorId)}</b><br>${esc(calc.dnaReason(st))}</div>
   <div class="hx-kpis">${ui.kpi(T('الفعاليات المرتبطة','Linked events'),st.count)}${ui.kpi(T('المدن','Cities'),st.cities.length,st.cities.map(c=>LBL.city(c)).join(' · '))}${ui.kpi(T('إجمالي التعرض المالي المرتبط','Linked financial exposure'),fmtM(st.limit),T('مجموع حدود التغطية','sum of coverage limits'))}${ui.kpi(T('الفترة','Period'),`<span class="sm">${esc(H.rng(st.start,st.end))}</span>`)}</div>
   <h4>${T('عوامل مشتركة داعمة','Corroborating shared factors')}</h4><div>${also}</div>
   <h4>${T('الفعاليات في هذا الرابط','Events in this link')}</h4>${ui.table([T('الفعالية','Event'),T('المدينة','City'),T('التاريخ','Date'),T('حد التغطية','Limit'),T('المورد','Supplier'),T('المزود التقني','Tech vendor'),T('البنية التحتية','Infrastructure')],st.events.map(e=>`<tr><td><b>${esc(e.name)}</b>${e.candidate?` <span class="pill blue">${T('طلب مفترض','hypothetical')}</span>`:''}</td><td>${esc(LBL.city(e.city))}</td><td>${esc(H.rng(e.start,e.end))}</td><td>${fmtM(e.limit)}</td><td>${mark(e,'supplier')}</td><td>${mark(e,'techVendor')}</td><td>${mark(e,'infra')}</td></tr>`))}
   <h4>${T('الجدول الزمني','Timeline')}</h4>${timeline({events:st.events,start:st.start,end:st.end})}
   <h4>${T('أثر تعطل العامل المشترك','Impact of a shared-factor failure')}</h4>
   <div class="grid"><div class="field span6"><label for="dnLoss">${T('نسبة الخسارة المفترضة %','Assumed loss ratio %')}</label><input id="dnLoss" type="number" min="0" max="100" step="1" value="${s.lossPct}" oninput="dnaRun()"></div><div class="field span6"><label for="dnLimit">${T('حد التعرض الداخلي لهذا النوع من الروابط (ريال)','Internal exposure limit for such links (SAR)')}</label><input id="dnLimit" type="number" min="0" step="1000000" value="${s.limit}" oninput="dnaRun()"></div></div>
   <div id="dnaResult"></div>
   <div class="hx-actions"><button class="btn" type="button" onclick="simulateDnaInCapital('${esc(st.key)}')">${T('محاكاة في كابيتال','Simulate in Capital')}</button><button class="btn secondary" type="button" onclick="simulateDnaInCapital('${esc(st.key)}',true)">${T('مقارنة بدائل القرار (HIMA Decision)','Compare treatment options (HIMA Decision)')}</button></div></div>`;
}
window.dnaRun=function(){
  if(!$('dnLoss'))return;const {items}=radarItems(),st=calc.dna(items,{}).find(x=>x.key===HIMA.sel.dnaKey);if(!st)return;
  const s={key:st.key,lossPct:Math.max(0,Math.min(100,num('dnLoss')||0)),limit:Math.max(0,num('dnLimit')||0)};HIMA.sel.dnaSim=s;
  const sc=calc.scenario(st,s),lv=sc.level==='breach'?'high':sc.level==='near'?'medium':'low';
  const extra=st.crossCity?T(' بما أن الارتباط عابر للمدن، يُنصح أيضًا بمراجعة بديل للعامل المشترك أو خطة استمرارية لدى المنظمين.',' Because the link crosses cities, also consider a backup for the shared factor or continuity plans with the organizers.'):'';
  $('dnaResult').innerHTML=`<div class="hx-kpis">${ui.kpi(T('الخسارة المقدرة عند تعطل العامل','Estimated loss if the factor fails'),fmtM(sc.loss),fmtPct(s.lossPct)+' × '+fmtM(st.limit),sc.level==='breach'?'red':'')}${ui.kpi(T('حد التعرض الداخلي','Internal exposure limit'),fmtM(s.limit))}${ui.kpi(T('الزيادة عن الحد','Excess over limit'),fmtM(sc.excess),'',sc.excess>0?'red':'green')}${ui.kpi(T('مستوى الخطر','Risk level'),esc(calc.levelLabel(lv)),'',calc.levelClass(lv))}</div>
   ${ui.stack([{label:T('ضمن الحد','Within limit'),value:Math.min(sc.loss,s.limit),cls:'ok',text:fmtM(Math.min(sc.loss,s.limit))},{label:T('زيادة عن الحد','Over the limit'),value:sc.excess,cls:'bad',text:fmtM(sc.excess)}])}
   <div class="notice ${sc.level==='breach'?'warn':sc.level==='near'?'':'good'}">${esc(sc.rec)}${esc(extra)}<br><small>${T('توصية استرشادية؛ القرار النهائي للمكتتب ولا يصدر النظام قبولًا أو رفضًا.','Indicative recommendation; the final decision rests with the underwriter and the platform issues no acceptance or rejection.')}</small></div>`;
};
window.simulateDnaInCapital=function(key,focus){
  const {items}=radarItems(),st=calc.dna(items,{}).find(x=>x.key===key);if(!st)return;
  const s=HIMA.sel.dnaSim&&HIMA.sel.dnaSim.key===key?HIMA.sel.dnaSim:{lossPct:S.defaultLossPct,limit:S.dnaInternalLimit};
  hgo('insurerCapital',{capitalDraft:{source:'dna',clusterKey:key,limit:st.limit,lossPct:s.lossPct,retentionPct:S.defaultRetentionPct,internalLimit:s.limit,parts:{dnaType:st.type,factorId:st.factorId,count:st.count},events:st.events.map(e=>({id:e.id,name:e.name,limit:e.limit,candidate:!!e.candidate}))},focusDecision:!!focus});
};

/* =============== HIMA DECISION (inside CAPITAL) =============== */
H.refer=function(kind,title,summary,data){
  const r=Object.assign({id:H.nextId('referrals','REF',3),kind,title,summary,createdAt:H.today(),status:'under_review'},data||{});
  H.coll('referrals').push(r);H.save();return r;
};
const OPT=id=>({accept:T('قبول دون تعديل (بلا إعادة تأمين إضافية)','Accept as is (no additional reinsurance)'),reinsure:T('إعادة تأمين جزء من الخطر','Reinsure part of the risk'),cut:T('تعديل حدود التغطية (تخفيض)','Adjust coverage limits (reduce)'),move:T('تغيير موعد الفعالية (إخراجها من التجمع)','Reschedule an event (take it out of the cluster)')}[id]);
function dcInit(){
  const d=HIMA.sel.capitalDraft,L=num('cpLimit'),lp=num('cpLoss'),ret=num('cpRet');
  const il=d&&d.internalLimit!=null?d.internalLimit:S.internalLimits.default;
  $('dcIl').value=Math.round(il);$('dcCess').value=Math.max(0,100-(ret||0));
  const cut=calc.neededCut(L,lp,il);$('dcCut').value=cut||20;
  const evs=(d&&d.events)||[];
  $('dcMoveSel').innerHTML=`<option value="">${T('— إدخال يدوي —','— manual entry —')}</option>`+evs.map(e=>`<option value="${e.limit}">${esc(e.name)} (${fmtM(e.limit)})${e.candidate?' · '+T('طلب مفترض','hypothetical'):''}</option>`).join('');
  const pick=evs.find(e=>e.candidate)||evs.slice().sort((a,b)=>b.limit-a.limit)[0];
  if(pick){$('dcMoveSel').value=String(pick.limit);$('dcMove').value=Math.round(pick.limit)}else{$('dcMove').value=Math.round(L*0.25)}
}
window.dcMovePick=function(){const v=$('dcMoveSel').value;if(v!=='')$('dcMove').value=v;dcCalc()};
window.dcCalc=function(){
  if(!$('dcOut'))return;
  const L=num('cpLimit'),lp=num('cpLoss'),il=num('dcIl'),cess=num('dcCess'),cut=num('dcCut'),mv=num('dcMove'),m=$('dcMsg');
  const bad=!(L>=0)||!(lp>=0&&lp<=100)||!(il>=0)||!(cess>=0&&cess<=100)||!(cut>=0&&cut<=100)||!(mv>=0)||['dcIl','dcCess','dcCut','dcMove'].some(i=>$(i).value==='');
  if(bad){m.className='notice warn';m.textContent=T('أكمل حدود التغطية ونسبة الخسارة أعلاه، ثم أدخل قيمًا صحيحة (النسب بين 0 و100، والمبالغ ≥ 0).','Complete the limits and loss ratio above, then enter valid values (percentages 0–100, amounts ≥ 0).');$('dcOut').innerHTML='';return}
  m.className='notice warn hide';
  const r=calc.decision({limit:L,lossPct:lp,internalLimit:il,cessionPct:cess,cutPct:cut,moveLimit:mv});HIMA.sel.dcLast={r,L,lp,il,cess,cut,mv};
  const labels={accept:OPT('accept'),reinsure:`${OPT('reinsure')} (${fmtPct(cess)})`,cut:`${OPT('cut')} ${fmtPct(cut)}`,move:`${OPT('move')} — ${fmtM(Math.min(mv,L))}`};
  const mx=Math.max(...r.options.map(o=>o.net),1);
  $('dcOut').innerHTML=`<div class="hx-kpis">${ui.kpi(T('صافي الخسارة دون تعديل','Net loss unchanged'),fmtM(r.base),'',r.base>il?'red':'')}${ui.kpi(T('حد التعرض الداخلي','Internal exposure limit'),fmtM(il))}${ui.kpi(T('أقل صافي خسارة (استرشادي)','Lowest net loss (indicative)'),r.tie?'—':fmtM(r.options.find(o=>o.id===r.bestId).net),r.tie?T('البدائل متساوية','options are equal'):labels[r.bestId],'green')}</div>
   <h4>${T('صافي الخسارة لكل بديل','Net loss per option')}</h4>${ui.bars(r.options.map(o=>({label:labels[o.id],pct:o.net/mx*100,text:fmtM(o.net)})))}
   ${ui.table([T('البديل','Option'),T('الحدود بعد البديل','Limits after option'),T('إجمالي الخسارة','Gross loss'),T('صافي حصة شركة التأمين','Insurer net share'),T('حصة معيد التأمين','Reinsurer share'),T('الزيادة عن الحد الداخلي','Excess over internal limit'),T('التغير مقابل الأساس','Change vs unchanged'),''],r.options.map(o=>`<tr class="${o.id===r.bestId&&!r.tie?'hx-best':''}"><td><b>${labels[o.id]}</b>${o.id===r.bestId&&!r.tie?`<br><span class="pill green">${T('الأقل صافي خسارة','Lowest net loss')}</span>`:''}</td><td>${fmtM(o.limit)}</td><td>${fmtM(o.gross)}</td><td>${fmtM(o.net)}</td><td>${fmtM(o.re)}</td><td>${o.excess>0?`<span class="pill red">${fmtM(o.excess)}</span>`:`<span class="pill green">${T('ضمن الحد','within limit')}</span>`}</td><td>${o.id==='accept'?'—':(o.delta<0?'−':'+')+fmtM(Math.abs(o.delta))+' ('+fmtPct(Math.abs(o.savePct))+')'}</td><td><button class="btn secondary" type="button" onclick="dcRefer('${o.id}')">${T('إحالة للمراجعة','Refer for review')}</button></td></tr>`))}
   <div class="notice warn"><b>${T('غير داخلة في المحاكاة الحالية','Not included in the current simulation')}:</b> ${T('تكلفة إعادة التأمين، وتغيّر الأقساط (بعد تخفيض الحدود أو نقل الفعالية)، وتكاليف تغيير الموعد. تقارن الأرقام الخسارة فقط، ولا تعبّر عن الربحية الصافية لأي بديل.','Reinsurance cost, premium changes (after reducing limits or moving the event) and rescheduling costs. The figures compare loss only and do not express the net profitability of any option.')}</div>
   <div class="notice"><b>${T('الافتراضات','Assumptions')}:</b> ${T('«قبول دون تعديل» يعني احتفاظ كامل بلا إعادة تأمين إضافية؛ إعادة التأمين نسبية؛ تخفيض الحدود والنقل يخفضان الحدود المعرضة نسبيًا. لا تدخل تكلفة إعادة التأمين ولا تغير الأقساط ولا تكاليف تغيير الموعد في الحساب.','"Accept as is" means full retention with no additional reinsurance; reinsurance is proportional; limit reduction and rescheduling reduce exposed limits proportionally. Reinsurance cost, premium changes and rescheduling costs are not included.')}<br><small>${T('هذه مقارنة استرشادية؛ القرار النهائي للمكتتب، ولا تقبل المنصة الطلب أو ترفضه تلقائيًا.','This is an indicative comparison; the final decision rests with the underwriter and the platform neither accepts nor rejects automatically.')}</small></div>`;
};
window.dcRefer=function(id){
  const x=HIMA.sel.dcLast;if(!x)return;const o=x.r.options.find(v=>v.id===id);if(!o)return;
  const d=HIMA.sel.capitalDraft;
  const lbl={accept:OPT('accept'),reinsure:`${OPT('reinsure')} (${fmtPct(x.cess)})`,cut:`${OPT('cut')} ${fmtPct(x.cut)}`,move:`${OPT('move')}`}[id];
  H.refer('decision',lbl,'',{optionId:id,net:o.net,re:o.re,gross:o.gross,limit:x.L,lossPct:x.lp,internalLimit:x.il,cessionPct:x.cess,cutPct:x.cut,moveLimit:Math.min(x.mv,x.L),parts:d&&d.parts?d.parts:null});
  H.toast(T('أُحيل البديل للمراجعة. لم يُتخذ أي قرار تلقائي.','Option referred for review. No automatic decision was made.'),'good');renderRefs();
};
const refTitle=r=>r.kind==='decision'?({accept:OPT('accept'),reinsure:`${OPT('reinsure')} (${fmtPct(r.cessionPct)})`,cut:`${OPT('cut')} ${fmtPct(r.cutPct)}`,move:`${OPT('move')} — ${fmtM(r.moveLimit)}`}[r.optionId]||r.title):evName(H.byId('events',r.eventId));
const refSummary=r=>r.kind==='decision'?`${r.parts?srcLabel({parts:r.parts})+' — ':''}${T('صافي','net')} ${fmtM(r.net)} / ${T('معيد','reinsurer')} ${fmtM(r.re)} / ${T('حدود','limits')} ${fmtM(r.limit)} / ${T('نسبة الخسارة','loss ratio')} ${fmtPct(r.lossPct)}`:`${T('تعويض','indemnity')} ${fmtSAR(r.indemnity)} ${T('مقابل إنقاذ','vs rescue')} ${fmtSAR((r.cost||0)+(r.residual||0))} · ${T('الفرق','difference')} ${fmtSAR(r.indemnity-(r.cost||0)-(r.residual||0))}`;
function renderRefs(){
  const el=$('dcRefs');if(!el)return;const list=H.coll('referrals').filter(r=>r.kind==='decision').slice().reverse();
  el.innerHTML=list.length?ui.table([T('الرقم','ID'),T('البديل المُحال','Referred option'),T('التفاصيل','Details'),T('التاريخ','Date'),T('الحالة','Status'),''],list.map(r=>`<tr><td>${esc(r.id)}</td><td>${esc(refTitle(r))}</td><td><small>${esc(refSummary(r))}</small></td><td>${esc(r.createdAt)}</td><td><span class="pill amber">${T('بانتظار قرار المكتتب','Awaiting underwriter decision')}</span></td><td><button class="btn ghost" type="button" onclick="refDelete('${r.id}')">${T('حذف','Delete')}</button></td></tr>`)):ui.empty(T('لا توجد إحالات بعد.','No referrals yet.'));
}
window.refDelete=function(id){H.db.referrals=H.coll('referrals').filter(r=>r.id!==id);H.save();renderRefs();if($('rsRefs'))rescueRender()};

/* =============== HIMA RESCUE (inside CONTROL) =============== */
const rsSt=()=>HIMA.sel.rs||(HIMA.sel.rs={eventId:null,proposalId:null,vals:null});
function rsLoadDefaults(eventId,over){
  const d=calc.rescueDefaults(eventId),s=rsSt();s.eventId=eventId;
  s.vals=d?Object.assign({indemnity:d.indemnity,cost:d.rescueCost,residual:d.residual,covered:d.covered},over||{}):null;
}
function rescueRender(){
  const el=$('ctRescue');if(!el)return;const s=rsSt();
  const pols=db().policies.filter(p=>H.policyStatus(p)==='active'&&H.byId('events',p.eventId));
  const evIds=[...new Set(pols.map(p=>p.eventId))];
  if(!s.eventId||!evIds.includes(s.eventId)){rsLoadDefaults(evIds[0]||null);s.proposalId=null}
  if(s.eventId&&!s.vals)rsLoadDefaults(s.eventId);
  const props=H.coll('rescues').slice().reverse();
  const stl=x=>x==='submitted'?`<span class="pill amber">${T('جديد','New')}</span>`:x==='under_review'?`<span class="pill blue">${T('قيد المراجعة','Under review')}</span>`:`<span class="pill green">${T('تمت المراجعة','Reviewed')}</span>`;
  const v=s.vals||{indemnity:0,cost:0,residual:0};
  el.innerHTML=`<h3>HIMA RESCUE · ${T('مقارنة تكلفة إنقاذ الفعالية بتعويض الإلغاء','Event rescue cost vs cancellation indemnity')} ${demo()}</h3>
   <p class="muted small">${T('تقارن تكلفة إجراء الإنقاذ والخسائر المتبقية بالتعويض المتوقع لو أُلغيت الفعالية. توصية استرشادية فقط؛ لا قرار تلقائي بدل شركة التأمين أو المنظّم.','Compares the cost of a rescue action plus residual losses with the expected indemnity if the event is cancelled. Indicative only; no automatic decision on behalf of the insurer or organizer.')}</p>
   ${props.length?`<h4>${T('مقترحات الإنقاذ الواردة من المنظّمين','Rescue proposals received from organizers')}</h4>${ui.table([T('الرقم','ID'),T('الفعالية','Event'),T('الإجراء المقترح','Proposed action'),T('التكلفة','Cost'),T('الحالة','Status'),''],props.map(p=>{const e=H.byId('events',p.eventId);return `<tr><td>${esc(p.id)}</td><td>${esc(evName(e))}</td><td><small>${esc(p.action)}</small></td><td>${fmtSAR(p.cost)}</td><td>${stl(p.status)}</td><td><button class="btn secondary" type="button" onclick="rsLoad('${p.id}')">${T('فتح في المقارنة','Open in comparison')}</button></td></tr>`}))}`:''}
   ${evIds.length?`<div class="grid"><div class="field span6"><label for="rsEvent">${T('الفعالية المؤمّنة','Insured event')}</label><select id="rsEvent" onchange="rsPick(this.value)">${evIds.map(id=>`<option value="${id}" ${id===s.eventId?'selected':''}>${esc(evName(H.byId('events',id)))}</option>`).join('')}</select></div>
    <div class="field span6"><label for="rsInd">${T('التعويض المتوقع عند الإلغاء (ريال)','Expected indemnity if cancelled (SAR)')}</label><input id="rsInd" type="number" min="0" step="1000" value="${v.indemnity}" oninput="rsCalc()"></div>
    <div class="field span6"><label for="rsCost">${T('تكلفة إجراء الإنقاذ (ريال)','Rescue action cost (SAR)')}</label><input id="rsCost" type="number" min="0" step="1000" value="${v.cost}" oninput="rsCalc()"></div>
    <div class="field span6"><label for="rsRes">${T('الخسائر المتبقية المتوقع تغطيتها (ريال)','Residual losses expected to be covered (SAR)')}</label><input id="rsRes" type="number" min="0" step="1000" value="${v.residual}" oninput="rsCalc()"></div></div>
    <div id="rsMsg" class="notice warn hide" role="alert"></div><div id="rsOut"></div>
    <div class="field"><label for="rsNote">${T('ملاحظة المراجعة (اختيارية، تُرسل للمنظّم)','Review note (optional, sent to the organizer)')}</label><textarea id="rsNote" rows="2"></textarea></div>
    <div class="hx-actions"><button class="btn" type="button" onclick="rsRefer()">${T('حفظ المقارنة وإحالتها للمراجعة','Save comparison & refer for review')}</button>${s.proposalId?`<button class="btn secondary" type="button" onclick="rsReply()">${T('إرسال ملاحظة المراجعة للمنظّم','Send review note to organizer')}</button>`:''}</div>
    <div id="rsRefs"></div>`:ui.empty(T('لا توجد فعاليات مؤمّنة سارية للمقارنة.','No in-force insured events to compare.'))}`;
  if(evIds.length){rsCalc();rsRefsRender()}
}
function rsRefsRender(){
  const list=H.coll('referrals').filter(r=>r.kind==='rescue').slice().reverse();
  $('rsRefs').innerHTML=list.length?`<h4>${T('مقارنات Rescue المُحالة','Referred Rescue comparisons')}</h4>`+ui.table([T('الرقم','ID'),T('الفعالية','Event'),T('الخلاصة','Summary'),T('التاريخ','Date'),''],list.map(r=>`<tr><td>${esc(r.id)}</td><td>${esc(refTitle(r))}</td><td><small>${esc(refSummary(r))}</small></td><td>${esc(r.createdAt)}</td><td><button class="btn ghost" type="button" onclick="refDelete('${r.id}')">${T('حذف','Delete')}</button></td></tr>`)):'';
}
window.rsPick=function(id){rsLoadDefaults(id);rsSt().proposalId=null;rescueRender()};
window.rsLoad=function(pid){
  const p=H.byId('rescues',pid);if(!p)return;const d=calc.rescueDefaults(p.eventId);
  if(!d)return H.toast(T('لا توجد وثيقة سارية لهذه الفعالية.','No in-force policy for this event.'));
  rsLoadDefaults(p.eventId,{cost:p.cost,residual:p.residual});rsSt().proposalId=pid;if(p.status==='submitted'){p.status='under_review';H.save()}
  rescueRender();$('ctRescueWrap').open=true;$('ctRescueWrap').scrollIntoView({behavior:'smooth',block:'start'});
};
window.rsCalc=function(){
  if(!$('rsOut'))return;const s=rsSt(),m=$('rsMsg');
  const I=num('rsInd'),C=num('rsCost'),R=num('rsRes');
  const bad=!(I>=0)||!(C>=0)||!(R>=0)||['rsInd','rsCost','rsRes'].some(i=>$(i).value==='');
  if(bad){m.className='notice warn';m.textContent=T('أدخل مبالغ صحيحة (≥ 0).','Enter valid amounts (≥ 0).');$('rsOut').innerHTML='';return}
  m.className='notice warn hide';s.vals=Object.assign(s.vals||{},{indemnity:I,cost:C,residual:R});
  const r=calc.rescue({indemnity:I,rescueCost:C,residual:R}),d=calc.rescueDefaults(s.eventId);HIMA.sel.rsLast={r,eventId:s.eventId};
  const rec=r.indemnity<=0?T('لا تعويض متوقع عند الإلغاء في الافتراضات الحالية؛ لا مقارنة ذات معنى.','No indemnity is expected on cancellation under the current assumptions; the comparison is not meaningful.')
   :r.best==='rescue'?T(`وفق الافتراضات، الإنقاذ أقل تكلفة على شركة التأمين بنحو ${fmtSAR(r.saving)} (${fmtPct(r.reductionPct)} من التعويض المتوقع).`,`Under the assumptions, rescue costs the insurer less by about ${fmtSAR(r.saving)} (${fmtPct(r.reductionPct)} of the expected indemnity).`)
   :r.best==='cancel'?T(`وفق الافتراضات، التعويض عند الإلغاء أقل تكلفة؛ مسار الإنقاذ أعلى بنحو ${fmtSAR(-r.saving)}.`,`Under the assumptions, the cancellation indemnity costs less; the rescue path is higher by about ${fmtSAR(-r.saving)}.`)
   :T('الخياران متساويان في التكلفة وفق الافتراضات.','Both options cost the same under the assumptions.');
  const mx=Math.max(r.indemnity,r.total,1);
  $('rsOut').innerHTML=`${d&&!d.covered?`<div class="notice warn">${T('وثيقة هذه الفعالية لا تتضمن تغطية الإلغاء؛ لذا بدأ التعويض المتوقع من صفر. عدّل المبلغ يدويًا إن كانت التكاليف غير المستردة مغطاة.','This event’s policy has no cancellation cover, so the expected indemnity starts at zero. Edit it manually if non-recoverable costs are covered.')}</div>`:''}
   <div class="hx-kpis">${ui.kpi(T('التعويض المتوقع عند الإلغاء','Expected indemnity on cancellation'),fmtSAR(r.indemnity))}${ui.kpi(T('تكلفة الإنقاذ + الخسائر المتبقية','Rescue cost + residual losses'),fmtSAR(r.total),fmtSAR(r.cost)+' + '+fmtSAR(r.residual))}${ui.kpi(T('الفرق المالي بين الخيارين','Financial difference'),fmtSAR(Math.abs(r.saving)),r.saving>=0?T('وفر محتمل بالإنقاذ','potential saving with rescue'):T('زيادة بالإنقاذ','extra cost with rescue'),r.saving>=0?'green':'red')}${ui.kpi(T('نسبة الخفض','Reduction'),fmtPct(r.reductionPct))}</div>
   ${ui.bars([{label:T('الإلغاء — التعويض المتوقع','Cancel — expected indemnity'),pct:r.indemnity/mx*100,text:fmtSAR(r.indemnity)},{label:T('الإنقاذ — التكلفة + المتبقي','Rescue — cost + residual'),pct:r.total/mx*100,text:fmtSAR(r.total)}])}
   <div class="notice ${r.best==='rescue'&&r.indemnity>0?'good':''}"><b>${T('توصية استرشادية','Indicative recommendation')}:</b> ${esc(rec)}</div>
   <div class="notice"><b>${T('الافتراضات','Assumptions')}:</b> ${T(`التعويض الافتراضي = ${S.rescueIndemnityPct}% من أقل قيمة بين حد الوثيقة وقيمة التعرض/الميزانية عند وجود تغطية إلغاء؛ تكلفة الإنقاذ ${S.rescueCostPct}% والمتبقي ${S.rescueResidualPct}% من التعويض ما لم يقدّم المنظّم أرقامه. الوفر = التعويض − (التكلفة + المتبقي). التمويل مرهون بشروط الوثيقة وموافقة الشركة.`,`Default indemnity = ${S.rescueIndemnityPct}% of the lower of the policy limit and exposure/budget when cancellation cover exists; rescue cost ${S.rescueCostPct}% and residual ${S.rescueResidualPct}% of it unless the organizer supplies figures. Saving = indemnity − (cost + residual). Funding is subject to policy terms and insurer approval.`)}<br><small>${T('أرقام افتراضية للتجربة، وليست قرار تعويض.','Demo figures, not a claims decision.')}</small></div>`;
};
window.rsRefer=function(){
  const x=HIMA.sel.rsLast;if(!x)return;const e=H.byId('events',x.eventId),r=x.r;
  H.refer('rescue',evName(e),'',{eventId:x.eventId,indemnity:r.indemnity,cost:r.cost,residual:r.residual});
  H.toast(T('حُفظت المقارنة وأُحيلت للمراجعة؛ لم يُتخذ قرار تلقائي.','Comparison saved and referred; no automatic decision was made.'),'good');rsRefsRender();
};
window.rsReply=function(){
  const s=rsSt(),p=H.byId('rescues',s.proposalId);if(!p)return;
  p.status='reviewed';p.note=($('rsNote').value||'').trim()||T('تمت مراجعة المقترح؛ يُرجى التنسيق مع شركة التأمين.','The proposal was reviewed; please coordinate with the insurer.');p.reviewedAt=H.today();H.save();s.proposalId=null;
  H.toast(T('أُرسلت ملاحظة المراجعة إلى المنظّم.','Review note sent to the organizer.'),'good');rescueRender();
};

/* =============== HIMA PRODUCT LAB (inside INDEX) =============== */
window.ixTab=function(k){HIMA.sel.ixTab=k;H.refresh('insurerIndex')};
function ixTabsRender(){
  const tab=HIMA.sel.ixTab||'gap';
  $('ixTabs').innerHTML=[['gap',T('مؤشر الفجوة','Gap index')],['lab','HIMA Product Lab · '+T('فرص تطوير المنتجات','product opportunities')]].map(([k,l])=>`<button type="button" class="hx-tab ${tab===k?'on':''}" onclick="ixTab('${k}')">${l}</button>`).join('');
  $('ixGap').classList.toggle('hide',tab!=='gap');$('plOut').classList.toggle('hide',tab!=='lab');
  if(tab==='lab')renderLab();
}
function renderLab(){
  const t=HIMA.sel.plType||'all',f=HIMA.sel.ix||{},lab=calc.productLab(t),rs=calc.indexReasons(f),studies=H.coll('studies');
  const totAff=lab.opps.reduce((a,o)=>a+o.affected,0),totLoss=lab.opps.reduce((a,o)=>a+o.uncoveredLoss,0);
  const why=r=>{const m=Math.max(r.short,r.excl,r.dup);return m<=0?'—':m===r.short?T('حدود الوثائق أقل من القيمة المعرضة','Policy limits below exposed value'):m===r.excl?T('استثناءات','Exclusions'):T('ازدواج في الحساب','Double counting')};
  $('plOut').innerHTML=`<div class="notice warn"><b>${T('فرص أولية للدراسة','Preliminary opportunities for study')}:</b> ${T('المقترحات التالية مستخرجة بقواعد حسابية من الحوادث المغلقة وعينة الفجوة التجريبية. هي ليست منتجات معتمدة ولا تضمن قابليتها للتأمين، وتحتاج إلى دراسة فنية واكتوارية واعتماد شركة التأمين.','The proposals below are derived by calculation rules from closed incidents and the demo gap sample. They are not approved products, insurability is not guaranteed, and they need technical and actuarial study and insurer approval.')}</div>
  <div class="card"><div class="field"><label for="plType">${T('نوع الفعالية (من سجل الحوادث)','Event type (from incident register)')}</label><select id="plType" onchange="HIMA.sel.plType=this.value;HIMA.refresh('insurerIndex')">${ui.typeOptions(t,true)}</select></div></div>
  <div class="hx-kpis">${ui.kpi(T('حوادث محللة','Incidents analysed'),lab.total)}${ui.kpi(T('فرص مقترحة','Opportunities'),lab.opps.length)}${ui.kpi(T('حالات غير مغطاة أو جزئية','Uncovered / partial cases'),totAff)}${ui.kpi(T('خسائر غير مغطاة','Uncovered losses'),fmtSAR(totLoss),'','red')}</div>
  <div class="card"><h3>${T('الفرص المقترحة مرتبة بعدد الحالات المتأثرة','Proposed opportunities ranked by affected cases')}</h3>${lab.opps.length?lab.opps.map((o,i)=>{const added=studies.some(s=>s.cause===o.cause);return `<div class="hx-mini-card"><b>${i+1}. ${esc(T(o.product[0],o.product[1]))}</b>
   <span><b>${T('الفجوة التي يعالجها','Gap addressed')}:</b> ${esc(LBL.cause(o.cause))} — ${o.affected} ${T('من','of')} ${o.cases} ${T('حالات غير مغطاة أو بتغطية جزئية','cases uncovered or partially covered')} (${fmtPct(o.share)})${T('؛',';')} ${T('غير مغطاة','not covered')} ${o.notCov} (${T('استثناء أو خطر خارج الوثيقة','exclusion or peril outside the policy')}) · ${T('جزئية','partial')} ${o.partial} (${T('حد أو تحمل لا يغطي كامل الخسارة','limit or deductible not covering the full loss')})</span>
   <span><b>${T('المخاطر التي يغطيها','Risks covered')}:</b> ${esc(T(o.risk[0],o.risk[1]))}</span>
   <span><b>${T('الفئة المستهدفة','Target segment')}:</b> ${o.targets.map(([ty,n])=>`<span class="hx-chip">${esc(LBL.type(ty))} ×${n}</span>`).join(' ')}</span>
   <span><b>${T('الخسائر غير المغطاة','Uncovered losses')}:</b> ${fmtSAR(o.uncoveredLoss)}</span>
   <span class="hx-actions"><button class="btn ${added?'ghost':''}" type="button" ${added?'disabled':''} onclick="plAdd('${o.cause}')">${added?T('أُضيف للدراسة','Added to study'):T('إضافة إلى قائمة الدراسة','Add to study list')}</button><button class="btn secondary" type="button" onclick="HIMA.sel.intType='${t}';showPage('insurerIntelligence')">${T('عرض الحالات في Intelligence','View cases in Intelligence')}</button></span><span class="pill amber">${T('فرصة أولية — تحتاج دراسة واعتماد','Preliminary — needs study & approval')}</span></div>`}).join(''):ui.empty(T('لا فجوات متكررة تستوفي القاعدة ضمن هذا النوع.','No recurring gaps meet the rule for this type.'))}<p class="muted small">${T('قاعدة الاستخراج: سبب متكرر بحالتين فأكثر ونسبة غير مغطاة أو جزئية 25% فأكثر (وهي القاعدة نفسها في HIMA Intelligence).','Extraction rule: a recurring cause with 2+ cases and 25%+ uncovered or partial (the same rule as HIMA Intelligence).')}</p></div>
  <div class="card"><h3>${T('أسباب عدم التغطية في عينة الفجوة (HIMA Index)','Why cover falls short in the gap sample (HIMA Index)')}</h3>${ui.table([T('نوع التغطية','Coverage type'),T('نسبة الفجوة','Gap'),T('نقص الحدود','Limit shortfall'),T('الاستثناءات','Exclusions'),T('الازدواج','Duplication'),T('السبب الأبرز','Main reason')],rs.map(r=>`<tr><td>${esc(LBL.cover(r.type))}</td><td>${fmtPct(r.gap)}</td><td>${fmtM(r.short*1e6)}</td><td>${fmtM(r.excl*1e6)}</td><td>${fmtM(r.dup*1e6)}</td><td>${esc(why(r))}</td></tr>`))}<p class="muted small">${T('تتبع هذه الأرقام مرشحات تبويب الفجوة (الفترة والمنطقة والخطر).','These figures follow the gap tab filters (period, region and hazard).')}</p></div>
  <div class="card"><h3>${T('قائمة الدراسة','Study list')} (${studies.length})</h3>${studies.length?ui.table([T('الرقم','ID'),T('المنتج المقترح','Proposed product'),T('الفجوة','Gap'),T('أُضيف','Added'),T('الحالة','Status'),''],studies.map(s=>`<tr><td>${esc(s.id)}</td><td>${esc(T(s.nameAr,s.nameEn))}</td><td>${esc(LBL.cause(s.cause))}</td><td>${esc(s.addedAt)}</td><td><span class="pill blue">${T('قيد الدراسة','Under study')}</span></td><td><button class="btn ghost" type="button" onclick="plRemove('${s.id}')">${T('إزالة','Remove')}</button></td></tr>`)):ui.empty(T('لم تُضف فرص بعد.','No opportunities added yet.'))}</div>
  ${ui.disclaimer(T('بيانات تجريبية. المختبر يقترح فرصًا للدراسة ولا يصدر منتجات ولا يعتمدها ولا يضمن قابليتها للتأمين.','Demo data. The lab proposes opportunities for study; it does not issue or approve products nor guarantee insurability.'))}`;
}
window.plAdd=function(cause){
  const o=calc.productLab(HIMA.sel.plType||'all').opps.find(x=>x.cause===cause);if(!o)return;
  H.coll('studies').push({id:H.nextId('studies','STD',3),cause,nameAr:o.product[0],nameEn:o.product[1],addedAt:H.today(),status:'study'});H.save();
  H.toast(T('أُضيفت الفرصة إلى قائمة الدراسة.','Opportunity added to the study list.'),'good');renderLab();
};
window.plRemove=function(id){H.db.studies=H.coll('studies').filter(s=>s.id!==id);H.save();renderLab()};

/* =============== ORGANIZER: my indicators (Radar / Index / Intelligence for own events) + Rescue proposals =============== */
const mine=()=>db().events.filter(e=>e.owner==='me');
const needCovers=e=>{
  const r=[['cancellation',T('أي فعالية معرضة للإلغاء','Any event can be cancelled')],['civil_liability',T('مسؤولية مدنية تجاه الحضور والغير','Civil liability to audience members and third parties')]];
  if(e.mode==='outdoor')r.push(['weather',T('موقع خارجي معرّض للطقس','Outdoor venue exposed to weather')]);
  if((Number(e.crowd)||0)>=3||(Number(e.attendance)||0)>=5000)r.push(['injuries',T('ازدحام أو حضور كبير','Large crowd / attendance')]);
  if(e.type==='gaming')r.push(['cyber',T('نوع الفعالية يعتمد على أنظمة رقمية','Event type relies on digital systems')]);
  if(['exhibition','concert','festival','gaming'].includes(e.type))r.push(['equipment',T('معدات وتجهيزات تشغيلية','Operating equipment and fit-out')]);
  if((Number(e.budget)||0)>=5e6)r.push(['property_damage',T('ميزانية مرتفعة وتجهيزات مادية','High budget and physical fit-out')]);
  return r;
};
function myAlerts(){
  const out=[],t=H.today(),d0=Date.parse(t+'T00:00:00Z'),ev=mine().filter(e=>e.end>=t);
  ev.forEach(e=>{
    const inDays=Math.round((Date.parse(e.start+'T00:00:00Z')-d0)/864e5);
    if(e.mode==='outdoor'&&inDays<=60)out.push({ev:e,kind:'weather',txt:T('فعالية خارجية خلال 60 يومًا: راجع توقعات الطقس وجهّز موقعًا بديلًا وخطة إخلاء مبكر.','Outdoor event within 60 days: review weather forecasts and prepare a backup venue and an early-evacuation plan.')});
    const rs=calc.riskScore(e);if(rs.level==='high')out.push({ev:e,kind:'risk',txt:T('مؤشر المخاطر الاسترشادي مرتفع: راجع ملف المخاطر وعالج العوامل الظاهرة فيه.','The indicative risk score is high: review the risk file and address the factors listed.')});
    ev.filter(o=>o.id!==e.id&&o.id>e.id).forEach(o=>{
      const gap=Math.max(0,Math.max(Date.parse(e.start+'T00:00:00Z'),Date.parse(o.start+'T00:00:00Z'))-Math.min(Date.parse(e.end+'T00:00:00Z'),Date.parse(o.end+'T00:00:00Z')))/864e5;
      if(gap>S.dnaWindowDays)return;
      calc.dnaFactors.forEach(f=>{if(e[f]&&e[f]===o[f])out.push({ev:e,kind:'shared',txt:T(`تشترك مع فعاليتك «${evName(o)}» في ${calc.dnaFactorLabel(f)} (${e[f]}) خلال فترة متقاربة؛ ضع خطة بديلة للعامل المشترك.`,`It shares a ${calc.dnaFactorLabel(f)} (${e[f]}) with your event “${evName(o)}” in a close period; prepare a backup for the shared factor.`)})});
    });
  });
  return out;
}
H.registerPage('organizerInsights',{portal:'organizer',
 build(){return ui.head('organizer',T('مؤشراتي وتوصياتي','My indicators & recommendations'),T('تنبيهات فعالياتك فقط، وفجوات تغطيتها، وتوصيات وقائية حسب نوعها، وطلب إنقاذ لفعالية مؤمّنة. لا تظهر هنا بيانات محفظة شركة التأمين.','Alerts for your own events only, their coverage gaps, preventive recommendations by type and rescue requests for insured events. No insurer portfolio data is shown.'),`<div class="hx-tags">${demo()}</div>`)+`
  <div class="card"><h3>${T('تنبيهات فعالياتي (Radar)','My event alerts (Radar)')}</h3><div id="miAlerts"></div></div>
  <div class="card"><h3>${T('فجوة التغطية لفعالياتي (Index)','Coverage gap of my events (Index)')}</h3><div id="miGap"></div></div>
  <div class="card"><h3>${T('توصيات وقائية حسب نوع الفعالية (Intelligence)','Preventive recommendations by event type (Intelligence)')}</h3><div id="miRec"></div></div>
  <div class="card"><h3>${T('إنقاذ فعالية مؤمّنة (Rescue)','Rescue an insured event (Rescue)')}</h3><div id="miRescue"></div></div>
  ${ui.disclaimer(T('مؤشرات استرشادية على بيانات تجريبية. قرارات التغطية والتعويض من اختصاص شركة التأمين.','Indicative figures on demo data. Coverage and indemnity decisions rest with the insurer.'))}`},
 refresh(){
  const al=myAlerts();
  $('miAlerts').innerHTML=al.length?al.map(a=>`<div class="hx-alert ${a.kind==='weather'||a.kind==='risk'?'near':''}"><span data-hima-icon="alertTriangle"></span><span><b>${esc(evName(a.ev))}</b><small>${esc(a.txt)}</small></span></div>`).join(''):ui.empty(T('لا تنبيهات لفعالياتك الآن.','No alerts for your events right now.'));
  const ev=mine().filter(e=>e.end>=H.today());
  $('miGap').innerHTML=ev.length?ev.map(e=>{
    const need=needCovers(e),have=new Set();db().policies.filter(p=>p.eventId===e.id&&H.policyStatus(p)==='active').forEach(p=>p.coverages.forEach(c=>have.add(c)));
    const miss=need.filter(([c])=>!have.has(c)),gap=need.length?miss.length/need.length*100:0;
    return `<div class="hx-mini-card"><b>${esc(evName(e))}</b><span>${T('الفجوة','Gap')}: <b>${fmtPct(gap)}</b> — ${need.length-miss.length} ${T('من','of')} ${need.length} ${T('تغطيات مطلوبة مغطاة بوثيقة سارية','needed covers are in an in-force policy')}</span>
     ${miss.length?`<ul class="hx-ul">${miss.map(([c,why])=>`<li><b>${esc(LBL.cover(c))}</b> — ${esc(why)}</li>`).join('')}</ul><button class="btn secondary" type="button" onclick="hgo('organizerInsuranceRequest',{requestEvent:'${e.id}'})">${T('طلب مراجعة التغطية','Request a cover review')}</button>`:`<span class="pill green">${T('لا فجوات ظاهرة','No visible gaps')}</span>`}</div>`}).join('')+`<p class="muted small">${T('قاعدة: التغطيات المطلوبة تُستنتج من بيانات الفعالية (الموقع، الحضور، الازدحام، النوع، الميزانية). الفجوة = المطلوب غير المغطى ÷ المطلوب.','Rule: needed covers are inferred from event data (venue, attendance, crowd, type, budget). Gap = needed but not covered ÷ needed.')}</p>`:ui.empty(T('لا فعاليات قادمة.','No upcoming events.'));
  const types=[...new Set(mine().map(e=>e.type))];
  $('miRec').innerHTML=types.length?types.map(ty=>{const inc=db().incidents.filter(i=>i.status==='closed'&&i.eventType===ty),m={};inc.forEach(i=>m[i.cause]=(m[i.cause]||0)+1);const top=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,3);
   return `<div class="hx-mini-card"><b>${esc(LBL.type(ty))}</b>${top.length?`<ul class="hx-ul">${top.map(([c,n])=>`<li><b>${esc(LBL.cause(c))}</b> (${n} ${T('حالات سابقة','past cases')}) — ${esc(calc.recommendation(c))}</li>`).join('')}</ul>`:`<span class="muted">${T('لا سجل تاريخي كافٍ.','Not enough history.')}</span>`}</div>`}).join(''):ui.empty(T('أضف فعالية لعرض التوصيات.','Add an event to see recommendations.'));
  const pol=db().policies.filter(p=>p.owner==='me'&&H.policyStatus(p)==='active'),rs=H.coll('rescues').filter(r=>r.owner==='me').slice().reverse();
  $('miRescue').innerHTML=(pol.length?`<div class="grid"><div class="field span6"><label for="rcEvent">${T('الفعالية المؤمّنة','Insured event')}</label><select id="rcEvent">${pol.map(p=>`<option value="${p.eventId}">${esc(evName(H.byId('events',p.eventId)))}</option>`).join('')}</select></div>
    <div class="field span6"><label for="rcCost">${T('تكلفة الإجراء المقترح (ريال)','Proposed action cost (SAR)')}</label><input id="rcCost" type="number" min="0" step="1000"></div>
    <div class="field span6"><label for="rcRes">${T('الخسائر المتبقية المتوقعة (ريال)','Expected residual losses (SAR)')}</label><input id="rcRes" type="number" min="0" step="1000" value="0"></div>
    <div class="field span6"><label for="rcAct">${T('الإجراء المقترح (مثل: نقل الفعالية إلى موقع بديل)','Proposed action (e.g. move the event to a backup venue)')}</label><input id="rcAct"></div></div>
    <div id="rcMsg" class="notice warn hide" role="alert"></div><button class="btn" type="button" onclick="rescueSubmit()">${T('إرسال لشركة التأمين للمراجعة','Send to the insurer for review')}</button>`:ui.empty(T('لا توجد وثيقة سارية. يتاح الإنقاذ للفعاليات المؤمّنة فقط.','No in-force policy. Rescue is available for insured events only.')))+
   (rs.length?`<h4>${T('مقترحاتي','My proposals')}</h4>${ui.table([T('الرقم','ID'),T('الفعالية','Event'),T('الإجراء','Action'),T('التكلفة','Cost'),T('الحالة','Status'),T('ملاحظة شركة التأمين','Insurer note')],rs.map(r=>`<tr><td>${esc(r.id)}</td><td>${esc(evName(H.byId('events',r.eventId)))}</td><td>${esc(r.action)}</td><td>${fmtSAR(r.cost)}</td><td><span class="pill ${r.status==='reviewed'?'green':r.status==='under_review'?'blue':'amber'}">${r.status==='reviewed'?T('تمت المراجعة','Reviewed'):r.status==='under_review'?T('قيد المراجعة','Under review'):T('أُرسل','Sent')}</span></td><td>${esc(r.note||'—')}</td></tr>`))}`:'');
 }});
window.rescueSubmit=function(){
  const m=$('rcMsg'),ev=$('rcEvent').value,cost=num('rcCost'),res=num('rcRes'),act=($('rcAct').value||'').trim();
  if(!ev||$('rcCost').value===''||!(cost>=0)||!(res>=0)||!act){m.className='notice warn';m.textContent=T('أدخل الإجراء المقترح وتكلفته والخسائر المتبقية (≥ 0).','Enter the proposed action, its cost and residual losses (≥ 0).');return}
  const p=db().policies.find(x=>x.eventId===ev&&x.owner==='me'&&H.policyStatus(x)==='active');
  H.coll('rescues').push({id:H.nextId('rescues','RSC',3),eventId:ev,policyId:p&&p.id,owner:'me',action:act,cost,residual:res,status:'submitted',createdAt:H.today(),note:''});H.save();
  H.toast(T('أُرسل مقترح الإنقاذ لشركة التأمين للمراجعة. لا يعني ذلك الموافقة على التمويل.','Rescue proposal sent for insurer review. This does not mean funding is approved.'),'good');H.refresh('organizerInsights');
};

/* =============== 6. REPORTS & ACCOUNT =============== */
H.registerPage('insurerReports',{portal:'insurer',
 build(){return ui.head('insurer',T('التقارير والحساب','Reports & account'),T('ملخص الفعاليات والأقساط والحدود والمطالبات ومؤشرات التراكم والفجوات، من مجموعة البيانات التجريبية.','Summary of events, premiums, limits, claims, accumulation indicators and gaps from the demo dataset.'),`<div class="hx-tags">${demo()}</div>`)+`<div id="rpOut"></div>
  <div class="card"><h3>${T('مؤشرات قطاعية افتراضية','Hypothetical sector indicators')} ${demo()}</h3><div class="hx-kpis" id="rpSector"></div>${ui.disclaimer(T('تصور مستقبلي فقط لما يمكن أن تتيحه المنصة، وليس ربطًا فعليًا مع هيئة التأمين ولا بيانات رقابية. لا توجد بوابة رقابية في هذه المرحلة.','A future vision only of what the platform could offer; not a real link with the insurance authority nor regulatory data. There is no regulator portal at this stage.'))}</div>
  <div class="card"><h3>${T('الحساب','Account')}</h3>${row(T('الجهة','Organisation'),T('شركة التأمين النموذجية (تجريبية)','Demo Insurance Company'))}${row(T('الدور','Role'),T('مكتتب / مراجع مطالبات','Underwriter / claims reviewer'))}${row(T('الصلاحيات','Permissions'),T('الاطلاع على الطلبات الواردة والمحفظة، واتخاذ قرارات الاكتتاب والمطالبات','View incoming requests and portfolio; take underwriting and claim decisions'))}${row(T('تخزين البيانات','Data storage'),T('محليًا في هذا المتصفح','Locally in this browser'))}<div class="hx-actions"><button class="btn secondary" onclick="toggleLang()" type="button">${T('تغيير اللغة','Change language')}</button><button class="btn ghost" onclick="resetDemo()" type="button">${T('إعادة ضبط بيانات التجربة','Reset demo data')}</button></div></div>`},
 refresh(){
  const c=calc.control(),all=db().events,pols=db().policies;
  const portfolioEv=all.filter(e=>pols.some(p=>p.eventId===e.id));
  const byType={},byRegion={};portfolioEv.forEach(e=>{byType[e.type]=(byType[e.type]||0)+1;byRegion[e.region]=(byRegion[e.region]||0)+1});
  const n=portfolioEv.length||1,cls=calc.clusters(calc.portfolio()),alerts=c.alerts,ix=calc.index({});
  const claims=db().claims,lossIncurred=claims.filter(x=>x.status==='approved').reduce((a,x)=>a+(x.approved||0),0);
  $('rpOut').innerHTML=`<div class="hx-kpis five">${ui.kpi(T('عدد الفعاليات المؤمّنة (كل الفترات)','Insured events (all periods)'),portfolioEv.length)}${ui.kpi(T('الأقساط المكتتبة','Written premiums'),fmtSAR(c.premium))}${ui.kpi(T('حدود التغطية السارية','In-force limits'),fmtM(c.limit))}${ui.kpi(T('المطالبات المعتمدة','Approved claims'),fmtSAR(lossIncurred),`${claims.filter(x=>x.status==='approved').length} ${T('مطالبة','claims')}`)}${ui.kpi(T('نسبة الخسارة','Loss ratio'),fmtPct(c.lossRatio))}</div>
  <div class="grid"><div class="card span6"><h3>${T('توزيع الفعاليات حسب النوع','Events by type')}</h3>${ui.bars(Object.entries(byType).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({label:LBL.type(k),pct:v/n*100,text:v+' · '+fmtPct(v/n*100)})))}</div>
  <div class="card span6"><h3>${T('توزيع الفعاليات حسب المنطقة','Events by region')}</h3>${ui.bars(Object.entries(byRegion).sort((a,b)=>b[1]-a[1]).map(([k,v])=>({label:LBL.region(k),pct:v/n*100,text:v+' · '+fmtPct(v/n*100)})))}</div>
  <div class="card span6"><h3>${T('مؤشرات تراكم المخاطر','Accumulation indicators')}</h3>${row(T('تجمعات مكتشفة','Clusters detected'),cls.length)}${row(T('تنبيهات نشطة','Active alerts'),alerts.length)}${row(T('أكبر تجمع (حدود)','Largest cluster (limits)'),cls[0]?fmtM(cls[0].limit)+' — '+esc(LBL.city(cls[0].city)):'—')}<button class="btn secondary" type="button" onclick="showPage('insurerRadar')">HIMA RADAR</button></div>
  <div class="card span6"><h3>${T('الفجوات التأمينية (العينة القطاعية)','Insurance gaps (sector sample)')}</h3>${row(T('القابلة للتأمين','Insurable'),fmtM(ix.insurable))}${row(T('غير المغطاة','Uncovered'),fmtM(ix.uncovered))}${row(T('نسبة الفجوة','Gap'),fmtPct(ix.gapPct))}<button class="btn secondary" type="button" onclick="showPage('insurerIndex')">HIMA INDEX</button></div></div>`;
  $('rpSector').innerHTML=ui.kpi(T('متوسط الفجوة القطاعية','Avg. sector gap'),fmtPct(ix.gapPct))+ui.kpi(T('فعاليات ضمن العينة','Events in sample'),T('عينة نموذجية','Model sample'))+ui.kpi(T('مؤشرات تراكم قطاعية','Sector accumulation'),T('تصور مستقبلي','Future vision'));
 }});
})();
