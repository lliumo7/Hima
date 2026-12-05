/* HIMA workflows — INSURER portal: requests, offers, policies, event claims, incident register.
   Acceptance / rejection / pricing / issuance are always human decisions of the insurer; nothing here decides automatically. */
(function(){
'use strict';
const H=window.HIMA,D=H.D,{T,esc,fmtN,fmtSAR,fmtM,fmtPct,pill,LBL,evName,evVenue}=H,ui=H.ui,calc=H.calc,{row,dateRange}=H.helpers;
const $=id=>document.getElementById(id);const db=()=>H.db;
const RATE={sports:.011,concert:.014,gaming:.009,festival:.013,exhibition:.008,entertainment:.010};
const orgOf=e=>e&&e.orgName?(e.orgName===H.D.MY_ORG?T(e.orgName,'Demo organizer (my account)'):e.orgName==='منظم تجريبي'?T(e.orgName,'Demo organizer'):e.orgName):'—';

/* ---------- REQUESTS ---------- */
H.registerPage('insurerRequests',{portal:'insurer',
 build(){return ui.head('insurer',T('طلبات تأمين الفعاليات','Event insurance requests'),T('استقبل طلبات المنظمين، راجع ملف المخاطر الموحد، حلّل التعرض وتراكم المخاطر، ثم أعدّ العروض. قرار القبول أو الرفض بيدك ولا تصدر المنصة قرارًا آليًا.','Receive organiser requests, review the unified risk file, analyse exposure and accumulation, then prepare offers. Accepting or declining is your decision; the platform issues no automatic decision.'))+`<div id="irBody"></div>`},
 refresh(){
  const body=$('irBody'),sel=HIMA.sel.insReq&&H.byId('requests',HIMA.sel.insReq);
  if(sel)return renderRequestDetail(body,sel);
  const f=HIMA.sel.irFilter||'all';
  const list=db().requests.filter(r=>f==='all'||r.status===f).slice().reverse();
  const st=s=>db().requests.filter(r=>r.status===s).length;
  body.innerHTML=`<div class="hx-kpis">${ui.kpi(T('إجمالي الطلبات','Total requests'),db().requests.length)}${ui.kpi(T('قيد المراجعة','Pending review'),st('pending'),'', 'amber')}${ui.kpi(T('عروض مرسلة','Offers sent'),st('offers_sent'))}${ui.kpi(T('بانتظار الإصدار','Awaiting issuance'),st('offer_accepted'),'','amber')}${ui.kpi(T('وثائق صادرة','Policies issued'),st('policy_issued'),'','green')}</div>
  <div class="hx-toolbar"><label for="irFilter">${T('تصفية الحالة','Status filter')}</label><select id="irFilter" onchange="HIMA.sel.irFilter=this.value;HIMA.refresh('insurerRequests')"><option value="all">${T('الكل','All')}</option>${['pending','offers_sent','offer_accepted','policy_issued','rejected','offers_declined'].map(s=>`<option value="${s}" ${f===s?'selected':''}>${esc(H.stLabel(s))}</option>`).join('')}</select></div>
  ${list.length?`<div class="request-list">${list.map(r=>{const e=H.byId('events',r.eventId),rs=e?calc.riskScore(e):{score:0,level:'low'};return `<article class="request-card"><div class="request-card-head"><div><small>${T('طلب تأمين فعالية','Event insurance request')} · ${esc(r.id)}${r.renewalOf?' · '+T('تجديد','Renewal'):''}</small><h4>${esc(evName(e))}</h4><small>${esc(orgOf(e))} · ${esc(LBL.type(e&&e.type))} · ${esc(LBL.city(e&&e.city))}</small></div>${pill(r.status)}</div><div class="request-meta"><div><small>${T('تاريخ الفعالية','Event dates')}</small><b>${esc(e?dateRange(e):'')}</b></div><div><small>${T('الحد المطلوب','Requested limit')}</small><b>${fmtM(r.limit)}</b></div><div><small>${T('مؤشر المخاطر','Risk indicator')}</small><b>${rs.score}/100 · ${esc(calc.levelLabel(rs.level))}</b></div></div>${ui.cover(r.coverages)}<div class="hx-actions"><button class="btn" type="button" onclick="hgo('insurerRequests',{insReq:'${r.id}'})">${T('فتح الطلب','Open request')}</button></div></article>`}).join('')}</div>`:ui.empty(T('لا توجد طلبات ضمن هذه التصفية. أرسل طلبًا من بوابة المنظم لتظهر هنا.','No requests match this filter. Send one from the organiser portal and it appears here.'))}`;
 }});
window.closeInsReq=function(){HIMA.sel.insReq=null;H.refresh('insurerRequests')};
function renderRequestDetail(body,r){
  const e=H.byId('events',r.eventId),rs=calc.riskScore(e);
  const drafts=db().offers.filter(o=>o.requestId===r.id&&o.status==='draft');
  const ind=Math.round((r.limit||0)*(RATE[e.type]||.01)/1000)*1000;
  const cl=calc.clusters(portfolioWith(r)).filter(c=>c.events.some(x=>x.id===e.id));
  const accum=cl.length?cl.map(c=>{const sc=calc.scenario(c,{lossPct:D.SETTINGS.defaultLossPct,limit:calc.internalLimit(c.city)});return `<span class="pill ${sc.level==='breach'?'red':sc.level==='near'?'amber':'green'}">${esc(LBL.city(c.city))}: ${fmtM(c.limit)} — ${sc.level==='breach'?T('يتجاوز حد التعرض','exceeds exposure limit'):sc.level==='near'?T('قريب من الحد','near limit'):T('ضمن الحد','within limit')}</span>`}).join(' '):`<span class="pill green">${T('لا تجمّع مخاطر ظاهر','No visible accumulation')}</span>`;
  const accepted=r.acceptedOfferId&&H.byId('offers',r.acceptedOfferId);
  body.innerHTML=`<button type="button" class="btn ghost hx-back" onclick="closeInsReq()">${H.state.lang==='en'?'←':'→'} ${T('كل الطلبات','All requests')}</button>
  <div class="card"><div class="row"><h3>${esc(r.id)} — ${esc(evName(e))}</h3>${pill(r.status)}</div>${r.renewalOf?`<span class="pill">${T('تجديد للوثيقة','Renewal of')} ${esc(r.renewalOf)}</span>`:''}
   <div class="hx-cols"><section>${row(T('المنظم','Organiser'),esc(orgOf(e)))}${row(T('نوع الفعالية','Type'),esc(LBL.type(e.type)))}${row(T('المدينة','City'),esc(LBL.city(e.city)))}${row(T('الموقع','Venue'),esc(evVenue(e)))}${row(T('الفترة','Period'),esc(dateRange(e)))}${row(T('الميزانية','Budget'),fmtSAR(e.budget))}${row(T('قيمة التعرض المالي','Financial exposure'),fmtSAR(e.exposure))}${row(T('الحد المطلوب','Requested limit'),fmtSAR(r.limit))}${row(T('الترخيص','Licence'),esc(e.license||'—'))}${row(T('ملاحظات المنظم','Organiser notes'),esc(r.notes||'—'))}</section>
   <section><div class="hx-score ${calc.levelClass(rs.level)}"><b>${rs.score}</b><small>/100 · ${esc(calc.levelLabel(rs.level))}</small></div><p class="muted small">${T('مؤشر استرشادي لا يمثل قرارًا.','Indicative only; not a decision.')}</p><h4>${T('التغطيات المطلوبة','Requested covers')}</h4>${ui.cover(r.coverages)}<h4>${T('تراكم المخاطر مع الطلب','Accumulation with this request')}</h4><div class="hx-badges">${accum}</div></section></div>
   <div class="hx-actions"><button class="btn" type="button" onclick="analyseExposure('${r.id}')">${T('تحليل التعرض المالي','Analyse financial exposure')}</button><button class="btn" type="button" onclick="checkAccumulation('${r.id}')">${T('فحص تراكم المخاطر','Check risk accumulation')}</button><button class="btn secondary" type="button" onclick="openRiskFile('${e.id}',true)">${T('ملف المخاطر الموحد','Unified risk file')}</button></div></div>
  ${r.status==='pending'?`<div class="card"><h3>${T('إعداد عرض سعر','Prepare a quotation')}</h3><p class="muted">${T('أضف خيارًا أو أكثر؛ يقارنها المنظم ويقرر. القسط الاسترشادي التجريبي للحد المطلوب:','Add one or more options; the organiser compares and decides. Illustrative demo premium for the requested limit:')} <b>${fmtSAR(ind)}</b></p>
   <div class="grid"><div class="field span4"><label for="ofLabel">${T('اسم الخيار','Option name')}</label><input id="ofLabel" value="${T('الخيار','Option')} ${drafts.length+1}"></div><div class="field span4"><label for="ofLimit">${T('حد التغطية (ريال)','Coverage limit (SAR)')} *</label><input id="ofLimit" type="number" min="0" value="${r.limit}"></div><div class="field span4"><label for="ofPremium">${T('القسط (ريال)','Premium (SAR)')} *</label><input id="ofPremium" type="number" min="0" value="${ind}"></div><div class="field span4"><label for="ofDed">${T('نسبة التحمل %','Deductible %')} *</label><input id="ofDed" type="number" min="0" max="100" step="0.5" value="7.5"></div><div class="field span4"><label for="ofValid">${T('صلاحية العرض حتى','Valid until')} *</label><input id="ofValid" type="date" value="${new Date(Date.now()+30*864e5).toISOString().slice(0,10)}"></div><div class="field span4"><label for="ofExcl">${T('الاستثناءات (سطر لكل استثناء)','Exclusions (one per line)')}</label><textarea id="ofExcl" rows="2">${T('الحرب والإرهاب\nالإهمال المتعمد','War and terrorism\nWilful negligence')}</textarea></div></div>
   <h4>${T('التغطيات المشمولة في العرض','Covers included in the offer')}</h4>${ui.coverPicker('ofCov',r.coverages,r.coverages)}
   <div id="ofMsg" class="notice warn hide" role="alert"></div><div class="hx-actions"><button class="btn secondary" type="button" onclick="addOffer('${r.id}')">${T('إضافة العرض إلى المسودة','Add offer to draft')}</button></div>
   ${drafts.length?`<h4>${T('مسودة العروض','Draft offers')}</h4>${drafts.map(o=>`<div class="hx-mini-card"><b>${esc(o.label)}</b><span>${T('الحد','Limit')}: ${fmtSAR(o.limit)} · ${T('القسط','Premium')}: ${fmtSAR(o.premium)} · ${T('التحمل','Deductible')}: ${fmtPct(o.deductiblePct)} · ${T('حتى','Until')} ${esc(o.validUntil)}</span>${ui.cover(o.coverages)}<button class="btn ghost" type="button" onclick="removeOffer('${o.id}')">${T('حذف','Remove')}</button></div>`).join('')}<div class="hx-actions"><button class="btn" type="button" onclick="sendOffers('${r.id}')">${T('إرسال العروض إلى المنظم','Send offers to organiser')}</button></div>`:''}</div>
  <div class="card"><h3>${T('قرار الرفض','Decline decision')}</h3><p class="muted">${T('قرار رفض الطلب من اختصاص شركة التأمين، ويتطلب سببًا يظهر للمنظم.','Declining a request is the insurer’s decision and needs a reason shown to the organiser.')}</p><div class="field"><label for="rjReason">${T('سبب الرفض','Reason')}</label><textarea id="rjReason" rows="2"></textarea></div><div id="rjMsg" class="notice warn hide" role="alert"></div><button class="btn ghost" type="button" onclick="declineRequest('${r.id}')">${T('رفض الطلب','Decline request')}</button></div>`:''}
  ${db().offers.some(o=>o.requestId===r.id&&o.status!=='draft')?`<div class="card"><h3>${T('العروض المرسلة','Sent offers')}</h3>${H.offersTable(r,'insurer')}</div>`:''}
  ${r.status==='offer_accepted'&&accepted?`<div class="card"><h3>${T('إصدار الوثيقة','Issue policy')}</h3><p>${T('قبل المنظم العرض','The organiser accepted')}: <b>${esc(accepted.label)}</b> — ${T('الحد','limit')} ${fmtSAR(accepted.limit)}, ${T('القسط','premium')} ${fmtSAR(accepted.premium)}.</p><button class="btn" type="button" onclick="issuePolicy('${r.id}')">${T('إصدار وثيقة تأمين الفعالية','Issue the event insurance policy')}</button></div>`:''}
  ${r.status==='policy_issued'?`<div class="notice good">${T('صدرت الوثيقة','Policy issued')}: <b>${esc(r.policyId)}</b></div>`:''}${r.status==='rejected'?`<div class="notice warn"><b>${T('سبب الرفض','Reason')}:</b> ${esc(r.rejectReason||'')}</div>`:''}
  <div class="card"><h3>${T('سجل الطلب','Timeline')}</h3>${H.timeline(r)}</div>`;
}
function portfolioWith(r){
  const cand=calc.candidateFromRequest(r),base=calc.portfolio().filter(x=>!cand||x.id!==cand.id);
  return cand?base.concat(cand):base;
}
window.analyseExposure=function(id){
  const r=H.byId('requests',id);if(!r)return;
  hgo('insurerCapital',{capitalDraft:{source:'request',requestId:id,limit:r.limit,lossPct:D.SETTINGS.defaultLossPct,retentionPct:D.SETTINGS.defaultRetentionPct,label:evName(H.byId('events',r.eventId))}});
};
window.checkAccumulation=function(id){
  const r=H.byId('requests',id);if(!r)return;
  hgo('insurerRadar',{radarRequest:id,clusterKey:null});
};
window.addOffer=function(reqId){
  const m=$('ofMsg'),w=t=>{m.className='notice warn';m.textContent=t};
  const limit=Number($('ofLimit').value),prem=Number($('ofPremium').value),ded=Number($('ofDed').value),valid=$('ofValid').value,covs=ui.readChecks($('irBody'),'ofCov');
  if(!(limit>0))return w(T('أدخل حد تغطية أكبر من صفر.','Enter a coverage limit above zero.'));
  if(!(prem>0))return w(T('أدخل قسطًا أكبر من صفر.','Enter a premium above zero.'));
  if(!(ded>=0&&ded<=100))return w(T('نسبة التحمل بين 0 و100.','Deductible must be between 0 and 100.'));
  if(!valid||valid<H.today())return w(T('أدخل تاريخ صلاحية صالحًا.','Enter a valid expiry date.'));
  if(!covs.length)return w(T('اختر تغطية واحدة على الأقل.','Select at least one cover.'));
  db().offers.push({id:H.nextId('offers','OFF'),requestId:reqId,insurer:T('شركة التأمين النموذجية','Demo Insurance Company'),label:$('ofLabel').value.trim()||T('عرض','Offer'),limit,premium:prem,deductiblePct:ded,exclusions:$('ofExcl').value.split('\n').map(x=>x.trim()).filter(Boolean),coverages:covs,validUntil:valid,status:'draft'});
  H.save();H.refresh('insurerRequests');
};
window.removeOffer=function(id){db().offers=db().offers.filter(o=>o.id!==id);H.save();H.refresh('insurerRequests')};
window.sendOffers=function(reqId){
  const r=H.byId('requests',reqId),d=db().offers.filter(o=>o.requestId===reqId&&o.status==='draft');if(!r||!d.length)return;
  d.forEach(o=>{o.status='sent';o.sentAt=H.today()});r.status='offers_sent';r.history.push([H.today(),'offers_sent']);H.save();
  H.toast(T('أُرسلت العروض إلى المنظم.','Offers sent to the organiser.'),'good');H.refresh('insurerRequests');
};
window.declineRequest=function(id){
  const r=H.byId('requests',id),reason=$('rjReason').value.trim(),m=$('rjMsg');
  if(!reason){m.className='notice warn';m.textContent=T('اكتب سبب الرفض ليظهر للمنظم.','Write the reason so the organiser can see it.');return}
  r.status='rejected';r.rejectReason=reason;r.history.push([H.today(),'rejected']);H.save();H.toast(T('تم رفض الطلب بقرار شركة التأمين.','Request declined by the insurer’s decision.'));H.refresh('insurerRequests');
};
window.issuePolicy=function(id){
  const r=H.byId('requests',id),o=r&&H.byId('offers',r.acceptedOfferId),e=r&&H.byId('events',r.eventId);if(!r||!o||!e)return;
  const p={id:H.nextId('policies','HIMA-EVT-POL'),eventId:e.id,requestId:r.id,offerId:o.id,owner:e.owner,coverages:o.coverages,limit:o.limit,premium:o.premium,deductiblePct:o.deductiblePct,exclusions:o.exclusions,start:e.start,end:e.end,issuedAt:H.today(),uwYear:+e.start.slice(0,4)};
  db().policies.push(p);r.status='policy_issued';r.policyId=p.id;r.history.push([H.today(),'policy_issued']);H.save();
  H.toast(T('صدرت الوثيقة ','Policy issued ')+p.id,'good');H.refresh('insurerRequests');
};

/* ---------- POLICIES ---------- */
H.registerPage('insurerPolicies',{portal:'insurer',
 build(){return ui.head('insurer',T('الوثائق والتغطيات','Policies & coverage'),T('وثائق تأمين الفعاليات الصادرة، مرتبطة بالطلبات والعروض المعتمدة. جميع الوثائق تجريبية.','Issued event insurance policies, linked to requests and accepted offers. All policies are demo.'))+`<div id="ipWait"></div><div class="hx-toolbar"><label for="ipFilter">${T('الحالة','Status')}</label><select id="ipFilter" onchange="HIMA.sel.ipFilter=this.value;HIMA.refresh('insurerPolicies')"><option value="all">${T('الكل','All')}</option><option value="active">${T('سارية','Active')}</option><option value="expired">${T('منتهية','Expired')}</option></select></div><div id="ipTable"></div>${ui.disclaimer(T('بيانات تجريبية للتوضيح ولا تمثل وثائق تأمين فعلية أو تغطية سارية.','Demo data for illustration; not actual policies or cover in force.'))}`},
 refresh(){
  const w=db().requests.filter(r=>r.status==='offer_accepted');
  $('ipWait').innerHTML=w.length?`<div class="card"><h3>${T('بانتظار الإصدار','Awaiting issuance')}</h3>${w.map(r=>{const e=H.byId('events',r.eventId);return `<div class="hx-mini-card"><b>${esc(r.id)} — ${esc(evName(e))}</b><span>${T('عرض مقبول','Accepted offer')}: ${esc(r.acceptedOfferId)}</span><button class="btn" type="button" onclick="issuePolicy('${r.id}')">${T('إصدار الوثيقة','Issue policy')}</button></div>`}).join('')}</div>`:'';
  const f=HIMA.sel.ipFilter||'all';$('ipFilter').value=f;
  const list=db().policies.filter(p=>f==='all'||H.policyStatus(p)===f).slice().sort((a,b)=>b.start.localeCompare(a.start));
  $('ipTable').innerHTML=ui.table([T('رقم الوثيقة','Policy'),T('الفعالية','Event'),T('المنظم','Organiser'),T('التغطيات','Covers'),T('الحد','Limit'),T('القسط','Premium'),T('التحمل','Deductible'),T('الفترة','Period'),T('الحالة','Status'),''],list.map(p=>{const e=H.byId('events',p.eventId);return `<tr><td><b>${esc(p.id)}</b><br><small class="muted">${esc(p.requestId||'—')}</small></td><td>${esc(evName(e))}<br><small class="muted">${esc(LBL.city(e&&e.city))}</small></td><td>${esc(orgOf(e))}</td><td>${p.coverages.length}</td><td>${fmtM(p.limit)}</td><td>${fmtSAR(p.premium)}</td><td>${fmtPct(p.deductiblePct)}</td><td>${esc(H.rng(p.start,p.end))}</td><td>${pill(H.policyStatus(p))}</td><td><button class="btn secondary" type="button" onclick="viewPolicy('${p.id}')">${T('تفاصيل','Details')}</button></td></tr>`}));
 }});
window.viewPolicy=function(id){
  const p=H.byId('policies',id);if(!p)return;
  const cl=db().claims.filter(c=>c.policyId===id),inc=db().incidents.filter(i=>i.policyId===id);
  H.openModal(T('تفاصيل الوثيقة','Policy details'),H.policyCard(p,'insurer')+`<p>${T('الحوادث المرتبطة','Linked incidents')}: <b>${inc.length}</b> · ${T('المطالبات','Claims')}: <b>${cl.length}</b></p><button class="btn secondary" type="button" onclick="openRiskFile('${p.eventId}',true)">${T('ملف المخاطر','Risk file')}</button>`,{wide:true});
};

/* ---------- CLAIMS ---------- */
H.registerPage('insurerClaims',{portal:'insurer',
 build(){return ui.head('insurer',T('مطالبات الفعاليات','Event claims'),T('راجع مطالبات تأمين الفعاليات المرتبطة بالوثيقة والحادث. قرار القبول أو الرفض بيد المراجع ولا يصدر النظام قرارًا آليًا.','Review event claims linked to the policy and incident. Approval or rejection is the reviewer’s decision; the system decides nothing automatically.'))+`<div id="icStats" class="hx-kpis"></div><div class="hx-toolbar"><label for="icFilter">${T('الحالة','Status')}</label><select id="icFilter" onchange="HIMA.sel.icFilter=this.value;HIMA.sel.icMore=0;HIMA.refresh('insurerClaims')"><option value="all">${T('الكل','All')}</option><option value="under_review">${T('قيد المراجعة','Under review')}</option><option value="approved">${T('مقبولة','Approved')}</option><option value="claim_rejected">${T('مرفوضة','Rejected')}</option></select></div><div id="icList" class="request-list"></div>`},
 refresh(){
  const all=db().claims,f=HIMA.sel.icFilter||'all';$('icFilter').value=f;
  const cnt=s=>all.filter(c=>c.status===s).length;
  $('icStats').innerHTML=ui.kpi(T('إجمالي المطالبات','Total claims'),all.length)+ui.kpi(T('قيد المراجعة','Under review'),cnt('under_review'),'','amber')+ui.kpi(T('مقبولة','Approved'),cnt('approved'),'','green')+ui.kpi(T('مرفوضة','Rejected'),cnt('claim_rejected'),'','red')+ui.kpi(T('المبالغ المعتمدة','Approved amounts'),fmtM(all.reduce((a,c)=>a+(c.status==='approved'?Number(c.approved)||0:0),0)));
  let list=all.filter(c=>f==='all'||c.status===f).slice().sort((a,b)=>(a.status==='under_review'?0:1)-(b.status==='under_review'?0:1)||b.submittedAt.localeCompare(a.submittedAt));
  const lim=20+(HIMA.sel.icMore||0);const shown=list.slice(0,lim);
  $('icList').innerHTML=shown.length?shown.map(c=>H.claimCard(c,'insurer')+(c.status==='under_review'?reviewPanel(c):'')).join('')+(list.length>lim?`<button class="btn secondary" type="button" onclick="HIMA.sel.icMore=(HIMA.sel.icMore||0)+20;HIMA.refresh('insurerClaims')">${T('عرض المزيد','Show more')} (${list.length-lim})</button>`:''):ui.empty(T('لا توجد مطالبات.','No claims.'));
  if(HIMA.sel.claimFocus){const el=$('clm-'+HIMA.sel.claimFocus);if(el)el.scrollIntoView({block:'center'});HIMA.sel.claimFocus=null}
 }});
function reviewPanel(c){
  const p=H.byId('policies',c.policyId),i=H.byId('incidents',c.incidentId);
  const inCover=p&&p.coverages.includes(c.coverageType),inPeriod=p&&i&&i.date>=p.start&&i.date<=p.end,withinLimit=p&&c.amount<=p.limit;
  const sug=p?Math.min(p.limit,Math.round(c.amount*(1-p.deductiblePct/100))):c.amount;
  const chk=(ok,t)=>`<li class="${ok?'ok':'bad'}">${ok?'✓':'✗'} ${t}</li>`;
  return `<div class="hx-review"><h4>${T('فحص استرشادي قبل القرار','Advisory pre-decision check')}</h4><ul class="hx-checks-list">${chk(inCover,T('نوع التغطية مشمول في الوثيقة','Cover type is included in the policy'))}${chk(inPeriod,T('الحادث ضمن فترة الوثيقة','Incident is within the policy period'))}${chk(withinLimit,T('المبلغ ضمن حد الوثيقة','Amount is within the policy limit'))}</ul><p class="muted small">${T('المبلغ المقترح بعد التحمل','Suggested amount after deductible')} (${fmtPct(p?p.deductiblePct:0)}): <b>${fmtSAR(sug)}</b> — ${T('استرشادي فقط','indicative only')}</p>
  <div class="grid"><div class="field span4"><label for="cmAmt_${c.id}">${T('المبلغ المعتمد (ريال)','Approved amount (SAR)')}</label><input id="cmAmt_${c.id}" type="number" min="0" value="${sug}"></div><div class="field span8"><label for="cmNote_${c.id}">${T('ملاحظة القرار / سبب الرفض','Decision note / rejection reason')}</label><input id="cmNote_${c.id}"></div></div>
  <div class="hx-actions"><button class="btn" type="button" onclick="decideClaim('${c.id}',true)">${T('اعتماد المطالبة','Approve claim')}</button><button class="btn ghost" type="button" onclick="decideClaim('${c.id}',false)">${T('رفض المطالبة','Reject claim')}</button></div></div>`;
}
window.decideClaim=function(id,approve){
  const c=H.byId('claims',id);if(!c||c.status!=='under_review')return;
  const amt=Number($('cmAmt_'+id).value),note=$('cmNote_'+id).value.trim(),p=H.byId('policies',c.policyId),i=H.byId('incidents',c.incidentId);
  if(approve){
    if(!(amt>0)||amt>c.amount||(p&&amt>p.limit)){alert(T('أدخل مبلغًا معتمدًا صحيحًا (أكبر من صفر ولا يتجاوز المبلغ المطالب به أو حد الوثيقة).','Enter a valid approved amount (above zero and not above the claimed amount or the policy limit).'));return}
    c.status='approved';c.approved=amt;c.decisionNote=note||T('تم اعتماد المطالبة بقرار المراجع.','Approved by the reviewer’s decision.');
    if(i){i.coverageStatus=amt>=c.amount*.95?'covered':'partial';i.paid=amt;i.claimStatus='paid';i.claimReason='covered_peril'}
  }else{
    if(!note){alert(T('اكتب سبب الرفض قبل اعتماد القرار.','Write the rejection reason before confirming.'));return}
    c.status='claim_rejected';c.approved=0;c.decisionNote=note;
    if(i){i.coverageStatus='not_covered';i.paid=0;i.claimStatus='rejected';i.claimReason='rejected_by_insurer'}
  }
  c.decidedAt=H.today();
  if(i){i.status='closed';i.closedAt=H.today();i.claimId=c.id}
  H.save();H.toast(T('سُجّل قرار المطالبة وأُغلق الحادث المرتبط؛ أصبح متاحًا للتحليل في قاعدة الذكاء التأميني.','Claim decision recorded and the linked incident closed; it is now available to the Intelligence base.'),'good');H.refresh('insurerClaims');
};

/* ---------- INCIDENTS ---------- */
H.registerPage('insurerIncidents',{portal:'insurer',
 build(){return ui.head('insurer',T('سجل الحوادث','Incident register'),T('حوادث الفعاليات مرتبطة بالفعاليات والوثائق والمطالبات؛ تُتاح الحوادث المغلقة للتحليل في HIMA INTELLIGENCE.','Event incidents linked to events, policies and claims; closed incidents feed HIMA INTELLIGENCE.'))+`<div id="iiStats" class="hx-kpis"></div><div class="hx-toolbar"><label for="iiType">${T('نوع الفعالية','Event type')}</label><select id="iiType" onchange="HIMA.sel.iiType=this.value;HIMA.sel.iiMore=0;HIMA.refresh('insurerIncidents')"></select><label for="iiStatus">${T('الحالة','Status')}</label><select id="iiStatus" onchange="HIMA.sel.iiStatus=this.value;HIMA.sel.iiMore=0;HIMA.refresh('insurerIncidents')"><option value="all">${T('الكل','All')}</option><option value="open">${T('مفتوح','Open')}</option><option value="closed">${T('مغلق','Closed')}</option></select></div><div id="iiList"></div>`},
 refresh(){
  const t=HIMA.sel.iiType||'all',s=HIMA.sel.iiStatus||'all';$('iiType').innerHTML=ui.typeOptions(t,true);$('iiStatus').value=s;
  const all=db().incidents;
  $('iiStats').innerHTML=ui.kpi(T('إجمالي الحوادث','Total incidents'),all.length)+ui.kpi(T('مفتوحة','Open'),all.filter(i=>i.status==='open').length,'','amber')+ui.kpi(T('مغلقة (متاحة للتحليل)','Closed (available for analysis)'),all.filter(i=>i.status==='closed').length,'','green')+ui.kpi(T('إجمالي الخسائر','Total losses'),fmtM(all.reduce((a,i)=>a+i.loss,0)));
  const list=all.filter(i=>(t==='all'||i.eventType===t)&&(s==='all'||i.status===s)).slice().sort((a,b)=>b.date.localeCompare(a.date));
  const lim=25+(HIMA.sel.iiMore||0);
  $('iiList').innerHTML=H.incidentTable(list.slice(0,lim),'insurer')+(list.length>lim?`<p><button class="btn secondary" type="button" onclick="HIMA.sel.iiMore=(HIMA.sel.iiMore||0)+25;HIMA.refresh('insurerIncidents')">${T('عرض المزيد','Show more')} (${list.length-lim})</button></p>`:'');
 }});
})();
