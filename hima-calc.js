/* HIMA calculation layer — risk score, accumulation clusters, scenarios, capital simulation, gap index, intelligence analytics.
   Rule-based and transparent. No machine-learning model is used. All outputs are indicative, not decisions. */
(function(){
'use strict';
const H=window.HIMA,D=H.D,S=D.SETTINGS,T=(a,b)=>H.T(a,b);
const calc=H.calc={};
const day=iso=>Math.round(Date.parse(iso+'T00:00:00Z')/864e5);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
calc.days=e=>Math.max(1,day(e.end)-day(e.start)+1);

/* ----- indicative risk score (attendance optional) ----- */
calc.riskScore=function(e){
  const f=[];const add=(ar,en,pts)=>{if(pts)f.push({label:T(ar,en),pts})};
  let score=10;
  const d=calc.days(e);
  if(e.mode==='outdoor')add('موقع خارجي','Outdoor venue',10);
  if(d>=5)add('مدة الفعالية 5 أيام فأكثر','Duration 5+ days',8);else if(d>=2)add('مدة الفعالية يومان إلى 4 أيام','Duration 2–4 days',4);
  add('مستوى الازدحام المتوقع','Expected crowd level',(Number(e.crowd)||2)*8);
  add('جاهزية السلامة','Safety readiness',(3-(Number(e.safety)||2))*10);
  if(!e.medical)add('لا يوجد فريق إسعافي مؤكد','No confirmed medical team',6);
  if(!e.emergency)add('لا توجد خطة ومخارج طوارئ','No emergency plan / exits',6);
  if(!e.security)add('لا توجد خطة أمن وتنظيم حشود','No security / crowd plan',6);
  const a=Number(e.attendance)||0;
  if(a>=50000)add('عدد الحضور المتوقع كبير جدًا (50 ألفًا فأكثر)','Very large expected attendance (50k+)',12);
  else if(a>=20000)add('عدد الحضور المتوقع كبير (20 ألفًا فأكثر)','Large expected attendance (20k+)',8);
  else if(a>=5000)add('عدد الحضور المتوقع متوسط (5 آلاف فأكثر)','Medium expected attendance (5k+)',4);
  const x=Number(e.exposure)||0;
  if(x>=20e6)add('تعرض مالي مرتفع (20 مليونًا فأكثر)','High financial exposure (20M+)',10);else if(x>=5e6)add('تعرض مالي متوسط (5 ملايين فأكثر)','Medium financial exposure (5M+)',5);
  if(e.supplier)add('اعتماد على مورد حرج','Depends on a critical supplier',3);
  f.forEach(x=>score+=x.pts);
  score=clamp(Math.round(score),0,100);
  const level=score>=65?'high':score>=40?'medium':'low';
  return {score,level,factors:f,attendanceProvided:a>0};
};
calc.levelLabel=l=>l==='high'?T('مرتفع','High'):l==='medium'?T('متوسط','Medium'):T('منخفض','Low');
calc.levelClass=l=>l==='high'?'red':l==='medium'?'amber':'green';

/* ----- portfolio + accumulation ----- */
calc.portfolio=function(){
  const out=[];
  H.db.policies.forEach(p=>{
    if(H.policyStatus(p)!=='active')return;
    const e=H.byId('events',p.eventId);if(!e)return;
    out.push({id:e.id,name:H.evName(e),city:e.city,region:e.region,start:e.start,end:e.end,limit:p.limit,premium:p.premium,tags:e.tags||[],supplier:e.supplier||'',techVendor:e.techVendor||'',infra:e.infra||'',type:e.type,policyId:p.id,candidate:false});
  });
  return out;
};
calc.candidateFromRequest=function(r){
  const e=H.byId('events',r.eventId);if(!e)return null;
  return {id:e.id,name:H.evName(e),city:e.city,region:e.region,start:e.start,end:e.end,limit:Number(r.limit)||Number(e.limit)||0,premium:0,tags:e.tags||[],supplier:e.supplier||'',techVendor:e.techVendor||'',infra:e.infra||'',type:e.type,policyId:null,candidate:true,requestId:r.id};
};
const gap=(a,b)=>Math.max(0,Math.max(day(a.start),day(b.start))-Math.min(day(a.end),day(b.end)));
function linked(a,b){
  if(a.city!==b.city)return false;
  if(gap(a,b)>S.clusterGapDays)return false;
  const ta=a.tags.some(t=>b.tags.includes(t));
  return ta||(a.supplier&&a.supplier===b.supplier)||(a.infra&&a.infra===b.infra);
}
calc.clusters=function(items,flt={}){
  let list=items.filter(e=>(!flt.city||flt.city==='all'||e.city===flt.city)&&(!flt.hazard||flt.hazard==='all'||e.tags.includes(flt.hazard)||(flt.hazard==='supplier'&&e.supplier))&&(!flt.from||e.end>=flt.from)&&(!flt.to||e.start<=flt.to));
  const par=list.map((_,i)=>i);const find=i=>par[i]===i?i:(par[i]=find(par[i]));
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++)if(linked(list[i],list[j]))par[find(i)]=find(j);
  const groups={};list.forEach((e,i)=>{(groups[find(i)]=groups[find(i)]||[]).push(e)});
  return Object.values(groups).filter(g=>g.length>=2).map(g=>{
    g.sort((a,b)=>a.start.localeCompare(b.start));
    const cnt=(fn)=>{const m={};g.forEach(e=>[].concat(fn(e)).filter(Boolean).forEach(v=>m[v]=(m[v]||0)+1));return Object.entries(m).filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]))};
    const hazards=cnt(e=>e.tags),suppliers=cnt(e=>e.supplier),infra=cnt(e=>e.infra);
    const c={key:g[0].city+'|'+g.map(e=>e.id).sort().join(','),city:g[0].city,region:g[0].region,events:g,count:g.length,
      limit:g.reduce((a,e)=>a+e.limit,0),start:g.reduce((m,e)=>e.start<m?e.start:m,g[0].start),end:g.reduce((m,e)=>e.end>m?e.end:m,g[0].end),
      hazards,suppliers,infra,mainHazard:(hazards[0]||['crowd'])[0],hasCandidate:g.some(e=>e.candidate)};
    c.id='CL-'+c.city+'-'+c.start;
    return c;
  }).sort((a,b)=>b.limit-a.limit);
};
calc.internalLimit=city=>(S.internalLimits[city]!=null?S.internalLimits[city]:S.internalLimits.default);
calc.scenario=function(cluster,{lossPct,limit}){
  const loss=cluster.limit*lossPct/100,excess=Math.max(0,loss-limit),ratio=limit>0?loss/limit:0;
  const level=excess>0?'breach':ratio>=S.nearLimitRatio?'near':'ok';
  const cut=lossPct>0?excess/(lossPct/100):0;
  const rec=level==='breach'
    ?T(`الخسارة المقدرة تتجاوز حد التعرض الداخلي بمقدار ${H.fmtM(excess)}. توصية استرشادية: مراجعة قبول الأخطار الجديدة في هذا النطاق، أو تخفيض التعرض بنحو ${H.fmtM(cut)} من الحدود المكتتبة، أو دراسة ترتيبات إعادة التأمين.`,`Estimated loss exceeds the internal exposure limit by ${H.fmtM(excess)}. Indicative recommendation: review acceptance of new risks in this cluster, reduce exposure by about ${H.fmtM(cut)} of written limits, or consider reinsurance arrangements.`)
    :level==='near'
    ?T('الخسارة المقدرة قريبة من حد التعرض الداخلي. توصية استرشادية: مراقبة التجمع وتدقيق أي أخطار جديدة قبل قبولها.','Estimated loss is close to the internal exposure limit. Indicative recommendation: monitor the cluster and scrutinise new risks before acceptance.')
    :T('الخسارة المقدرة ضمن حد التعرض الداخلي. لا يلزم إجراء، مع استمرار المراقبة.','Estimated loss is within the internal exposure limit. No action required; keep monitoring.');
  return {loss,excess,ratio,level,cut,rec};
};
calc.alerts=function(){
  const out=[];const seen=new Set();
  calc.clusters(calc.portfolio()).forEach(c=>{
    const lim=calc.internalLimit(c.city),sc=calc.scenario(c,{lossPct:S.defaultLossPct,limit:lim});
    if(sc.level==='ok')return;
    const key=c.key+'|'+c.mainHazard+'|'+S.defaultLossPct;seen.add(key);
    out.push({id:'ALT-'+c.id,key,cluster:c,level:sc.level,hazard:c.mainHazard,lossPct:S.defaultLossPct,limit:lim,sc,auto:true});
  });
  (H.db.alerts||[]).forEach(a=>{if(seen.has(a.key))return;const cl=calc.clusters(calc.portfolio()).find(c=>c.key===a.clusterKey);if(!cl)return;const sc=calc.scenario(cl,{lossPct:a.lossPct,limit:a.limit});if(sc.level==='ok')return;seen.add(a.key);out.push({id:a.id,key:a.key,cluster:cl,level:sc.level,hazard:a.hazard,lossPct:a.lossPct,limit:a.limit,sc,auto:false,issuedAt:a.issuedAt})});
  return out.sort((a,b)=>(a.level==='breach'?0:1)-(b.level==='breach'?0:1));
};
calc.issueAlert=function(cluster,hazard,lossPct,limit){
  const key=cluster.key+'|'+hazard+'|'+lossPct;
  if(calc.alerts().some(a=>a.key===key))return false;
  H.db.alerts.push({id:H.nextId('alerts','ALT-M',3),key,clusterKey:cluster.key,hazard,lossPct,limit,issuedAt:H.today()});H.save();return true;
};

/* ----- HIMA CAPITAL: simplified proportional reinsurance simulation ----- */
calc.capital=function({limit,lossPct,retentionPct}){
  const total=limit*lossPct/100,net=total*retentionPct/100,re=total-net;
  return {total,net,re,reSharePct:100-retentionPct,limit,lossPct,retentionPct};
};

/* ----- control KPIs ----- */
calc.control=function(){
  const pol=H.db.policies,active=pol.filter(p=>H.policyStatus(p)==='active');
  const premium=pol.reduce((a,p)=>a+p.premium,0);
  const paid=H.db.claims.filter(c=>c.status==='approved').reduce((a,c)=>a+(Number(c.approved)||0),0);
  const lim=active.reduce((a,p)=>a+p.limit,0);
  const byType={};active.forEach(p=>{const e=H.byId('events',p.eventId);if(!e)return;byType[e.type]=(byType[e.type]||0)+p.limit});
  const alerts=calc.alerts();
  return {insured:active.length,limit:lim,premium,paid,lossRatio:premium?paid/premium*100:0,alerts,byType,
    dna:calc.dna(calc.portfolio()).filter(s=>s.level!=='low'),pendingRescues:H.coll('rescues').filter(r=>r.status==='submitted').length,referrals:H.coll('referrals').length,pendingRequests:H.db.requests.filter(r=>r.status==='pending').length,pendingClaims:H.db.claims.filter(c=>c.status==='under_review').length,acceptedAwaiting:H.db.requests.filter(r=>r.status==='offer_accepted').length};
};

/* ----- HIMA INDEX: independent sector sample (does NOT use the radar portfolio) ----- */
calc.index=function(f={}){
  let rows=D.SEED.idx.filter(r=>(!f.period||f.period==='all'||r.period===f.period)&&(!f.region||f.region==='all'||r.region===f.region)&&(!f.hazard||f.hazard==='all'||r.hazard===f.hazard));
  const insurable=rows.reduce((a,r)=>a+r.insurable,0),covered=rows.reduce((a,r)=>a+r.effective,0),nominal=rows.reduce((a,r)=>a+r.nominal,0);
  const uncovered=Math.max(0,insurable-covered);
  return {rows,insurable:insurable*1e6,covered:covered*1e6,uncovered:uncovered*1e6,nominal:nominal*1e6,excl:rows.reduce((a,r)=>a+r.exclAdj,0)*1e6,dup:rows.reduce((a,r)=>a+r.dupAdj,0)*1e6,gapPct:insurable?uncovered/insurable*100:0};
};

/* ----- HIMA INTELLIGENCE ----- */
calc.intel=function(type){
  const inc=H.db.incidents.filter(i=>i.status==='closed'&&(!type||type==='all'||i.eventType===type));
  const n=inc.length||1;
  const byCause={};inc.forEach(i=>{const c=byCause[i.cause]=byCause[i.cause]||{cause:i.cause,n:0,loss:0,notCov:0};c.n++;c.loss+=i.loss;if(i.coverageStatus!=='covered')c.notCov++});
  const causes=Object.values(byCause).sort((a,b)=>b.n-a.n||b.loss-a.loss);
  const totalLoss=inc.reduce((a,i)=>a+i.loss,0);
  const byType={};inc.forEach(i=>{const t=byType[i.eventType]=byType[i.eventType]||{n:0,loss:0};t.n++;t.loss+=i.loss});
  const claims=H.db.claims.filter(c=>c.status!=='under_review'&&inc.some(i=>i.id===c.incidentId));
  const reasons={covered_peril:0,excluded_or_uncovered:0,rejected_by_insurer:0,partial:0};
  inc.forEach(i=>{if(i.coverageStatus==='partial')reasons.partial++});
  claims.forEach(c=>{const i=inc.find(x=>x.id===c.incidentId);if(c.status==='approved'&&i&&i.coverageStatus!=='partial')reasons.covered_peril++;else if(c.status==='claim_rejected'){const r=i&&i.claimReason;if(r==='excluded_or_uncovered')reasons.excluded_or_uncovered++;else reasons.rejected_by_insurer++}});
  // pricing adequacy by event type (premium vs approved losses)
  const pricing={};
  H.db.policies.forEach(p=>{const e=H.byId('events',p.eventId);if(!e||(type&&type!=='all'&&e.type!==type))return;const x=pricing[e.type]=pricing[e.type]||{type:e.type,premium:0,paid:0,policies:0};x.premium+=p.premium;x.policies++});
  H.db.claims.forEach(c=>{if(c.status!=='approved')return;const e=H.byId('events',c.eventId);if(!e||(type&&type!=='all'&&e.type!==type))return;if(pricing[e.type])pricing[e.type].paid+=Number(c.approved)||0});
  const priceRows=Object.values(pricing).map(x=>{x.lr=x.premium?x.paid/x.premium*100:0;x.verdict=x.lr>65?'review':x.lr<30?'high':'adequate';return x}).sort((a,b)=>b.lr-a.lr);
  // emerging: last 12 months vs the previous 12 months
  const t=day(H.today()),recent={},prior={};
  H.db.incidents.filter(i=>i.status==='closed'&&(!type||type==='all'||i.eventType===type)).forEach(i=>{const d=t-day(i.date);if(d<=365)recent[i.cause]=(recent[i.cause]||0)+1;else if(d<=730)prior[i.cause]=(prior[i.cause]||0)+1});
  const emerging=Object.keys(recent).map(c=>({cause:c,recent:recent[c],prior:prior[c]||0})).filter(x=>x.recent>=2&&x.recent>=x.prior*1.5&&x.recent>x.prior).sort((a,b)=>(b.recent-b.prior)-(a.recent-a.prior));
  const gaps=causes.filter(c=>c.n>=2&&c.notCov/c.n>=.25).map(c=>({cause:c.cause,n:c.n,notCov:c.notCov,share:c.notCov/c.n*100,loss:c.loss}));
  const incomplete=inc.filter(i=>i.complete===false).length;
  const last=inc.map(i=>i.closedAt||i.date).sort().slice(-1)[0]||'—';
  return {inc,n:inc.length,causes,totalLoss,avgSeverity:inc.length?totalLoss/inc.length:0,byType,reasons,priceRows,emerging,gaps,incomplete,last,claims};
};
calc.recommendation=cause=>({
  weather:T('تحديث خطط الطقس ومواعيد الإخلاء المسبق واشتراط خطة بديلة للمواقع الخارجية.','Update weather plans, pre-agreed evacuation triggers and require backup plans for outdoor venues.'),
  crowd_injury:T('مراجعة سعات المسارات وخطط الإسعاف الميداني وتدريب فرق تنظيم الحشود.','Review route capacities, on-site medical plans and crowd-steward training.'),
  equipment_failure:T('اشتراط فحص دوري للمعدات وتوفير معدات احتياطية قبل الفعالية.','Require periodic equipment inspection and standby equipment before the event.'),
  power_outage:T('اشتراط مصدر طاقة احتياطي (مولدات) وخطة تشغيل للطوارئ.','Require backup power (generators) and an emergency operating plan.'),
  supplier_failure:T('تنويع الموردين الحرجين وتوثيق بدائل تعاقدية.','Diversify critical suppliers and document contractual alternatives.'),
  cyber:T('اشتراط ضوابط أمن سيبراني لأنظمة الدخول والمدفوعات والبث، ودراسة تغطية سيبرانية مخصصة.','Require cyber controls for access, transaction and streaming systems; consider a dedicated cyber cover.'),
  fire_property:T('مراجعة تجهيزات الحريق والتخزين والإخلاء وتحديد قيم الممتلكات بدقة.','Review fire protection, storage and evacuation, and value property accurately.'),
  theft_vandalism:T('تعزيز الحراسة وضبط الدخول إلى مناطق التخزين والعرض.','Strengthen guarding and access control to storage and display areas.'),
  access_crowding:T('إعادة تصميم مداخل الحضور وتوزيع أوقات الدخول لتفادي التكدس.','Redesign entrances and stagger entry times to avoid build-up.'),
  heat_illness:T('توفير نقاط تبريد ومياه وإسعاف مبكر وتعديل أوقات الذروة.','Provide cooling points, water, early first aid and adjust peak times.')
}[cause]||T('مراجعة خطة السلامة المرتبطة بهذا السبب.','Review the safety plan related to this cause.'));

/* ----- HIMA DNA (inside Radar): cross-city dependency strands. City is NOT a condition. ----- */
H.coll=n=>(H.db[n]=H.db[n]||[]);
calc.dnaFactors=['supplier','techVendor','infra'];
calc.dnaFactorLabel=t=>({supplier:T('مورد حرج مشترك','Shared critical supplier'),techVendor:T('مزود تقني مشترك','Shared technology vendor'),infra:T('بنية تحتية مشتركة','Shared infrastructure')}[t]||t);
calc.dna=function(items,flt={}){
  const win=S.dnaWindowDays,out=[];
  calc.dnaFactors.forEach(type=>{
    if(flt.factor&&flt.factor!=='all'&&flt.factor!==type)return;
    const m={};items.forEach(e=>{if(e[type])(m[e[type]]=m[e[type]]||[]).push(e)});
    Object.entries(m).forEach(([fid,list])=>{
      list=list.slice().sort((a,b)=>a.start.localeCompare(b.start));
      const chains=[];let ch=[list[0]],maxEnd=list[0].end;
      for(let i=1;i<list.length;i++){const e=list[i];const g=Math.max(0,day(e.start)-day(maxEnd));if(g<=win){ch.push(e);if(e.end>maxEnd)maxEnd=e.end}else{chains.push(ch);ch=[e];maxEnd=e.end}}
      chains.push(ch);
      chains.filter(c=>c.length>=2).forEach(c=>{
        const cities=[...new Set(c.map(e=>e.city))];
        const limit=c.reduce((a,e)=>a+e.limit,0);
        const st={key:'dna|'+type+'|'+fid+'|'+c.map(e=>e.id).join(','),type,factorId:fid,events:c,count:c.length,cities,crossCity:cities.length>1,limit,
          start:c.reduce((m,e)=>e.start<m?e.start:m,c[0].start),end:c.reduce((m,e)=>e.end>m?e.end:m,c[0].end),hasCandidate:c.some(e=>e.candidate)};
        const sc=calc.scenario(st,{lossPct:S.defaultLossPct,limit:S.dnaInternalLimit});
        st.sc=sc;st.level=sc.level==='breach'?'high':sc.level==='near'?'medium':'low';
        // other factors shared by the same events (corroborating links)
        st.also=calc.dnaFactors.filter(t=>t!==type).map(t=>{const ids={};c.forEach(e=>{if(e[t])ids[e[t]]=(ids[e[t]]||0)+1});const rep=Object.entries(ids).filter(([,n])=>n>=2);return rep.length?{type:t,ids:rep}:null}).filter(Boolean);
        out.push(st);
      });
    });
  });
  return out.filter(s=>(!flt.cross||s.crossCity)&&(!flt.city||flt.city==='all'||s.cities.includes(flt.city))&&(!flt.from||s.end>=flt.from)&&(!flt.to||s.start<=flt.to))
    .sort((a,b)=>(b.crossCity-a.crossCity)||b.limit-a.limit);
};
calc.dnaReason=st=>T(`${st.count} فعاليات${st.crossCity?' في '+st.cities.length+' مدن':''} تعتمد على ${calc.dnaFactorLabel(st.type)} (${st.factorId}) وتقع خلال فترات متقاربة (فجوة لا تتجاوز ${S.dnaWindowDays} أيام). تعطل هذا العامل قد يصيبها معًا بغض النظر عن موقعها.`,`${st.count} events${st.crossCity?' across '+st.cities.length+' cities':''} depend on a ${calc.dnaFactorLabel(st.type)} (${st.factorId}) and fall in close periods (gap of at most ${S.dnaWindowDays} days). A failure of this factor can hit them together regardless of location.`);

/* ----- HIMA DECISION (inside Capital): compare risk-treatment alternatives. Advisory only. ----- */
calc.neededCut=(L,lossPct,il)=>{const g=L*lossPct/100;return g>il&&g>0?Math.ceil((g-il)/g*100):0};
calc.decision=function(p){
  const L=Number(p.limit)||0,lp=(Number(p.lossPct)||0)/100,il=Number(p.internalLimit)||0;
  const mk=(id,limit,cess)=>{const gross=limit*lp,re=gross*cess/100,net=gross-re;return {id,limit,gross,re,net,excess:Math.max(0,net-il),within:net<=il}};
  const o=[mk('accept',L,0),mk('reinsure',L,Number(p.cessionPct)||0),mk('cut',L*(1-(Number(p.cutPct)||0)/100),0),mk('move',Math.max(0,L-(Number(p.moveLimit)||0)),0)];
  const base=o[0].net;o.forEach(x=>{x.delta=x.net-base;x.savePct=base?(base-x.net)/base*100:0});
  const best=o.reduce((a,b)=>b.net<a.net-1e-6?b:a,o[0]);
  return {options:o,bestId:best.id,base,tie:o.every(x=>Math.abs(x.net-base)<1e-6)};
};

/* ----- HIMA RESCUE (inside Control): rescue cost vs expected indemnity on cancellation. Advisory only. ----- */
calc.rescue=function({indemnity,rescueCost,residual}){
  const I=Number(indemnity)||0,C=Number(rescueCost)||0,R=Number(residual)||0,total=C+R,saving=I-total;
  return {indemnity:I,cost:C,residual:R,total,saving,reductionPct:I>0?saving/I*100:0,best:total<I?'rescue':total>I?'cancel':'equal'};
};
calc.rescueDefaults=function(eventId){
  const e=H.byId('events',eventId);const pols=H.db.policies.filter(p=>p.eventId===eventId&&H.policyStatus(p)==='active');const p=pols[0];
  if(!e||!p)return null;
  const covered=p.coverages.includes('cancellation');
  const base=Math.min(p.limit,e.exposure||e.budget||p.limit);
  const indemnity=covered?Math.round(base*S.rescueIndemnityPct/100):0;
  return {event:e,policy:p,covered,indemnity,rescueCost:Math.round(indemnity*S.rescueCostPct/100),residual:Math.round(indemnity*S.rescueResidualPct/100)};
};

/* ----- HIMA PRODUCT LAB (inside Index): preliminary product opportunities from gaps. ----- */
calc.PRODUCTS={
 weather:[['تغطية انقطاع الطقس بمؤشر معياري','Parametric weather-disruption cover'],['أمطار أو عواصف أو حرارة تتجاوز عتبة متفق عليها','Rain, storm or heat beyond an agreed threshold']],
 crowd_injury:[['تغطية إصابات الحشود الموسّعة','Extended crowd-injury cover'],['إصابات الحضور في الازدحام والتدافع','Audience injuries in crowding and stampedes']],
 equipment_failure:[['تغطية أعطال المعدات الحرجة وتكلفة البديل','Critical-equipment failure & replacement cover'],['عطل المعدات الأساسية وتكلفة استئجار البديل','Failure of key equipment and standby hire cost']],
 power_outage:[['تغطية انقطاع الطاقة والخدمات','Power & utilities interruption cover'],['انقطاع الكهرباء والمياه وتكلفة المولدات','Power or utility outage and generator cost']],
 supplier_failure:[['تغطية تعطل المورد الحيوي','Critical-supplier failure cover'],['إخلال مورد حرج يوقف أو يقلّص الفعالية','A critical supplier failure that stops or curtails the event']],
 cyber:[['تغطية سيبرانية للفعاليات','Event cyber cover'],['تعطل أنظمة الدخول والمعاملات والبث','Failure of access, transaction and streaming systems']],
 fire_property:[['تغطية الأضرار المادية المؤقتة للمنشآت','Temporary-structure physical damage cover'],['حريق وأضرار المنشآت والتجهيزات المؤقتة','Fire and damage to temporary structures and fit-out']],
 theft_vandalism:[['تغطية السرقة والتخريب في الفعاليات','Event theft & vandalism cover'],['سرقة وتخريب الأصول في مناطق العرض والتخزين','Theft and vandalism of assets in display and storage areas']],
 access_crowding:[['تغطية تكدس المداخل والتدافع','Entrance-crowding cover'],['إصابات وتعطل بسبب تكدس المداخل','Injury and disruption from entrance build-up']],
 heat_illness:[['تغطية الإجهاد الحراري للحضور','Audience heat-illness cover'],['حالات الإجهاد الحراري وتكلفة الإسعاف والإخلاء','Heat illness cases, first aid and evacuation costs']]
};
calc.productLab=function(type){
  const a=calc.intel(type||'all');
  const opps=a.gaps.map(g=>{
    const rows=a.inc.filter(i=>i.cause===g.cause&&i.coverageStatus!=='covered');
    const notCov=rows.filter(i=>i.coverageStatus==='not_covered').length,partial=rows.filter(i=>i.coverageStatus==='partial').length;
    const uncoveredLoss=rows.reduce((s,i)=>s+Math.max(0,(i.loss||0)-(i.paid||0)),0);
    const tm={};a.inc.filter(i=>i.cause===g.cause).forEach(i=>tm[i.eventType]=(tm[i.eventType]||0)+1);
    const pr=calc.PRODUCTS[g.cause]||[['منتج مقترح للدراسة','Proposed product for study'],['خطر غير مغطى بالشكل الكافي','Insufficiently covered risk']];
    return {cause:g.cause,cases:g.n,affected:g.notCov,notCov,partial,share:g.share,uncoveredLoss,targets:Object.entries(tm).sort((x,y)=>y[1]-x[1]),product:pr[0],risk:pr[1]};
  }).sort((x,y)=>y.affected-x.affected||y.uncoveredLoss-x.uncoveredLoss);
  return {opps,total:a.n,incomplete:a.incomplete};
};
calc.indexReasons=function(f){
  const r=calc.index(f||{}),m={};
  r.rows.forEach(x=>{const c=m[x.coverageType]=m[x.coverageType]||{type:x.coverageType,ins:0,nom:0,excl:0,dup:0,eff:0};c.ins+=x.insurable;c.nom+=x.nominal;c.excl+=x.exclAdj;c.dup+=x.dupAdj;c.eff+=x.effective});
  return Object.values(m).map(c=>({...c,short:Math.max(0,c.ins-c.nom),gap:c.ins?Math.max(0,c.ins-c.eff)/c.ins*100:0})).sort((a,b)=>b.gap-a.gap);
};

/* ----- unified risk file for one event ----- */
calc.riskFile=function(eventId){
  const e=H.byId('events',eventId);if(!e)return null;
  const rs=calc.riskScore(e);
  const reqs=H.db.requests.filter(r=>r.eventId===eventId),pols=H.db.policies.filter(p=>p.eventId===eventId);
  const incs=H.db.incidents.filter(i=>i.eventId===eventId),cls=H.db.claims.filter(c=>c.eventId===eventId);
  const items=calc.portfolio();const cand=reqs.filter(r=>r.status==='pending'||r.status==='offers_sent'||r.status==='offer_accepted').map(calc.candidateFromRequest).filter(Boolean);
  const all=items.filter(x=>!cand.some(c=>c.id===x.id)).concat(cand);
  const cl=calc.clusters(all).filter(c=>c.events.some(x=>x.id===eventId));
  return {event:e,risk:rs,requests:reqs,policies:pols,incidents:incs,claims:cls,clusters:cl};
};
})();
