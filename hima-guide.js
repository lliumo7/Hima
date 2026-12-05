/* HIMA — insurer portal usage guide (V3.5). Display/explanation layer only:
   it adds help content, status "required action" labels and first-visit guidance.
   It does not change data, calculations, permissions or any existing function. */
(function(){
'use strict';
const H=window.HIMA,{T,esc}=H,$=id=>document.getElementById(id);
const LS='hima:guideSeen:v1';
const seen=()=>{try{return localStorage.getItem(LS)==='1'}catch(e){return false}};
const markSeen=()=>{try{localStorage.setItem(LS,'1')}catch(e){}};
const NAME=id=>{const m=H.MENU.insurer.find(x=>x[0]===id);return m?T(m[2],m[3]):id};
const btn=(page,label,cls)=>`<button type="button" class="btn ${cls||'secondary'}" onclick="HIMA.guideGo('${page}')">${esc(label)}</button>`;

/* ---------- content ---------- */
const flow=()=>[
 {q:T('كيف يصل طلب تأمين جديد من المنظّم؟','How does a new insurance request arrive from an organizer?'),
  where:['insurerRequests',T('طلبات تأمين الفعاليات','Event insurance requests')],
  how:T('المنظّم يسجّل فعاليته ثم يقدّم «طلب تأمين» من بوابته (الفعالية، التغطيات المطلوبة، الحد). بمجرد تقديمه يُحفظ الطلب بحالة «قيد مراجعة شركة التأمين» ويظهر عندك مباشرة.','The organizer registers an event and submits an “insurance request” from their portal (event, requested covers, limit). Once submitted it is saved as “Under insurer review” and appears on your side straight away.'),
  note:T('في هذا النموذج التجريبي لا توجد رسائل بريد أو إشعارات خارجية؛ الظهور يتم داخل المنصة فقط. وللتجربة: ادخل بوابة المنظّم وقدّم طلبًا ثم عُد إلى هنا.','In this prototype there are no emails or external notifications; requests only appear inside the platform. To try it: enter the organizer portal, submit a request, then come back here.')},
 {q:T('أين تظهر الطلبات الجديدة؟','Where do new requests appear?'),
  where:['insurerRequests',T('طلبات تأمين الفعاليات','Event insurance requests')],
  how:T('في ثلاثة أماكن: (1) بطاقة «طلبات قيد المراجعة» ضمن «تحتاج انتباهك» في الصفحة الرئيسية، (2) عدّاد الخطوة 1 في «ابدأ من هنا»، (3) قائمة الطلبات نفسها — الأحدث أولًا ويمكن تصفيتها بالحالة.','In three places: (1) the “Requests pending review” tile under “Needs your attention” on the home page, (2) the step-1 counter in “Start here”, (3) the requests list itself — newest first, filterable by status.'),
  note:''},
 {q:T('كيف أفتح الطلب وأطّلع على تفاصيل الفعالية؟','How do I open a request and read the event details?'),
  where:['insurerRequests',T('طلبات تأمين الفعاليات','Event insurance requests')],
  how:T('اضغط على الطلب في القائمة. تظهر صفحة التفاصيل: المنظّم والمدينة والموقع والفترة والحد المطلوب والتغطيات المطلوبة ومؤشر الخطورة، وأسفلها «سجل الطلب» بتواريخ كل خطوة. زر «ملف المخاطر» يفتح الملف الموحد للفعالية.','Click the request in the list. The detail page shows organizer, city, venue, period, requested limit, requested covers and the risk score, with a “Timeline” of every step below. The “Risk file” button opens the event’s unified file.'),
  note:''},
 {q:T('كيف أراجع المخاطر وأقيّمها؟','How do I review and assess the risks?'),
  where:['insurerRadar','HIMA RADAR'],
  how:T('من صفحة الطلب استخدم زرّين: «فحص تراكم المخاطر» (يفتح الرادار ومعه الطلب كفعالية مرشّحة لترى هل تتجمع مع فعاليات أخرى مؤمّنة) و«تحليل التعرض المالي» (يفتح كابيتال بالحد المطلوب لترى صافي الخسارة بعد إعادة التأمين). راجع أيضًا مؤشر الخطورة وملف المخاطر.','From the request page use two buttons: “Check risk accumulation” (opens Radar with the request as a candidate event, to see whether it clusters with other insured events) and “Analyse financial exposure” (opens Capital with the requested limit, to see your net loss after reinsurance). Also read the risk score and the risk file.'),
  note:T('النتائج استرشادية لدعم قرارك؛ لا يمنع النظام ولا يفرض أي قرار بسببها.','Results are advisory to support your decision; the system never blocks or forces a decision because of them.')},
 {q:T('كيف أحدد التغطية والسعر؟','How do I set the cover and the price?'),
  where:['insurerRequests',T('طلبات تأمين الفعاليات — «إعداد عرض سعر»','Event insurance requests — “Prepare a quotation”')],
  how:T('في بطاقة «إعداد عرض سعر» تدخل: اسم الخيار، حد التغطية، القسط، نسبة التحمل، تاريخ الصلاحية، الاستثناءات، والتغطيات المشمولة. يمكنك إضافة أكثر من خيار (مثل خيار اقتصادي وخيار شامل) ليقارن بينها المنظّم.','In the “Prepare a quotation” card you enter: option name, coverage limit, premium, deductible %, expiry date, exclusions and the covers included. You can add several options (e.g. economy and comprehensive) for the organizer to compare.'),
  note:T('السعر يُدخله الموظف يدويًا. تظهر أرقام «القسط الاسترشادي» التجريبية كمرجع فقط، وليست مرتبطة بنتائج كابيتال أو الذكاء التأميني تلقائيًا.','The price is typed in by you. The demo “indicative premium” figure is a reference only and is not automatically linked to Capital or Intelligence results.')},
 {q:T('كيف أوافق على الطلب أو أرفضه؟','How do I approve or decline the request?'),
  where:['insurerRequests',T('طلبات تأمين الفعاليات','Event insurance requests')],
  how:T('الموافقة = «إرسال العروض إلى المنظّم» بعد إضافتها للمسودة؛ ثم يقبل المنظّم أحد العروض من بوابته. الرفض = بطاقة «قرار الرفض»: اكتب السبب (إلزامي) ثم أكّد، ويظهر السبب للمنظّم.','Approving = “Send offers to the organizer” after adding them to the draft; the organizer then accepts one offer in their own portal. Declining = the “Decline decision” card: write the reason (mandatory) and confirm; the organizer sees the reason.'),
  note:T('لا يوجد زر «قبول» مباشر ولا قرار آلي: قبول المنظّم للعرض هو الذي ينقل الطلب إلى «بانتظار الوثيقة».','There is no direct “Accept” button and no automatic decision: the organizer accepting an offer is what moves the request to “awaiting policy”.')},
 {q:T('كيف أُصدر الوثيقة وأتابعها؟','How do I issue the policy and follow it up?'),
  where:['insurerPolicies',T('الوثائق والتغطيات','Policies & coverage')],
  how:T('عندما تصبح الحالة «تم قبول عرض — بانتظار الوثيقة» يظهر الطلب في أعلى صفحة الوثائق (وفي بطاقة «إصدار الوثيقة» داخل الطلب). اضغط «إصدار الوثيقة» فتُنشأ وثيقة بالحد والقسط والتحمل من العرض المقبول. بعدها تتابعها في جدول الوثائق وتصفّيها بالحالة (سارية/منتهية) وتفتح تفاصيلها.','When the status is “Offer accepted — awaiting policy”, the request appears at the top of the Policies page (and in the “Issue policy” card inside the request). Press “Issue policy” to create a policy with the limit, premium and deductible of the accepted offer. Then follow it in the policies table, filter by status (active/expired) and open its details.'),
  note:T('الوظائف المتاحة: الإصدار والعرض والمتابعة. لا توجد في النموذج وظائف إلغاء الوثيقة أو الملاحق أو التجديد من صفحة الوثائق.','Available: issue, view and follow-up. The prototype has no policy cancellation, endorsement or renewal function on the Policies page.')},
 {q:T('كيف أتعامل مع الحوادث والمطالبات بعد ذلك؟','How do I handle incidents and claims afterwards?'),
  where:['insurerClaims',T('مطالبات الفعاليات','Event claims')],
  how:T('المنظّم يسجّل الحادث ثم يقدّم مطالبة مرتبطة بوثيقته. تظهر المطالبة عندك «قيد المراجعة» ومعها فحص استرشادي (هل التغطية مشمولة؟ هل الحادث ضمن فترة الوثيقة؟ هل المبلغ ضمن الحد؟). تُدخل المبلغ المعتمد وملاحظة، ثم «اعتماد» أو «رفض» (السبب إلزامي). عند القرار يُغلق الحادث تلقائيًا ويصبح متاحًا لـ HIMA INTELLIGENCE. سجل الحوادث يعرض كل الحوادث وحالتها.','The organizer logs an incident and then submits a claim linked to their policy. It shows up “Under review” with an advisory check (is the cover included? is the incident within the policy period? is the amount within the limit?). You enter the approved amount and a note, then “Approve” or “Reject” (a reason is mandatory). On decision the linked incident closes automatically and becomes available to HIMA INTELLIGENCE. The Incident register lists all incidents and their status.'),
  note:T('القرار يُسجَّل في النظام فقط؛ لا يوجد في النموذج تنفيذ دفع فعلي أو ربط مصرفي.','The decision is recorded in the system only; the prototype performs no real payment or banking link.')}];

const STAT=()=>[
 ['pending',T('قيد مراجعة شركة التأمين','Under insurer review'),T('أنت','You'),T('راجع الطلب ثم أرسل عرضًا أو ارفضه بسبب.','Review it, then send an offer or decline with a reason.'),'insurerRequests'],
 ['offers_sent',T('تم إرسال العروض','Offers sent'),T('المنظّم','Organizer'),T('لا إجراء منك الآن؛ بانتظار قرار المنظّم.','Nothing for you now; waiting for the organizer’s decision.'),'insurerRequests'],
 ['offer_accepted',T('تم قبول عرض — بانتظار الوثيقة','Offer accepted — awaiting policy'),T('أنت','You'),T('أصدر الوثيقة من صفحة الوثائق أو من الطلب.','Issue the policy from the Policies page or from the request.'),'insurerPolicies'],
 ['policy_issued',T('وثيقة صادرة','Policy issued'),'—',T('لا إجراء على الطلب؛ تابع الحوادث والمطالبات إن وُجدت.','Nothing on the request; follow incidents and claims if any.'),'insurerClaims'],
 ['rejected',T('مرفوض من شركة التأمين','Declined by insurer'),'—',T('مغلق. السبب ظاهر للمنظّم.','Closed. The reason is visible to the organizer.'),'insurerRequests'],
 ['offers_declined',T('رفض المنظّم العروض','Offers declined by organizer'),'—',T('مغلق. يمكنك مراجعة العروض في تفاصيل الطلب.','Closed. You can review the offers in the request details.'),'insurerRequests']];
const statMap=()=>Object.fromEntries(STAT().map(s=>[s[0],s]));

const GLOSS=()=>[
 [T('الطلب','Request'),T('طلب من منظّم لتأمين فعالية معيّنة بحد وتغطيات محددة.','A organizer’s application to insure one event with a given limit and covers.')],
 [T('العرض (عرض السعر)','Offer (quotation)'),T('خيار تقدّمه الشركة: حد وقسط وتحمّل وصلاحية. للطلب الواحد أكثر من عرض.','An option you propose: limit, premium, deductible and validity. One request can have several offers.')],
 [T('حد التغطية','Coverage limit'),T('أقصى مبلغ تتحمله الوثيقة.','The maximum amount the policy will bear.')],
 [T('القسط','Premium'),T('ما يدفعه المنظّم مقابل التأمين.','What the organizer pays for the insurance.')],
 [T('التحمّل','Deductible'),T('نسبة من الخسارة يتحملها المؤمَّن له قبل أن تدفع الشركة.','The share of a loss the insured bears before the insurer pays.')],
 [T('الوثيقة','Policy'),T('عقد التأمين الصادر بعد قبول المنظّم لعرض.','The insurance contract issued after the organizer accepts an offer.')],
 [T('الحادث','Incident'),T('واقعة حدثت في فعالية (حريق، طقس، عطل…). قد يُقدَّم عنها مطالبة.','Something that happened at an event (fire, weather, failure…). A claim may follow.')],
 [T('المطالبة','Claim'),T('طلب تعويض عن حادث مرتبط بوثيقة؛ تقرر الشركة اعتمادها أو رفضها.','A request for compensation for an incident under a policy; you approve or reject it.')],
 [T('التعرّض','Exposure'),T('مجموع حدود التغطية المعرّضة لخطر واحد (مدينة، فترة، مورّد…).','The total of coverage limits exposed to one risk (city, period, supplier…).')],
 [T('تراكم المخاطر','Risk accumulation'),T('تجمّع فعاليات مؤمّنة في المكان والزمن نفسيهما أو على المورد نفسه، فتتحقق خسائرها معًا بحدث واحد.','Insured events clustered in the same place and time, or on the same supplier, so one event can hit them together.')],
 [T('حد التعرّض الداخلي','Internal exposure limit'),T('سقف تضعه الشركة لما تتحمله من خسارة محتملة في مدينة أو مجموعة؛ قيم تجريبية في هذا النموذج.','A ceiling the company sets for the probable loss it will carry in a city or cluster; demo values in this prototype.')],
 [T('نسبة الخسارة المحتملة','Probable loss %'),T('افتراض: كم من الحد قد يُخسر عند وقوع الحدث (الافتراضي 60%).','An assumption: how much of the limit may be lost when the event happens (default 60%).')],
 [T('الاحتفاظ','Retention'),T('الجزء من الخسارة الذي تتحمله الشركة بنفسها.','The part of a loss the company keeps for itself.')],
 [T('إعادة التأمين','Reinsurance'),T('نقل جزء من الخسارة إلى معيد تأمين مقابل تكلفة.','Passing part of a loss to a reinsurer in return for a cost.')],
 [T('الفجوة التأمينية','Insurance gap'),T('الفرق بين القيمة المعرّضة القابلة للتأمين وما تغطيه الوثائق فعلًا.','The difference between insurable exposed value and what policies actually cover.')],
 [T('HIMA DNA','HIMA DNA'),T('كشف الاعتماد المشترك (مورّد، مزوّد تقني، بنية) بين فعاليات في مدن مختلفة.','Detecting shared dependency (supplier, tech vendor, infrastructure) between events in different cities.')],
 [T('نسبة الخسارة','Loss ratio'),T('المطالبات المعتمدة ÷ الأقساط.','Approved claims ÷ premiums.')],
 [T('كفاية التسعير','Pricing adequacy'),T('مقارنة الأقساط بالخسائر المدفوعة لكل نوع فعالية.','Premiums compared with paid losses for each event type.')],
 [T('الإحالة','Referral'),T('سجل يُنشأ من كابيتال أو الإنقاذ لتوثيق بديل تقترحه للمكتتب. هو تسجيل فقط.','A record created from Capital or Rescue documenting an option you propose to the underwriter. It is a record only.')],
 ['Demo',T('بيانات تجريبية للعرض وليست بيانات حقيقية.','Illustrative data, not real data.')]];

/* per-section help: what / when / how / next / terms / limits / example */
const HELP=()=>({
 insurer:{what:T('الصفحة الرئيسية: تجمع ما يحتاج انتباهك اليوم وتفتح لك بقية الأقسام.','The home page: gathers what needs attention today and opens the other sections.'),
  when:T('ابدأ منها كل مرة تدخل فيها البوابة.','Start here every time you enter the portal.'),
  how:[T('اقرأ «ابدأ من هنا» ثم رقم «طلبات قيد المراجعة».','Read “Start here”, then the “Requests pending review” number.'),T('افتح بطاقات «تحتاج انتباهك» واحدة واحدة (طلبات، وثائق، مطالبات، إنقاذ، إحالات).','Open the “Needs your attention” tiles one by one (requests, policies, claims, rescue, referrals).'),T('راجع تنبيهات التراكم والترابط، ثم الفعاليات المؤمّنة.','Check accumulation and dependency alerts, then the insured events.')],
  next:['insurerRequests',T('افتح طلبات التأمين','Open insurance requests')],terms:['Demo',T('تراكم المخاطر','Risk accumulation'),'HIMA DNA'],
  limits:[T('الأرقام محسوبة من بيانات العرض التجريبية في متصفحك.','Figures are calculated from the demo data in your browser.')],
  ex:T('مثال: يظهر «1» على «مطالبات قيد المراجعة» ← اضغطه ← تفتح صفحة المطالبات وفيها المطالبة المنتظرة.','Example: “1” appears on “Claims under review” → click it → the Claims page opens with the pending claim.')},
 insurerRequests:{what:T('مكان استقبال طلبات المنظّمين ومراجعتها وتسعيرها وإرسال العروض أو رفضها وإصدار الوثيقة بعد قبول المنظّم.','Where you receive organizer requests, review, price them, send offers or decline, and issue the policy after the organizer accepts.'),
  when:T('يوميًا؛ هي الخطوة الأولى في دورة العمل.','Daily; it is step one of the work cycle.'),
  how:[T('اختر طلبًا بحالة «قيد مراجعة» واضغطه.','Pick a request with status “Under review” and open it.'),T('اقرأ التفاصيل ومؤشر الخطورة؛ استخدم «فحص تراكم المخاطر» و«تحليل التعرض المالي».','Read the details and risk score; use “Check risk accumulation” and “Analyse financial exposure”.'),T('أضف عرضًا أو أكثر ثم «إرسال العروض»، أو اكتب سببًا و«ارفض».','Add one or more offers then “Send offers”, or write a reason and decline.'),T('بعد قبول المنظّم: اضغط «إصدار الوثيقة».','After the organizer accepts: press “Issue policy”.')],
  next:['insurerPolicies',T('متابعة الوثائق','Follow policies')],terms:[T('الطلب','Request'),T('العرض (عرض السعر)','Offer (quotation)'),T('التحمّل','Deductible'),T('القسط','Premium')],
  limits:[T('لا قرار آلي؛ كل قبول أو رفض بيدك.','No automatic decision; every accept/decline is yours.'),T('السعر يدويًا.','The price is entered by hand.')],
  ex:T('مثال: طلب بحد 20 مليون ← عرض «اقتصادي» بحد 10 مليون وعرض «شامل» بحد 20 مليون ← إرسال ← ينتظر المنظّم.','Example: a request for SAR 20M → an “economy” offer for SAR 10M and a “comprehensive” one for SAR 20M → send → wait for the organizer.')},
 insurerRadar:{what:T('يراقب المحفظة المؤمّنة: هل تتجمع فعاليات في المدينة والفترة نفسيهما (تبويب التجمع الجغرافي والزمني)، أو تعتمد على مورّد/مزوّد/بنية واحدة ولو في مدن مختلفة (HIMA DNA).','Watches the insured portfolio: do events cluster in the same city and period (Geographic & time tab), or depend on one supplier/vendor/infrastructure even across cities (HIMA DNA).'),
  when:T('قبل قبول خطر جديد، وعند ظهور تنبيه في الصفحة الرئيسية.','Before accepting a new risk, and when an alert appears on the home page.'),
  how:[T('اختر تجمعًا من القائمة؛ ستظهر فعالياته وإجمالي حدوده وخسارته المحتملة مقابل حدك الداخلي.','Select a cluster; you see its events, total limits and probable loss against your internal limit.'),T('معنى تنبيه «تجاوز»: الخسارة المحتملة للتجمع أعلى من الحد الداخلي؛ «اقتراب»: بين 85% والحد.','“Exceeded” means the cluster’s probable loss is above the internal limit; “approaching” means between 85% and the limit.'),T('عند ظهور تنبيه: افتح التفاصيل، ثم «محاكاة في كابيتال» لترى أثر إعادة التأمين أو تقليل الحد.','When an alert appears: open the details, then “Simulate in Capital” to see the effect of reinsurance or a lower limit.')],
  next:['insurerCapital',T('جرّب الأثر المالي في كابيتال','Test the financial effect in Capital')],terms:[T('التعرّض','Exposure'),T('تراكم المخاطر','Risk accumulation'),T('حد التعرّض الداخلي','Internal exposure limit'),'HIMA DNA'],
  limits:[T('تحليل وتنبيه فقط؛ لا يرفض طلبًا ولا يغيّر وثيقة.','Analysis and alerts only; it never declines a request or changes a policy.'),T('الحدود الداخلية قيم تجريبية.','Internal limits are demo values.')],
  ex:T('مثال: 5 فعاليات في الرياض بحدود 150 مليون × خسارة محتملة 60% = 90 مليون، والحد الداخلي 70 مليون ← «تجاوز» ← تحاكي في كابيتال.','Example: 5 events in Riyadh with SAR 150M limits × 60% probable loss = SAR 90M against a SAR 70M internal limit → “Exceeded” → simulate in Capital.')},
 insurerCapital:{what:T('يحسب صافي خسارتك بعد إعادة التأمين لخطر أو تجمّع، ويقارن بدائل (قبول كما هو، إعادة تأمين، تقليل الحد، نقل/إعادة جدولة).','Calculates your net loss after reinsurance for a risk or cluster, and compares alternatives (accept as is, reinsure, cut the limit, move/reschedule).'),
  when:T('بعد تنبيه الرادار أو قبل إرسال عرض بحد كبير.','After a Radar alert or before sending an offer with a large limit.'),
  how:[T('اختر المصدر (طلب أو تجمّع) وعدّل الحد ونسبة الخسارة ونسبة إعادة التأمين.','Pick the source (request or cluster) and edit the limit, loss % and reinsurance share.'),T('اقرأ جدول «البدائل»: الصافي لكل بديل وأيّها يعيدك تحت الحد.','Read the “Alternatives” table: net for each option and which brings you under the limit.'),T('خذ القرار بنفسك، ثم عدّل حد العرض في صفحة الطلب إن لزم.','Decide yourself, then adjust the offer limit on the request page if needed.')],
  next:['insurerRequests',T('طبّق القرار على عرض الطلب','Apply the decision to the request’s offer')],terms:[T('الاحتفاظ','Retention'),T('إعادة التأمين','Reinsurance'),T('نسبة الخسارة المحتملة','Probable loss %'),T('الإحالة','Referral')],
  limits:[T('استرشادي: تكلفة إعادة التأمين والأقساط وتكاليف إعادة الجدولة غير محسوبة (ويُذكر ذلك على الشاشة).','Advisory: reinsurance cost, premiums and rescheduling costs are not included (stated on screen).'),T('لا يغيّر العروض تلقائيًا.','It does not change offers automatically.'),T('«الإحالة» تسجيل فقط؛ لا توجد شاشة اعتماد لها.','“Referral” is a record only; there is no approval screen for it.')],
  ex:T('مثال: خسارة محتملة 90 مليون، إعادة تأمين 60% ← صافيك 36 مليون (تحت الحد 70 مليون).','Example: SAR 90M probable loss, 60% reinsured → your net is SAR 36M (under the SAR 70M limit).')},
 insurerIndex:{what:T('يقيس الفجوة التأمينية: ما القيمة المعرّضة القابلة للتأمين مقابل ما تغطيه الوثائق، وفي أي نوع فعاليات الفجوة أكبر. ومعه «مختبر المنتجات» لاقتراح فرص منتجات أولية.','Measures the insurance gap: insurable exposed value versus what policies cover, and where the gap is largest. “Product Lab” suggests preliminary product opportunities.'),
  when:T('عند التخطيط لمنتجات أو أسواق جديدة، لا عند تسعير طلب محدد.','When planning products or markets, not when pricing a specific request.'),
  how:[T('اقرأ الفجوة الإجمالية ثم الفجوة حسب النوع.','Read the overall gap, then the gap by type.'),T('في تبويب «مختبر المنتجات» راجع الفرص المقترحة وأضف ما يهمك إلى «قائمة الدراسة».','In the “Product Lab” tab review the suggested opportunities and add the ones that matter to the “study list”.')],
  next:['insurerIntelligence',T('تحقق من الأسباب في قاعدة الذكاء','Check the causes in the intelligence base')],terms:[T('الفجوة التأمينية','Insurance gap')],
  limits:[T('يعمل على عيّنة قطاعية افتراضية مستقلة عن محفظتك، وليس رقمًا وطنيًا.','Works on a hypothetical sector sample independent of your portfolio; not a national figure.'),T('فرص المنتجات أولية وليست منتجات جاهزة، وقائمة الدراسة محلية.','Product opportunities are preliminary, not ready products; the study list is local.')],
  ex:T('مثال: فجوة كبيرة في «إلغاء الفعاليات بسبب الطقس» ← تضيفها لقائمة الدراسة ← تُراجع لاحقًا مع فريق المنتجات.','Example: a large gap in weather cancellation → add it to the study list → review later with the product team.')},
 insurerIntelligence:{what:T('يحوّل الحوادث والمطالبات المغلقة إلى مؤشرات: أكثر أسباب الخسائر تكرارًا، شدة الخسارة، أسباب رفض المطالبات، كفاية التسعير، مخاطر ناشئة، فجوات منتجات، وتوصيات وقائية.','Turns closed incidents and claims into indicators: most frequent loss causes, severity, claim-rejection reasons, pricing adequacy, emerging risks, product gaps and preventive recommendations.'),
  when:T('دوريًا لمراجعة الأسعار والشروط، وبعد إغلاق عدد جيد من المطالبات.','Periodically to review prices and terms, and after a fair number of claims are closed.'),
  how:[T('اختر نوع الفعالية أو «الكل».','Choose an event type or “All”.'),T('اقرأ «كفاية التسعير»: نسبة الخسارة أعلى من 65% تعني مراجعة السعر، وأقل من 30% قد تعني تسعيرًا مرتفعًا.','Read “Pricing adequacy”: a loss ratio above 65% means review the price; below 30% may mean high pricing.'),T('استفد من التوصيات الوقائية عند وضع شروط التغطية.','Use the preventive recommendations when setting cover conditions.')],
  next:['insurerRequests',T('طبّق ما تعلمته على عرض جديد','Apply what you learned to a new offer')],terms:[T('نسبة الخسارة','Loss ratio'),T('كفاية التسعير','Pricing adequacy')],
  limits:[T('قواعد حسابية بسيطة على بيانات تجريبية؛ لا يوجد نموذج ذكاء اصطناعي أو تعلّم آلي.','Simple calculation rules on demo data; no AI model or machine learning.'),T('لا يغيّر الأسعار تلقائيًا.','It does not change prices automatically.')],
  ex:T('مثال: نوع «حفلة غنائية» نسبة خسارته 80% ← تراجع السعر عند العرض القادم لهذا النوع.','Example: the “concert” type shows an 80% loss ratio → review pricing on the next offer for that type.')},
 insurerPolicies:{what:T('سجل الوثائق الصادرة، وقائمة «بانتظار الإصدار» للطلبات التي قبل المنظّم عرضها.','The register of issued policies, and the “Awaiting issuance” list for requests whose offer the organizer accepted.'),
  when:T('عند قبول المنظّم لعرض، ولمتابعة الوثائق السارية والمنتهية.','When an organizer accepts an offer, and to follow active and expired policies.'),
  how:[T('في «بانتظار الإصدار» اضغط «إصدار الوثيقة».','In “Awaiting issuance” press “Issue policy”.'),T('صفّ الجدول بالحالة وافتح «التفاصيل» لترى الحوادث والمطالبات المرتبطة وملف المخاطر.','Filter the table by status and open “Details” to see linked incidents, claims and the risk file.')],
  next:['insurerClaims',T('تابع المطالبات','Follow claims')],terms:[T('الوثيقة','Policy'),T('حد التغطية','Coverage limit'),T('التحمّل','Deductible')],
  limits:[T('لا يوجد إلغاء أو ملاحق أو تجديد في هذه الصفحة.','No cancellation, endorsement or renewal on this page.')],
  ex:T('مثال: طلب «بانتظار الإصدار» ← إصدار ← تظهر وثيقة HIMA-EVT-POL-… بحالة «قادمة» أو «سارية».','Example: a request “awaiting issuance” → issue → a HIMA-EVT-POL-… policy appears as “Upcoming” or “Active”.')},
 insurerClaims:{what:T('مراجعة مطالبات المنظّمين واتخاذ قرار الاعتماد أو الرفض.','Review organizers’ claims and decide to approve or reject.'),
  when:T('عندما تظهر مطالبة «قيد المراجعة» في الصفحة الرئيسية.','When a claim “Under review” shows on the home page.'),
  how:[T('اقرأ بطاقة المطالبة والفحص الاسترشادي (✓/✗).','Read the claim card and the advisory check (✓/✗).'),T('أدخل المبلغ المعتمد (لا يتجاوز المطالب به ولا حد الوثيقة) وملاحظة.','Enter the approved amount (not above the claimed amount or the policy limit) and a note.'),T('اضغط «اعتماد» أو «رفض» (السبب إلزامي).','Press “Approve” or “Reject” (a reason is mandatory).')],
  next:['insurerIntelligence',T('شاهد أثر المطالبات المغلقة في الذكاء التأميني','See the effect of closed claims in Intelligence')],terms:[T('المطالبة','Claim'),T('الحادث','Incident')],
  limits:[T('الفحص استرشادي والقرار لك.','The check is advisory; the decision is yours.'),T('لا يوجد دفع فعلي.','No real payment.')],
  ex:T('مثال: مطالبة 800 ألف وتحمّل 10% ← المبلغ المقترح 720 ألفًا ← تعتمد ← يُغلق الحادث.','Example: a SAR 800k claim with 10% deductible → suggested SAR 720k → approve → the incident closes.')},
 insurerIncidents:{what:T('سجل كل حوادث الفعاليات وارتباطها بالفعالية والوثيقة والمطالبة.','The register of all event incidents and their link to event, policy and claim.'),
  when:T('لمتابعة ما وقع فعليًا وهل قُدمت مطالبة له.','To follow what actually happened and whether a claim was filed.'),
  how:[T('صفّ بنوع الفعالية أو الحالة (مفتوح/مغلق).','Filter by event type or status (open/closed).'),T('الحوادث المفتوحة بلا قرار مطالبة؛ تُغلق عند اعتماد أو رفض مطالبتها.','Open incidents have no claim decision; they close when their claim is approved or rejected.')],
  next:['insurerClaims',T('راجع المطالبة المرتبطة','Review the linked claim')],terms:[T('الحادث','Incident'),T('المطالبة','Claim')],
  limits:[T('تسجيل الحوادث يتم من بوابة المنظّم؛ هذه الصفحة للاطلاع والمتابعة.','Incidents are logged from the organizer portal; this page is for viewing and follow-up.')],
  ex:T('مثال: حادث «انقطاع كهرباء» مفتوح ← يقدّم المنظّم مطالبة ← تقرر ← يصبح «مغلق» ويدخل التحليل.','Example: an open “power outage” incident → the organizer files a claim → you decide → it becomes “Closed” and enters the analysis.')},
 insurerReports:{what:T('ملخص المحفظة: الفعاليات والأقساط والحدود والمطالبات ومؤشرات التراكم والفجوات، ومؤشرات قطاعية افتراضية.','Portfolio summary: events, premiums, limits, claims, accumulation and gap indicators, plus hypothetical sector indicators.'),
  when:T('للاطلاع على الصورة العامة أو قبل اجتماع.','For the overall picture or before a meeting.'),
  how:[T('اقرأ الأرقام الرئيسية ثم الجداول.','Read the headline numbers, then the tables.'),T('الأرقام تعكس ما سُجّل في الطلبات والوثائق والمطالبات.','Numbers reflect what was recorded in requests, policies and claims.')],
  next:['insurer',T('العودة إلى الصفحة الرئيسية','Back to the home page')],terms:[T('نسبة الخسارة','Loss ratio'),T('الفجوة التأمينية','Insurance gap')],
  limits:[T('لا يوجد تصدير أو طباعة مخصّصة في هذه الصفحة.','No dedicated export or print on this page.'),T('المؤشرات القطاعية تصوّر مستقبلي وليست بيانات رقابية.','Sector indicators are a future vision, not regulatory data.')],
  ex:T('مثال: ارتفاع «نسبة الخسارة» ← تفتح الذكاء التأميني لمعرفة الأسباب.','Example: a rising loss ratio → open Intelligence to see the causes.')}});

/* ---------- renderers ---------- */
const termsHtml=names=>{const g=GLOSS();return `<dl class="hx-gloss">${names.map(n=>{const x=g.find(y=>y[0]===n);return x?`<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`:''}).join('')}</dl>`};
HIMA.guideGo=function(page){HIMA.closeModal&&HIMA.closeModal();if(!HIMA.go)return showPage(page);showPage(page)};
HIMA.howTo=function(id){
  const h=HELP()[id];if(!h)return;
  const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
  H.openModal(T('كيف أستخدم: ','How to use: ')+NAME(id),`<div class="hx-help">
   <h4>${T('ما وظيفته؟','What does it do?')}</h4><p>${esc(h.what)}</p>
   <h4>${T('متى أستخدمه؟','When do I use it?')}</h4><p>${esc(h.when)}</p>
   <h4>${T('خطوات الاستخدام','Steps')}</h4><ol>${li(h.how)}</ol>
   <h4>${T('مثال تجريبي','Demo example')}</h4><p class="hx-ex">${esc(h.ex)}</p>
   <h4>${T('الخطوة التالية','Next step')}</h4><p>${btn(h.next[0],h.next[1],'')}</p>
   <h4>${T('مصطلحات في هذه الصفحة','Terms on this page')}</h4>${termsHtml(h.terms)}
   <h4>${T('حدود هذا القسم (بصراحة)','Limits of this section (honestly)')}</h4><ul>${li(h.limits)}</ul>
   <div class="hx-actions">${btn('insurerGuide',T('افتح دليل البوابة الكامل','Open the full portal guide'),'')}</div></div>`);
};
/* page: full guide (not a menu item: the ten sections and their order stay as mandated) */
H.registerPage('insurerGuide',{portal:'insurer',
 build(){
  const F=flow(),S=STAT(),G=GLOSS(),HL=HELP();
  const tools=['insurerRadar','insurerCapital','insurerIndex','insurerIntelligence'];
  const tn={insurerRadar:'HIMA RADAR',insurerCapital:'HIMA CAPITAL',insurerIndex:'HIMA INDEX',insurerIntelligence:'HIMA INTELLIGENCE'};
  const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
  return H.ui.head('insurer',T('دليل استخدام بوابة شركة التأمين','Insurance portal user guide'),T('من استقبال طلب التأمين حتى إصدار الوثيقة ومتابعة المطالبات: ماذا تفعل، وأين، وما الذي يحدث بعدها.','From receiving an insurance request to issuing the policy and handling claims: what to do, where, and what happens next.'),`<div class="hx-tags"><span class="pill amber">Demo</span></div>`)+`
  <nav class="card hx-toc" aria-label="${esc(T('محتويات الدليل','Guide contents'))}"><a href="#" onclick="return HIMA.guideScroll('gdFlow')">${T('١. دورة العمل','1. Work cycle')}</a><a href="#" onclick="return HIMA.guideScroll('gdStatus')">${T('٢. حالات الطلب','2. Request statuses')}</a><a href="#" onclick="return HIMA.guideScroll('gdTools')">${T('٣. أدوات HIMA','3. HIMA tools')}</a><a href="#" onclick="return HIMA.guideScroll('gdOther')">${T('٤. بقية الأقسام','4. Other sections')}</a><a href="#" onclick="return HIMA.guideScroll('gdGloss')">${T('٥. المصطلحات','5. Glossary')}</a><a href="#" onclick="return HIMA.guideScroll('gdLimits')">${T('٦. ما هو غير متاح','6. What is not available')}</a></nav>
  <div id="gdPipe" class="card"></div>
  <section class="card" id="gdFlow"><h3>${T('١. دورة العمل خطوة بخطوة','1. The work cycle, step by step')}</h3><p class="muted small">${T('ثماني خطوات تغطي دورة الطلب الكاملة. كل خطوة لها زر ينقلك إلى مكانها.','Eight steps cover the complete cycle. Each step has a button that takes you to the place.')}</p>
   <ol class="hx-flow">${F.map((s,i)=>`<li><span class="hx-stepno">${i+1}</span><div><h4>${esc(s.q)}</h4><p>${esc(s.how)}</p>${s.note?`<p class="hx-honest"><b>${T('ملاحظة صريحة:','Honest note:')}</b> ${esc(s.note)}</p>`:''}<div class="hx-actions">${btn(s.where[0],T('اذهب إلى: ','Go to: ')+s.where[1],'')}</div></div></li>`).join('')}</ol></section>
  <section class="card" id="gdStatus"><h3>${T('٢. حالة الطلب وما المطلوب منك','2. Request status and what is required of you')}</h3>
   <div class="hx-tablewrap"><table><thead><tr><th>${T('الحالة','Status')}</th><th>${T('من المطلوب منه التحرك؟','Who acts?')}</th><th>${T('الإجراء','Action')}</th><th></th></tr></thead><tbody>${S.map(s=>`<tr><td>${H.pill(s[0])}</td><td>${esc(s[2])}</td><td>${esc(s[3])}</td><td>${btn(s[4],T('افتح','Open'),'secondary')}</td></tr>`).join('')}</tbody></table></div></section>
  <section class="card" id="gdTools"><h3>${T('٣. أدوات HIMA: ما تفعله ومتى تستخدمها وما بعدها','3. HIMA tools: what they do, when to use them and what comes next')}</h3>
   ${tools.map(id=>{const h=HL[id];return `<article class="hx-tool"><h4>${tn[id]} <small>— ${esc(NAME(id))}</small></h4><p><b>${T('ماذا تفعل؟','What it does:')}</b> ${esc(h.what)}</p><p><b>${T('متى؟','When:')}</b> ${esc(h.when)}</p><p><b>${T('كيف؟','How:')}</b></p><ol>${li(h.how)}</ol><p class="hx-ex"><b>${T('مثال تجريبي:','Demo example:')}</b> ${esc(h.ex)}</p><p class="hx-honest"><b>${T('حدوده:','Limits:')}</b> ${esc(h.limits.join(' '))}</p><div class="hx-actions">${btn(id,T('افتح ','Open ')+tn[id],'')}${btn(h.next[0],T('التالي: ','Next: ')+h.next[1],'secondary')}</div></article>`}).join('')}</section>
  <section class="card" id="gdOther"><h3>${T('٤. بقية الأقسام','4. The other sections')}</h3>
   ${['insurer','insurerRequests','insurerPolicies','insurerClaims','insurerIncidents','insurerReports'].map(id=>{const h=HL[id];return `<article class="hx-tool"><h4>${esc(NAME(id))}</h4><p>${esc(h.what)}</p><p><b>${T('متى؟','When:')}</b> ${esc(h.when)}</p><div class="hx-actions">${btn(id,T('افتح','Open'),'secondary')}<button type="button" class="btn ghost" onclick="HIMA.howTo('${id}')">${T('كيف أستخدمه؟','How do I use it?')}</button></div></article>`}).join('')}</section>
  <section class="card" id="gdGloss"><h3>${T('٥. المصطلحات بلغة بسيطة','5. Terms in plain language')}</h3><dl class="hx-gloss">${G.map(x=>`<dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd>`).join('')}</dl></section>
  <section class="card" id="gdLimits"><h3>${T('٦. ما هو غير متاح أو غير مرتبط في هذا النموذج','6. What is unavailable or not linked in this prototype')}</h3><ul class="hx-ul">
   <li>${T('لا توجد إشعارات بريدية أو رسائل خارجية؛ كل شيء داخل المتصفح (تخزين محلي).','No emails or external messages; everything lives inside the browser (local storage).')}</li>
   <li>${T('لا يوجد قرار آلي: لا قبول ولا رفض ولا تسعير تلقائي.','No automatic decisions: no auto accept, decline or pricing.')}</li>
   <li>${T('نتائج الرادار وكابيتال والذكاء التأميني لا تُنقل تلقائيًا إلى العروض؛ تستفيد منها وتدخل القرار يدويًا.','Radar, Capital and Intelligence results do not flow into offers automatically; you use them and enter the decision by hand.')}</li>
   <li>${T('«الإحالة» في كابيتال والإنقاذ تسجيل فقط؛ ليس لها شاشة اعتماد أو مسار موافقات.','“Referral” in Capital and Rescue is a record only; it has no approval screen or workflow.')}</li>
   <li>${T('الوثائق: لا إلغاء ولا ملاحق ولا تجديد من صفحة الوثائق.','Policies: no cancellation, endorsement or renewal from the Policies page.')}</li>
   <li>${T('المطالبات: لا دفع فعلي ولا ربط مصرفي.','Claims: no real payment or banking link.')}</li>
   <li>${T('المؤشر والذكاء التأميني: عينة وقواعد حسابية بسيطة على بيانات تجريبية، بلا ذكاء اصطناعي.','Index and Intelligence: a sample and simple calculation rules on demo data, no AI.')}</li>
   <li>${T('جميع البيانات والأرقام تجريبية (Demo).','All data and figures are demo (Demo).')}</li></ul></section>`},
 refresh(){fillPipe('gdPipe',true)}});
HIMA.guideScroll=function(id){const e=$(id);if(e)e.scrollIntoView({behavior:'smooth',block:'start'});return false};

/* live pipeline of real counts */
function counts(){const d=H.db;const n=s=>d.requests.filter(r=>r.status===s).length;
 return {pending:n('pending'),sent:n('offers_sent'),acc:n('offer_accepted'),pol:d.policies.length,claims:d.claims.filter(c=>c.status==='under_review').length,open:d.incidents.filter(i=>i.status==='open').length}}
function fillPipe(id,guide){const el=$(id);if(!el)return;const c=counts();
 const st=[[T('طلبات جديدة','New requests'),c.pending,'insurerRequests',T('أنت: راجع وأرسل عرضًا','You: review and send an offer')],
  [T('عروض عند المنظّم','Offers with organizer'),c.sent,'insurerRequests',T('المنظّم: يقبل أو يرفض','Organizer: accepts or declines')],
  [T('بانتظار الإصدار','Awaiting issuance'),c.acc,'insurerPolicies',T('أنت: أصدر الوثيقة','You: issue the policy')],
  [T('وثائق صادرة','Policies issued'),c.pol,'insurerPolicies',T('تابعها','Follow them')],
  [T('مطالبات قيد المراجعة','Claims under review'),c.claims,'insurerClaims',T('أنت: اعتمد أو ارفض','You: approve or reject')]];
 el.innerHTML=`${guide?`<h3>${T('أين أنا الآن؟ (أرقام حية)','Where am I now? (live numbers)')}</h3>`:`<h4 class="hx-sub" style="margin-top:0">${T('مسار العمل الآن (أرقام حية)','Work pipeline now (live numbers)')}</h4>`}<ol class="hx-pipe">${st.map((s,i)=>`<li class="${s[1]>0&&(i===0||i===2||i===4)?'hot':''}"><button type="button" onclick="showPage('${s[2]}')"><b>${s[1]}</b><span>${esc(s[0])}</span><small>${esc(s[3])}</small></button></li>`).join('')}</ol>`}

/* ---------- hooks: how-to buttons, first-visit card, next step, request actions ---------- */
H.afterMount=function(id,el){
  if(!HELP()[id]&&id!=='insurerGuide')return;
  if(id!=='insurerGuide'){
    const row=`<div class="hx-howto-row"><button type="button" class="btn secondary hx-howto" onclick="HIMA.howTo('${id}')">❓ ${T('كيف أستخدم هذه الأداة؟','How do I use this tool?')}</button><button type="button" class="btn ghost" onclick="showPage('insurerGuide')">📘 ${T('دليل البوابة الكامل','Full portal guide')}</button></div>`;
    const intro=el.querySelector('.page-intro'),hero=el.querySelector('.hx-hero');
    if(intro)intro.insertAdjacentHTML('beforeend',row);else if(hero)hero.insertAdjacentHTML('afterend',row);
    const h=HELP()[id];
    el.insertAdjacentHTML('beforeend',`<section class="card hx-nextstep"><div><b>${T('الخطوة التالية','Next step')}</b><p class="muted small">${esc(h.next[1])}</p></div>${btn(h.next[0],h.next[1].length>28?T('انتقل','Go'):h.next[1],'')}</section>`);
  }
  if(id==='insurer'){
    const st=el.querySelector('.hx-start');
    if(st)st.insertAdjacentHTML('afterend','<div id="ctPipe" class="card"></div>');
    if(!seen()){const hero=el.querySelector('.hx-hero');
     if(hero)hero.insertAdjacentHTML('afterend',`<section class="card hx-welcome" id="ctWelcome" role="region" aria-label="${esc(T('إرشاد الدخول الأول','First-visit guidance'))}"><div><h3>${T('مرحبًا بك في بوابة شركة التأمين','Welcome to the insurance portal')}</h3><p>${T('أول مرة؟ هذه الدورة في ثلاث جمل: ١) تصلك طلبات المنظّمين في «طلبات التأمين». ٢) تحلّل المخاطر وتُرسل عرضًا أو ترفض. ٣) بعد قبول المنظّم تُصدر الوثيقة وتتابع المطالبات.','First time? The cycle in three sentences: 1) organizer requests reach you in “Insurance requests”. 2) You analyse the risk and send an offer or decline. 3) After the organizer accepts you issue the policy and follow claims.')}</p><div class="hx-actions">${btn('insurerRequests',T('ابدأ بمراجعة الطلبات','Start with the requests'),'')}${btn('insurerGuide',T('افتح دليل الاستخدام','Open the guide'),'secondary')}<button type="button" class="btn ghost" onclick="HIMA.dismissWelcome()">${T('فهمت، أخفِ هذا','Got it, hide this')}</button></div></div></section>`)}
  }
};
HIMA.dismissWelcome=function(){markSeen();const w=$('ctWelcome');if(w)w.remove()};
/* wrap refreshes (display additions only) */
function wrap(id,fn){const d=H.pages[id];if(!d||d._g)return;const o=d.refresh;d.refresh=function(){const r=o&&o.apply(this,arguments);try{fn()}catch(e){console.error(e)}return r};d._g=1}
function needTag(r){const s=statMap()[r.status];if(!s)return '';const mine=s[2]===T('أنت','You');
  return `<div class="hx-need ${mine?'mine':''}"><b>${mine?T('المطلوب منك: ','Required from you: '):T('الحالة: ','Status: ')}</b>${esc(s[3])}</div>`}
function reqPost(){
  const body=$('irBody');if(!body||H.state.page!=='insurerRequests')return;
  const sel=H.sel.insReq&&H.byId('requests',H.sel.insReq);
  body.querySelectorAll('.hx-need,.hx-legend').forEach(x=>x.remove());
  if(sel){const first=body.querySelector('.card');if(first)first.insertAdjacentHTML('beforebegin',needTag(sel));return}
  body.querySelectorAll('.request-card').forEach(c=>{const m=(c.textContent.match(/REQ-\d+/)||[])[0];const r=m&&H.byId('requests',m);if(r)c.insertAdjacentHTML('beforeend',needTag(r))});
  const S=STAT();const tb=body.querySelector('.hx-toolbar');
  if(tb)tb.insertAdjacentHTML('afterend',`<details class="hx-legend"><summary>${T('ما معنى حالات الطلب؟ وما المطلوب مني؟','What do the statuses mean? What is required of me?')}</summary><ul>${S.map(s=>`<li>${H.pill(s[0])} — ${esc(s[3])}</li>`).join('')}</ul></details>`);
}
wrap('insurer',()=>fillPipe('ctPipe',false));
wrap('insurerRequests',reqPost);
wrap('insurerGuide',()=>{});
H.pages.insurerGuide._g=1;
})();
