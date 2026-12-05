# حِمى | HIMA — النسخة المطوّرة (بوابتان: المنظّم وشركة التأمين)

نموذج أولي (Demo) يعمل على الواجهة الأمامية فقط. يُفتح `index.html` مباشرة أو يُرفع إلى GitHub Pages (يكون `index.html` في الجذر).

## البوابتان
- **بوابة المنظّم**: لوحة، جميع الفعاليات، إضافة/تعديل فعالية، طلب تأمين، متابعة الطلبات ومقارنة العروض، ملف المخاطر الموحد، الوثائق والتجديد، مطالبات الفعاليات، سجل الحوادث، الحساب.
- **بوابة شركة التأمين** (بالترتيب المعتمد): 1 غرفة حِمى كنترول · 2 طلبات تأمين الفعاليات · 3 رادار تراكم المخاطر · 4 حِمى كابيتال · 5 مؤشر الفجوة التأمينية · 6 قاعدة الذكاء التأميني · 7 الوثائق والتغطيات · 8 مطالبات الفعاليات · 9 سجل الحوادث · 10 التقارير والحساب.

تم حذف بوابة المستفيد وتأمين التذاكر ومحفظة التذاكر والدفع (الصفحات والدوال والبيانات وقواعد CSS)، وليس إخفاؤها.

## الملفات
| الملف | الدور |
|---|---|
| `index.html` | الهيكل: الشعار، الواجهة الافتتاحية، القائمة الجانبية، حاوية الصفحات |
| `style.css` | النظام البصري الأصلي (بعد حذف تنسيقات التذاكر/المستفيد) |
| `hima-modules.css` | **جديد** — لوحة الشعار، مكونات الواجهة، تنسيقات Control/Radar/Capital/Index/Intelligence |
| `hima-data.js` | **جديد** — مجموعة البيانات التجريبية الموحدة + كتالوج التغطيات |
| `app.js` | **أُعيدت كتابته** — المخزن، اللغة، المسارات، القائمة، النوافذ |
| `hima-calc.js` | **جديد** — المخاطر، التجمعات، السيناريو، كابيتال، الفجوة، الذكاء |
| `hima-workflows.js` | **أُعيدت كتابته** — صفحات المنظّم |
| `hima-insurer.js` | **جديد** — طلبات/عروض/وثائق/مطالبات/حوادث شركة التأمين |
| `hima-innovations.js` | **جديد** — الابتكارات الخمسة والتقارير |
| `hima-persistence.js` | استعادة البوابة والصفحة واللغة وقيم النماذج بعد التحديث |
| `hima-icons.js` | الأيقونات (أُزيلت أيقونات التذاكر وأُضيفت أيقونات الأدوات) |
| `assets/brand/` | **جديد** — الشعار المعتمد (بنفسجي) وأيقونته |
| `assets/events/` | صور الفعاليات الأصلية (دون تغيير) |

## الشعار
اشتُق من الصورة المعتمدة نفسها: أُزيلت الخلفية الرمادية وحُوّل البرتقالي إلى بنفسجي (`#a78bfa`) وبقيت الأجزاء البيضاء كما هي دون إعادة رسم. يظهر على لوحة بنفسجية داكنة لأن الأجزاء البيضاء تحتاج خلفية داكنة لتُرى.

## البيانات والحسابات
- مجموعة واحدة متناسقة: 11 وثيقة سارية (233 مليون)، منها 5 فعاليات في الرياض بحدود 150 مليون (سيناريو الملحق: خسارة 60% = 90 مليون مقابل حد داخلي 70 مليون، زيادة 20 مليون)، و18 وثيقة سابقة و48 حادثًا/مطالبة مغلقة.
- Capital: إجمالي الخسارة = الحد × نسبة الخسارة؛ صافي الشركة = الخسارة × الاحتفاظ؛ المعيد = الفرق.
- Index: عينة قطاعية مستقلة عن الرادار (2,000 مليون قابلة للتأمين، 800 مغطاة فعليًا بعد الاستثناءات والازدواج، فجوة 60%).
- Intelligence: قواعد حسابية مفسَّرة، بلا ذكاء اصطناعي أو تعلم آلي.
- لم تُستخدم نسبة عمولة افتراضية. جميع الأرقام تجريبية وليست بيانات سوق.

## الحدود
لا خادم ولا API ولا مزامنة بين الأجهزة أو المستخدمين ولا تكامل فعليًا مع شركات التأمين أو الخرائط أو هيئة التأمين. البيانات في `localStorage` للمتصفح نفسه. المرفقات تُحفظ أسماؤها فقط. مقارنة العروض بين خيارات شركة التأمين الواحدة (قابلة للتوسع لعدة شركات).

---

## الإصدار 3 — الابتكارات الأربع الجديدة (داخل الأدوات الأساسية)

لا صفحات مستقلة جديدة لها؛ كل ابتكار تبويب أو قسم داخل أداته:

| الابتكار | مكانه | الملفات |
|---|---|---|
| HIMA DNA | Radar ← تبويب «HIMA DNA» | `hima-calc.js` (`calc.dna`)، `hima-innovations.js` |
| HIMA Decision | Capital ← قسم «بدائل معالجة الخطر» | `calc.decision` |
| HIMA Rescue | Control ← قسم «Rescue»؛ وللمنظّم «مؤشراتي وتوصياتي» | `calc.rescue` |
| HIMA Product Lab | Index ← تبويب «Product Lab» | `calc.productLab`, `calc.indexReasons` |

**ملفات عُدّلت:** `hima-calc.js`, `hima-innovations.js`, `hima-data.js` (حقل `techVendor` وإعدادات DNA/Rescue), `app.js` (عناصر القائمة، مجموعات `referrals/rescues/studies`، ترحيل بيانات المتصفح القديمة), `hima-modules.css`, `README.md`.
**صفحة أُضيفت للمنظّم:** `organizerInsights` («مؤشراتي وتوصياتي»: تنبيهات فعالياته، فجوة تغطيتها، توصيات وقائية، مقترح إنقاذ) — بلا أي بيانات من محفظة شركة التأمين.

**القواعد والمعادلات**
- DNA: يرتبط حدثان أو أكثر عند اشتراكهم في المورد الحرج أو المزود التقني أو البنية التحتية مع فجوة زمنية ≤ 7 أيام. **المدينة ليست شرطًا.** الخسارة = مجموع الحدود × نسبة الخسارة مقابل حد داخلي (60 مليونًا افتراضيًا للروابط). تغطية Radar الجغرافي كما هي دون تغيير.
- Decision: أربعة بدائل — قبول دون تعديل (احتفاظ كامل)، إعادة تأمين نسبية، تخفيض الحدود، إخراج فعالية من التجمع بتغيير موعدها. لا تدخل تكلفة إعادة التأمين ولا تغير الأقساط. «إحالة للمراجعة» تسجّل إحالة فقط، ولا قبول/رفض تلقائي.
- Rescue: الوفر = التعويض المتوقع عند الإلغاء − (تكلفة الإنقاذ + الخسائر المتبقية)؛ نسبة الخفض = الوفر ÷ التعويض × 100. الافتراضات في `SETTINGS` وقابلة للتعديل في الواجهة.
- Product Lab: فرص أولية من نفس قاعدة فجوات Intelligence (سبب متكرر بحالتين فأكثر و≥25% غير مغطى/جزئي) مع أسباب القصور من عينة Index. ليست منتجات معتمدة.

**حدود:** لا خادم ولا رفع ملفات فعلي (المرفقات تحفظ أسماءها فقط)؛ كل البيانات تجريبية ومحلية في المتصفح؛ لا ذكاء اصطناعي فعلي.

---

## المراجعة النهائية (V3.1)

**أُصلح:**
1. **تسرب بيانات للمنظّم:** «ملف المخاطر الموحد» في بوابة المنظّم كان يعرض تجمّعات المحفظة (فعاليات أخرى، إجمالي الحدود، مقارنة بحد التعرض الداخلي). صار يعرض ملاحظة أن تنبيهات التراكم لشركة التأمين فقط. نسخة شركة التأمين لم تتغير. (`hima-workflows.js`)
2. **Decision:** أُضيف تنبيه صريح يوضح أن تكلفة إعادة التأمين وتغيّر الأقساط وتكاليف تغيير الموعد **غير داخلة** في المحاكاة وأن الأرقام تقارن الخسارة فقط. (`hima-innovations.js`)

**دُقّق دون تغيير:** أرقام DNA (105M / 63M / 60M / زيادة 3M)، حساب البدائل الأربعة، مسار Rescue، تحديث Product Lab وقائمة الدراسة، الشعار (تطابق الشكل مع الصورة المعتمدة 98.5%، لا برتقالي فيه، الأبيض محفوظ). الألوان الكهرمانية المتبقية في الواجهة ظلال حالة «تحذير/قيد الانتظار» وليست هوية.

---

## تعديل V3.2 — الصور وزر الرجوع

**1) الصور والشعارات**
- فُحصت كل الأصول (7 صور فعاليات، الشعار، الأيقونة): كلها موجودة وسليمة والمسارات نسبية صحيحة. وُجد أن صور الفعاليات كانت بصلاحيات قراءة مقيّدة (600)؛ صُحّحت إلى قراءة عامة، وهي سبب محتمل للصور المكسورة عند فك الضغط على خادم آخر.
- أُضيفت حماية `hima-assets.js` + `hima-fallback.js`: إن فشل تحميل أي شعار أو صورة (حجب، صلاحيات، مسار)، تُستبدل تلقائيًا بنسخة مدمجة مصغّرة من **الصورة المعتمدة نفسها** (لا صور بديلة)، وتشمل الأيقونة (favicon). لا تُحمَّل بيانات البديل إلا عند الفشل.
- حُذف `onerror` الذي كان يُخفي صورة الغلاف في لوحة المنظّم.
- رُفعت أرقام الإصدار (`?v=31`) لتجنب الملفات القديمة في الذاكرة المؤقتة.

**2) زر الرجوع** — شريط ثابت أعلى كل صفحة داخلية (بوابة المنظّم: 10 صفحات، بوابة شركة التأمين: 9 صفحات؛ الصفحتان الرئيسيتان بلا زر): يرجع إلى الصفحة السابقة في البوابة نفسها، وإن لم توجد (فتح مباشر أو بعد تحديث الصفحة) يرجع إلى رئيسية البوابة. يعمل بالعربية والإنجليزية والسهم يتبدّل اتجاهه (RTL/LTR). أزرار القائمة وتغيير البوابة واللغة وأزرار الرجوع الداخلية القائمة لم تُمسّ.

**ملفات عُدّلت/أُضيفت:** `app.js` (الشريط في `HIMA.mount`)، `hima-modules.css` (تنسيق الزر)، `hima-workflows.js` (حذف onerror)، `index.html` (تحميل الحماية وأرقام الإصدار)، `hima-assets.js` (جديد)، `hima-fallback.js` (جديد)، `README.md`، وصلاحيات ملفات `assets/events/*`.

---

## تعديل V3.3 — وضوح بوابة شركة التأمين (عرض وترتيب فقط)

لم تتغير أي وظيفة أو حساب أو صلاحية أو بيانات. التعديلات:
1. **كنترول (الصفحة الرئيسية):** أُضيف في الأعلى قسم «ابدأ من هنا» (4 خطوات) وخريطة بالأقسام التسعة مرقّمة بترتيب القائمة، لكل قسم سطر يشرح وظيفته وزر فتح. دُمجت بطاقة «الأدوات» السفلية (4 روابط) في هذه الخريطة، وانتقل Rescue إلى آخر الصفحة بعد جدول الفعاليات المؤمّنة مع سطر شرح للجدول. كل المحتوى والمعرّفات باقية.
2. **القائمة ☰:** سطر وصف مختصر تحت كل بند من البنود العشرة.
3. **الصفحات الداخلية الـ9:** مسار موضعك الحالي بجانب زر الرجوع («بوابة شركة التأمين › اسم الصفحة») والجزء الأول يعيد لكنترول. زر الرجوع نفسه كما هو.
4. **Radar وIndex:** سطر يشرح الفرق بين التبويبين.
5. **ترجمة نصوص متبقية في الإنجليزية:** اسم المنظّم التجريبي، وصف المطالبة التجريبية وسبب رفض تاريخي تجريبي (اسم الملف المرفق يبقى كما أدخله المستخدم).

**ملفات عُدّلت:** `app.js`، `hima-innovations.js`، `hima-insurer.js`، `hima-workflows.js`، `hima-modules.css`، `index.html` (أرقام الإصدار)، `README.md`. بوابة المنظّم لم تُعدَّل (عدا ترجمة اسم المنظّم في صفحة الحساب والمطالبات).

## V3.4 — Insurer portal visual redesign (display only)
Changed files: `hima-innovations.js` (Control page markup + small refresh additions), `hima-modules.css` (appended V3.4 block), `index.html` (asset version ?v=34).
- Control home: shorter banner; "Start here" with a prominent step 1 (Review event insurance requests, button + live pending count) and steps 2-4 as compact cards with shortcut buttons.
- Sections grouped: Daily operations (2,7,8,9), Risk analysis & decisions (3,4), Market & products (5,6), Reports & account (10); each card keeps its number from the mandated order.
- Tasks, risk-accumulation alerts and HIMA DNA alerts merged into one "Needs your attention" card; portfolio distribution beside it; KPIs unchanged.
- Insured-events table with count; HIMA Rescue is now a collapsible panel (auto-opens when new proposals exist or when "Rescue" is pressed).
- Unified card padding/radius, buttons, zebra/hover/sticky-header tables on all insurer pages; responsive at 390/820/1280.
No feature, data, calculation, permission or link was changed.
Tested (Playwright/Chromium, simulated viewports, not real devices): smoke 42 pages OK, clarity 21/21, e2e 31/31, e2e2 73/73, final 37/37, imgback 26/26.

## V3.5 — Insurer portal usage guide (explanation layer only)
New file: `hima-guide.js`. Modified: `app.js` (one hook line `HIMA.afterMount`), `hima-modules.css` (appended block), `index.html` (loads the new script, ?v=35).
Added (nothing removed, no function/data/calculation/permission changed; the 10 menu sections and their order are unchanged):
- **Full guide page** `insurerGuide` (opened from the "Portal guide" button; not a 11th menu item): the 8-step work cycle with "go to" buttons, request statuses with who acts and what is required, a detailed explanation of RADAR / CAPITAL / INDEX / INTELLIGENCE (what, when, steps, demo example, limits, next step), the other six sections, a 20-term plain-language glossary, and a list of what is unavailable/not linked.
- **"How do I use this tool?" button** on every one of the 10 sections, opening an explanation (what, when, steps, example, next step, terms, honest limits), plus a **Next step** card at the bottom of each section.
- **First-visit welcome card** on the home page (dismissible, remembered in localStorage) and a **live pipeline** (new requests → offers with organizer → awaiting issuance → policies → claims under review) using real counts.
- **Required-action line** on every request card and request detail, and a status legend on the requests list.
Honest limits stated in the UI: no direct "Accept" button (approval = sending offers, organizer accepts, insurer issues); price entered manually; Radar/Capital/Intelligence results are advisory and not wired into offers; "Referral" is a record only; no policy cancel/endorse/renew; no real claim payment; no email notifications; Index/Intelligence are samples/rules on demo data.
Tested (Playwright/Chromium, simulated viewports): new `guide.js` 26/26 (AR+EN: welcome, pipeline, help button+modal on 10 pages, next-step, guide page contents, all guide buttons target real insurer pages, status tags, no Arabic leaks in EN, organizer cannot open guide, no overflow at 390/820/1280); smoke 42 OK; clarity 21/21; e2e 31/31; e2e2 73/73; final 37/37; imgback 26/26.
