# مرجع الواجهة العربية — Verdant

> المرجع الكامل لكل نص واجهة قصير، وكل نمط ترجمة، وكل سمة (`placeholder` / `aria-label` / `title` / `alt`) في النسخة العربية. الجمل الطويلة موجودة في `COPY-AR.md` ومش مكررة هنا.

**بنود الواجهة الأساسية:** 1199 · **الأنماط:** 407 · **السمات:** 116.

## إزاي تستخدم المرجع

- رقم البند في الجدول هو نفسه في `arabic-copy.csv` وفي `COPY-AR.md`. قول الرقم والبديل.
- العمود الإنجليزي هو **مفتاح القاموس** الحرفي، مش ترجمة؛ غيّر القيمة العربية بس.
- `+N` بعد المصدر معناه إن نفس النص موجود في N مواضع تانية؛ البند نفسه مش مكرر.
- النمط الإنجليزي مكتوب كـ regex في العمود الأول. **متغيّرش الـ regex**؛ غيّر البديل العربي بس، وحافظ على `$1` و`$2` و`{count}` كما هي.
- السمات متجمعة حسب النوع: `placeholder` ثم `aria-label` ثم `title` ثم `alt`.
- «مثال» في جدول الأنماط بيتولّد من أقرب نص إنجليزي مطابق للنمط، ولو مفيش مثال بيظهر `—`.
- اسم `Verdant` في النثر العربي بيتحوّل وقت التشغيل لـ «فيردانت» عن طريق `i18n.js`؛ القيمة المخزنة في القاموس تفضل `Verdant`.

---

## 1. الهوية والهيدر/الفوتر — Global chrome: announcement, header, nav, search, drawer, footer

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-0008 | Home | الرئيسية | `i18n-dictionary-eg.js → strings["Home"] · +2` |
| AR-0009 | Menu | القايمة | `i18n-dictionary-eg.js → strings["Menu"] · +1` |
| AR-0010 | Meal planner | مخطط وجباتك | `i18n-dictionary-eg.js → strings["Meal planner"]` |
| AR-0011 | Nutrition | التغذية | `i18n-dictionary-eg.js → strings["Nutrition"]` |
| AR-0012 | Recipes | الوصفات | `i18n-dictionary-eg.js → strings["Recipes"]` |
| AR-0013 | Journal | المجلة | `i18n-dictionary-eg.js → strings["Journal"]` |
| AR-0014 | About | مين إحنا | `i18n-dictionary-eg.js → strings["About"]` |
| AR-0015 | Contact | كلّمنا | `i18n-dictionary-eg.js → strings["Contact"]` |
| AR-0016 | Account | حسابي | `i18n-dictionary-eg.js → strings["Account"] · +1` |
| AR-0017 | Basket | السلة | `i18n-dictionary-eg.js → strings["Basket"] · +1` |
| AR-0018 | Your basket | سلتك | `i18n-dictionary-eg.js → strings["Your basket"]` |
| AR-0019 | Your basket is empty | سلتك فاضية | `i18n-dictionary-eg.js → strings["Your basket is empty"]` |
| AR-0021 | Open cart | افتح السلة | `i18n-dictionary-eg.js → strings["Open cart"] · +1` |
| AR-0022 | Open menu | افتح القايمة | `i18n-dictionary-eg.js → strings["Open menu"] · +1` |
| AR-0023 | Close | اقفل | `i18n-dictionary-eg.js → strings["Close"] · +1` |
| AR-0024 | Close menu | اقفل القايمة | `i18n-dictionary-eg.js → strings["Close menu"] · +1` |
| AR-0025 | Close search | اقفل البحث | `i18n-dictionary-eg.js → strings["Close search"] · +1` |
| AR-0026 | Close basket | اقفل السلة | `i18n-dictionary-eg.js → strings["Close basket"] · +1` |
| AR-0027 | Search | دوّر | `i18n-dictionary-eg.js → strings["Search"] · +1` |
| AR-0028 | Search Verdant | دوّر في Verdant | `i18n-dictionary-eg.js → strings["Search Verdant"]` |
| AR-0029 | Explore | اكتشف | `i18n-dictionary-eg.js → strings["Explore"] · +1` |
| AR-0030 | Order now | اطلب دلوقتي | `i18n-dictionary-eg.js → strings["Order now"]` |
| AR-0031 | Company | الشركة | `i18n-dictionary-eg.js → strings["Company"]` |
| AR-0032 | Careers | الوظايف | `i18n-dictionary-eg.js → strings["Careers"]` |
| AR-0033 | Press | الصحافة | `i18n-dictionary-eg.js → strings["Press"]` |
| AR-0034 | Privacy | الخصوصية | `i18n-dictionary-eg.js → strings["Privacy"]` |
| AR-0035 | Terms | الشروط والأحكام | `i18n-dictionary-eg.js → strings["Terms"]` |
| AR-0036 | terms | الشروط والأحكام | `i18n-dictionary-eg.js → strings["terms"]` |
| AR-0037 | Visit | زورنا | `i18n-dictionary-eg.js → strings["Visit"]` |
| AR-0038 | Enter | دوس Enter | `i18n-dictionary-eg.js → strings["Enter"]` |
| AR-0039 | Back to top | ارجع لفوق | `i18n-dictionary-eg.js → strings["Back to top"] · +1` |
| AR-0040 | Footer | آخر الصفحة | `i18n-dictionary-eg.js → strings["Footer"]` |
| AR-0041 | Skip to content | روح للمحتوى على طول | `i18n-dictionary-eg.js → strings["Skip to content"]` |
| AR-0044 | to move · | عشان تتنقل · | `i18n-dictionary-eg.js → strings["to move ·"]` |
| AR-0045 | to open | عشان تفتح | `i18n-dictionary-eg.js → strings["to open"]` |
| AR-0047 | Delivering to | بنوصّل لـ | `i18n-dictionary-eg.js → strings["Delivering to"]` |
| AR-0050 | Email address | الإيميل | `i18n-dictionary-eg.js → strings["Email address"] · +1` |
| AR-0051 | Subscribe | اشترك | `i18n-dictionary-eg.js → strings["Subscribe"]` |
| AR-0060 | Start typing to search | اكتب عشان تدوّر | `i18n-dictionary-eg.js → strings["Start typing to search"]` |
| AR-0062 | View all in menu | شوف الكل في القايمة | `i18n-dictionary-eg.js → strings["View all in menu"]` |
| AR-0064 | Meals | الوجبات | `i18n-dictionary-eg.js → strings["Meals"]` |
| AR-0065 | Articles | المقالات | `i18n-dictionary-eg.js → strings["Articles"]` |
| AR-0066 | Browse the menu | دوّر في القايمة | `i18n-dictionary-eg.js → strings["Browse the menu"]` |
| AR-0067 | Read article | اقرا المقال | `i18n-dictionary-eg.js → strings["Read article"]` |
| AR-0068 | Cancel | إلغاء | `i18n-dictionary-eg.js → strings["Cancel"]` |
| AR-0069 | Confirm | أكّد | `i18n-dictionary-eg.js → strings["Confirm"]` |
| AR-0071 | Dismiss notification | اقفل الإشعار ده | `i18n-dictionary-eg.js → strings["Dismiss notification"]` |
| AR-0072 | Notifications | الإشعارات | `i18n-dictionary-eg.js → strings["Notifications"] · +1` |
| AR-0073 | Nothing here yet | لسه مفيش حاجة هنا | `i18n-dictionary-eg.js → strings["Nothing here yet"]` |
| AR-0078 | Added to your basket | اتضافت لسلتك | `i18n-dictionary-eg.js → strings["Added to your basket"]` |
| AR-0079 | Saved to favourites | اتحفظت في المفضلة | `i18n-dictionary-eg.js → strings["Saved to favourites"]` |
| AR-0080 | Removed from favourites | اتشالت من المفضلة | `i18n-dictionary-eg.js → strings["Removed from favourites"]` |
| AR-0082 | Add to basket | زوّد للسلة | `i18n-dictionary-eg.js → strings["Add to basket"]` |
| AR-0083 | Add to planner | زوّد للخطة | `i18n-dictionary-eg.js → strings["Add to planner"]` |
| AR-0084 | Save | احفظ | `i18n-dictionary-eg.js → strings["Save"]` |
| AR-0085 | Saved | اتحفظ | `i18n-dictionary-eg.js → strings["Saved"]` |
| AR-0086 | Remove | شيل | `i18n-dictionary-eg.js → strings["Remove"]` |
| AR-0087 | Quantity | الكمية | `i18n-dictionary-eg.js → strings["Quantity"]` |
| AR-0088 | Details | التفاصيل | `i18n-dictionary-eg.js → strings["Details"]` |
| AR-0089 | Add | زوّد | `i18n-dictionary-eg.js → strings["Add"]` |
| AR-0090 | Free | ببلاش | `i18n-dictionary-eg.js → strings["Free"]` |
| AR-0289 | New | جديد | `i18n-dictionary-eg.js → strings["New"] · +1` |
| AR-0091 | Bestseller | الأكتر مبيعًا | `i18n-dictionary-eg.js → strings["Bestseller"]` |
| AR-0092 | Seasonal | في موسمه | `i18n-dictionary-eg.js → strings["Seasonal"]` |
| AR-0251 | Chef's pick | اختيار الشيف | `i18n-dictionary-eg.js → strings["Chef's pick"] · +1` |
| AR-0093 | Chef-crafted | بإيد الشيف | `i18n-dictionary-eg.js → strings["Chef-crafted"]` |
| AR-0100 | Cairo | القاهرة | `i18n-dictionary-eg.js → strings["Cairo"]` |
| AR-0004 | Maadi | المعادي | `i18n-dictionary-eg.js → strings["Maadi"] · +2` |
| AR-0005 | Zamalek | الزمالك | `i18n-dictionary-eg.js → strings["Zamalek"] · +2` |
| AR-0006 | New Cairo | القاهرة الجديدة | `i18n-dictionary-eg.js → strings["New Cairo"] · +2` |
| AR-0007 | Sheikh Zayed | الشيخ زايد | `i18n-dictionary-eg.js → strings["Sheikh Zayed"] · +2` |
| AR-0103 | Dialog | نافذة | `i18n-dictionary-eg.js → strings["Dialog"] · +1` |
| AR-0104 | Decrease quantity | قلّل الكمية | `i18n-dictionary-eg.js → strings["Decrease quantity"] · +1` |
| AR-0105 | Increase quantity | زوّد الكمية | `i18n-dictionary-eg.js → strings["Increase quantity"] · +1` |

### نصوص مباشرة من كود الصفحة

| ID | English | عربي | الموضع | ملاحظة |
| --- | --- | --- | --- | --- |
| AR-0106 | Verdant | فيردانت | `assets/js/i18n.js:464` | جزء جملة يُركّب في المتصفح |
| AR-0107 | EN | ع | `assets/js/layout.js:265` | جزء جملة يُركّب في المتصفح |
| AR-0108 | Switch to Arabic | التبديل إلى الإنجليزية | `assets/js/layout.js:269` | في COPY-AR.md |
| AR-0109 | Account for … | الحساب لـ  | `assets/js/layout.js:805` | جزء جملة يُركّب في المتصفح |
| AR-0110 | Your account | الحساب | `assets/js/layout.js:806` | جزء جملة يُركّب في المتصفح |
| AR-0111 | Setting the table… | بنحضّر السفرة… | `assets/js/motion.js:253` | جزء جملة يُركّب في المتصفح |
| AR-0112 | One moment… | لحظة… | `assets/js/motion.js:419` | جزء جملة يُركّب في المتصفح |

## 2. الرئيسية — Home

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-0126 | Delivered daily | توصيل يومي | `i18n-dictionary-eg.js → strings["Delivered daily"]` |
| AR-0130 | View full menu | شوف القايمة كلها | `i18n-dictionary-eg.js → strings["View full menu"]` |
| AR-0131 | Explore the menu | دوّر في القايمة | `i18n-dictionary-eg.js → strings["Explore the menu"]` |
| AR-0132 | This week’s favourites | مفضلة الأسبوع ده | `i18n-dictionary-eg.js → strings["This week’s favourites"]` |
| AR-0133 | This week's favourites | مفضلة الأسبوع ده | `i18n-dictionary-eg.js → strings["This week's favourites"]` |
| AR-0134 | Featured menu | من القايمة المميزة | `i18n-dictionary-eg.js → strings["Featured menu"]` |
| AR-0135 | Why Verdant | ليه Verdant | `i18n-dictionary-eg.js → strings["Why Verdant"]` |
| AR-0138 | Radical transparency | كل حاجة واضحة | `i18n-dictionary-eg.js → strings["Radical transparency"]` |
| AR-0139 | Seasonal first | الموسم الأول | `i18n-dictionary-eg.js → strings["Seasonal first"]` |
| AR-0140 | Local farms | مزارع محلية | `i18n-dictionary-eg.js → strings["Local farms"]` |
| AR-0142 | Fair to farmers | حق الفلاحين | `i18n-dictionary-eg.js → strings["Fair to farmers"]` |
| AR-0143 | Balanced macros | قيم غذائية متوازنة | `i18n-dictionary-eg.js → strings["Balanced macros"]` |
| AR-0145 | How it works | بيشتغل إزاي | `i18n-dictionary-eg.js → strings["How it works"]` |
| AR-0146 | Pick your meals | اختار وجباتك | `i18n-dictionary-eg.js → strings["Pick your meals"]` |
| AR-0147 | Online order | اطلب أونلاين | `i18n-dictionary-eg.js → strings["Online order"]` |
| AR-0148 | Tell us your goals | قُل لنا هدفك إيه | `i18n-dictionary-eg.js → strings["Tell us your goals"]` |
| AR-0152 | Plan your week | خطّط أسبوعك | `i18n-dictionary-eg.js → strings["Plan your week"]` |
| AR-0153 | Plan my week | خطّط أسبوعي | `i18n-dictionary-eg.js → strings["Plan my week"]` |
| AR-0154 | Build my week | اعمل أسبوعي | `i18n-dictionary-eg.js → strings["Build my week"]` |
| AR-0155 | Open planner | افتح المخطط | `i18n-dictionary-eg.js → strings["Open planner"]` |
| AR-0156 | Open the planner | افتح المخطط | `i18n-dictionary-eg.js → strings["Open the planner"]` |
| AR-0167 | Sample | نموذج | `i18n-dictionary-eg.js → strings["Sample"]` |
| AR-0168 | A sample week | نموذج لأسبوع كامل | `i18n-dictionary-eg.js → strings["A sample week"]` |
| AR-0170 | Calculate my targets | احسب أهدافي | `i18n-dictionary-eg.js → strings["Calculate my targets"]` |
| AR-0173 | How we calculate | بنحسب إزاي | `i18n-dictionary-eg.js → strings["How we calculate"]` |
| AR-0180 | Why seasonal | ليه أكل الموسم | `i18n-dictionary-eg.js → strings["Why seasonal"]` |
| AR-0186 | recyclable packaging | تغليف بيتدوّر | `i18n-dictionary-eg.js → strings["recyclable packaging"]` |
| AR-0187 | Packaging | التغليف | `i18n-dictionary-eg.js → strings["Packaging"]` |
| AR-0189 | Meals served | وجبة اتقدمت لعميل | `i18n-dictionary-eg.js → strings["Meals served"]` |
| AR-1376 | meals served | وجبة اتقدمت لعميل | `i18n-dictionary-eg.js → strings["meals served"] · +1` |
| AR-0190 | Average rating | متوسط التقييم | `i18n-dictionary-eg.js → strings["Average rating"]` |
| AR-0191 | average rating | متوسط التقييم | `i18n-dictionary-eg.js → strings["average rating"]` |
| AR-0192 | From our community | من آراء عملائنا | `i18n-dictionary-eg.js → strings["From our community"]` |
| AR-0194 | A Verdant customer | عميل عند Verdant | `i18n-dictionary-eg.js → strings["A Verdant customer"]` |
| AR-0198 | Testimonial | رأي حد أكل معانا | `i18n-dictionary-eg.js → strings["Testimonial"]` |
| AR-0199 | Show testimonial | شوف رأي العميل | `i18n-dictionary-eg.js → strings["Show testimonial"]` |
| AR-0200 | Notes from the kitchen | ملاحظات من المطبخ | `i18n-dictionary-eg.js → strings["Notes from the kitchen"]` |
| AR-0201 | The Verdant journal | مجلة Verdant | `i18n-dictionary-eg.js → strings["The Verdant journal"]` |
| AR-0204 | Read the journal | اقرا المجلة | `i18n-dictionary-eg.js → strings["Read the journal"]` |
| AR-0205 | Read the story | اقرا الحكاية | `i18n-dictionary-eg.js → strings["Read the story"]` |
| AR-0207 | Newsletter | نشرة البريد | `i18n-dictionary-eg.js → strings["Newsletter"]` |
| AR-0209 | Seasonal produce | مكونات الموسم | `i18n-dictionary-eg.js → strings["Seasonal produce"]` |
| AR-0211 | Your week | أسبوعك | `i18n-dictionary-eg.js → strings["Your week"]` |
| AR-0212 | Saved in this browser | محفوظ في المتصفح ده | `i18n-dictionary-eg.js → strings["Saved in this browser"]` |
| AR-0217 | Sample week | نموذج لأسبوع كامل | `i18n-dictionary-eg.js → strings["Sample week"]` |

## 3. القايمة والوجبات — Menu

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-0352 | The menu | القايمة | `i18n-dictionary-eg.js → strings["The menu"]` |
| AR-0353 | On the menu | في القايمة | `i18n-dictionary-eg.js → strings["On the menu"]` |
| AR-0358 | Filter | فلتر | `i18n-dictionary-eg.js → strings["Filter"]` |
| AR-0359 | Sort | رتّب | `i18n-dictionary-eg.js → strings["Sort"]` |
| AR-0360 | Recommended | اللي بنرشحه | `i18n-dictionary-eg.js → strings["Recommended"]` |
| AR-0361 | Categories | الفئات | `i18n-dictionary-eg.js → strings["Categories"]` |
| AR-0362 | Category | الفئة | `i18n-dictionary-eg.js → strings["Category"]` |
| AR-0363 | Dishes | الأطباق | `i18n-dictionary-eg.js → strings["Dishes"]` |
| AR-0364 | dishes this season | طبق في الموسم ده | `i18n-dictionary-eg.js → strings["dishes this season"]` |
| AR-0365 | All | الكل | `i18n-dictionary-eg.js → strings["All"]` |
| AR-0366 | Clear all | امسح الكل | `i18n-dictionary-eg.js → strings["Clear all"]` |
| AR-0367 | Clear filters | امسح الفلاتر | `i18n-dictionary-eg.js → strings["Clear filters"]` |
| AR-0368 | Diet | النظام الغذائي | `i18n-dictionary-eg.js → strings["Diet"]` |
| AR-0369 | All diets | كل الأنظمة | `i18n-dictionary-eg.js → strings["All diets"]` |
| AR-0370 | Search dishes | دوّر في الأطباق | `i18n-dictionary-eg.js → strings["Search dishes"]` |
| AR-0371 | Max calories | أقصى سعرات | `i18n-dictionary-eg.js → strings["Max calories"]` |
| AR-0381 | Go to the meal planner | روح لمخطط وجباتك | `i18n-dictionary-eg.js → strings["Go to the meal planner"]` |
| AR-0382 | Check your targets | راجع أهدافك | `i18n-dictionary-eg.js → strings["Check your targets"]` |
| AR-0385 | Ingredients | المكونات | `i18n-dictionary-eg.js → strings["Ingredients"]` |
| AR-0387 | Nutrition facts | القيم الغذائية | `i18n-dictionary-eg.js → strings["Nutrition facts"]` |
| AR-0388 | Calories | السعرات | `i18n-dictionary-eg.js → strings["Calories"]` |
| AR-0389 | Carbs | الكارب | `i18n-dictionary-eg.js → strings["Carbs"]` |
| AR-0390 | Fibre | الألياف | `i18n-dictionary-eg.js → strings["Fibre"]` |
| AR-0391 | Fiber | الألياف | `i18n-dictionary-eg.js → strings["Fiber"]` |
| AR-0392 | Sodium | الصوديوم | `i18n-dictionary-eg.js → strings["Sodium"]` |
| AR-0393 | Allergens | مسببات الحساسية | `i18n-dictionary-eg.js → strings["Allergens"] · +1` |
| AR-0394 | Contains: | فيه: | `i18n-dictionary-eg.js → strings["Contains:"]` |
| AR-0395 | Ready in about | جاهز في حوالي | `i18n-dictionary-eg.js → strings["Ready in about"]` |
| AR-0396 | Salt | ملح | `i18n-dictionary-eg.js → strings["Salt"]` |
| AR-0397 | Sugar | سكر | `i18n-dictionary-eg.js → strings["Sugar"]` |
| AR-0398 | Meal | وجبة | `i18n-dictionary-eg.js → strings["Meal"] · +2` |
| AR-0399 | Recipe | وصفة | `i18n-dictionary-eg.js → strings["Recipe"]` |
| AR-0400 | Servings | عدد الأفراد | `i18n-dictionary-eg.js → strings["Servings"]` |
| AR-0410 | Breakfast | الفطار | `i18n-dictionary-eg.js → strings["Breakfast"]` |
| AR-0411 | Breakfasts | الفطار | `i18n-dictionary-eg.js → strings["Breakfasts"]` |
| AR-0412 | Lunch | الغدا | `i18n-dictionary-eg.js → strings["Lunch"]` |
| AR-0413 | Dinner | العشا | `i18n-dictionary-eg.js → strings["Dinner"]` |
| AR-0414 | Bowls | أطباق الحبوب | `i18n-dictionary-eg.js → strings["Bowls"]` |
| AR-0415 | Salads | السلطات | `i18n-dictionary-eg.js → strings["Salads"]` |
| AR-0416 | Soups | الشوربات | `i18n-dictionary-eg.js → strings["Soups"]` |
| AR-0417 | Mains | أطباق رئيسية | `i18n-dictionary-eg.js → strings["Mains"]` |
| AR-0418 | Wraps | الراب | `i18n-dictionary-eg.js → strings["Wraps"]` |
| AR-0419 | Snacks | سناكس | `i18n-dictionary-eg.js → strings["Snacks"]` |
| AR-0420 | Drinks | المشروبات | `i18n-dictionary-eg.js → strings["Drinks"]` |
| AR-0421 | Desserts | الحلويات | `i18n-dictionary-eg.js → strings["Desserts"]` |
| AR-0422 | Balanced | متوازن | `i18n-dictionary-eg.js → strings["Balanced"]` |
| AR-0423 | Vegan | فيجان | `i18n-dictionary-eg.js → strings["Vegan"]` |
| AR-0424 | Vegetarian | نباتي | `i18n-dictionary-eg.js → strings["Vegetarian"]` |
| AR-0425 | Gluten-free | من غير جلوتين | `i18n-dictionary-eg.js → strings["Gluten-free"]` |
| AR-0426 | Dairy-free | من غير ألبان | `i18n-dictionary-eg.js → strings["Dairy-free"]` |
| AR-0427 | High protein | بروتين عالي | `i18n-dictionary-eg.js → strings["High protein"]` |
| AR-0428 | Low carb | كارب قليل | `i18n-dictionary-eg.js → strings["Low carb"]` |
| AR-0429 | vegan | فيجان | `i18n-dictionary-eg.js → strings["vegan"]` |
| AR-0430 | vegetarian | نباتي | `i18n-dictionary-eg.js → strings["vegetarian"]` |
| AR-0431 | gluten-free | من غير جلوتين | `i18n-dictionary-eg.js → strings["gluten-free"]` |
| AR-0432 | dairy-free | من غير ألبان | `i18n-dictionary-eg.js → strings["dairy-free"]` |
| AR-0433 | high-protein | بروتين عالي | `i18n-dictionary-eg.js → strings["high-protein"]` |
| AR-0434 | low-carb | كارب قليل | `i18n-dictionary-eg.js → strings["low-carb"]` |
| AR-0435 | Gluten | الجلوتين | `i18n-dictionary-eg.js → strings["Gluten"]` |
| AR-0436 | Dairy | ألبان | `i18n-dictionary-eg.js → strings["Dairy"]` |
| AR-0437 | Eggs | البيض | `i18n-dictionary-eg.js → strings["Eggs"]` |
| AR-0438 | Fish | السمك | `i18n-dictionary-eg.js → strings["Fish"]` |
| AR-0439 | Sesame | السمسم | `i18n-dictionary-eg.js → strings["Sesame"]` |
| AR-0440 | Nuts | المكسرات | `i18n-dictionary-eg.js → strings["Nuts"]` |
| AR-0441 | Soy | الصويا | `i18n-dictionary-eg.js → strings["Soy"]` |
| AR-0442 | Monday | الاتنين | `i18n-dictionary-eg.js → strings["Monday"]` |
| AR-0443 | Tuesday | التلات | `i18n-dictionary-eg.js → strings["Tuesday"]` |
| AR-0444 | Wednesday | الأربع | `i18n-dictionary-eg.js → strings["Wednesday"]` |
| AR-0445 | Thursday | الخميس | `i18n-dictionary-eg.js → strings["Thursday"] · +1` |
| AR-0446 | Friday | الجمعة | `i18n-dictionary-eg.js → strings["Friday"] · +1` |
| AR-0447 | Saturday | السبت | `i18n-dictionary-eg.js → strings["Saturday"] · +1` |
| AR-0448 | Sunday | الحد | `i18n-dictionary-eg.js → strings["Sunday"]` |
| AR-0449 | Mon | الاتنين | `i18n-dictionary-eg.js → strings["Mon"]` |
| AR-0450 | Tue | التلات | `i18n-dictionary-eg.js → strings["Tue"]` |
| AR-0451 | Wed | الأربع | `i18n-dictionary-eg.js → strings["Wed"]` |
| AR-0452 | Thu | الخميس | `i18n-dictionary-eg.js → strings["Thu"]` |
| AR-0453 | Fri | الجمعة | `i18n-dictionary-eg.js → strings["Fri"]` |
| AR-0454 | Sat | السبت | `i18n-dictionary-eg.js → strings["Sat"]` |
| AR-0455 | Sun | الحد | `i18n-dictionary-eg.js → strings["Sun"]` |
| AR-0456 | January | يناير | `i18n-dictionary.js → strings["January"]` |
| AR-0457 | February | فبراير | `i18n-dictionary.js → strings["February"]` |
| AR-0458 | March | مارس | `i18n-dictionary.js → strings["March"]` |
| AR-0459 | April | أبريل | `i18n-dictionary.js → strings["April"]` |
| AR-0460 | May | مايو | `i18n-dictionary.js → strings["May"]` |
| AR-0461 | June | يونيو | `i18n-dictionary.js → strings["June"]` |
| AR-0462 | July | يوليو | `i18n-dictionary.js → strings["July"]` |
| AR-0463 | August | أغسطس | `i18n-dictionary.js → strings["August"]` |
| AR-0464 | September | سبتمبر | `i18n-dictionary.js → strings["September"]` |
| AR-0465 | October | أكتوبر | `i18n-dictionary.js → strings["October"]` |
| AR-0466 | November | نوفمبر | `i18n-dictionary.js → strings["November"]` |
| AR-0467 | December | ديسمبر | `i18n-dictionary.js → strings["December"]` |
| AR-0468 | Jan | يناير | `i18n-dictionary.js → strings["Jan"]` |
| AR-0469 | Feb | فبراير | `i18n-dictionary.js → strings["Feb"]` |
| AR-0470 | Mar | مارس | `i18n-dictionary.js → strings["Mar"]` |
| AR-0471 | Apr | أبريل | `i18n-dictionary.js → strings["Apr"]` |
| AR-0472 | Jun | يونيو | `i18n-dictionary.js → strings["Jun"]` |
| AR-0473 | Jul | يوليو | `i18n-dictionary.js → strings["Jul"]` |
| AR-0474 | Aug | أغسطس | `i18n-dictionary.js → strings["Aug"]` |
| AR-0475 | Sep | سبتمبر | `i18n-dictionary.js → strings["Sep"]` |
| AR-0476 | Sept | سبتمبر | `i18n-dictionary.js → strings["Sept"]` |
| AR-0477 | Oct | أكتوبر | `i18n-dictionary.js → strings["Oct"]` |
| AR-0478 | Nov | نوفمبر | `i18n-dictionary.js → strings["Nov"]` |
| AR-0479 | Dec | ديسمبر | `i18n-dictionary.js → strings["Dec"]` |
| AR-0480 | Today | النهارده | `i18n-dictionary-eg.js → strings["Today"]` |
| AR-0481 | Tomorrow | بكرة | `i18n-dictionary-eg.js → strings["Tomorrow"]` |
| AR-0482 | This week | الأسبوع ده | `i18n-dictionary-eg.js → strings["This week"]` |
| AR-0483 | Monday to Sunday | من الاتنين للحد | `i18n-dictionary-eg.js → strings["Monday to Sunday"]` |
| AR-0484 | Add breakfast | زوّد الفطار | `i18n-dictionary-eg.js → strings["Add breakfast"]` |
| AR-0485 | Add lunch | زوّد الغدا | `i18n-dictionary-eg.js → strings["Add lunch"]` |
| AR-0486 | Add dinner | زوّد العشا | `i18n-dictionary-eg.js → strings["Add dinner"]` |
| AR-0487 | Add meal | زوّد وجبة | `i18n-dictionary-eg.js → strings["Add meal"]` |
| AR-0488 | Pick a | اختار | `i18n-dictionary-eg.js → strings["Pick a"]` |
| AR-0489 | Choose | اختار | `i18n-dictionary-eg.js → strings["Choose"]` |
| AR-0241 | Miso Salmon | سلمون بالميسو | `i18n-dictionary-eg.js → strings["Miso Salmon"] · +1` |
| AR-0262 | Golden Lentil Soup | شوربة العدس | `i18n-dictionary-eg.js → strings["Golden Lentil Soup"] · +2` |
| AR-0491 | Avocado Sourdough | توست الأفوكادو | `i18n-dictionary-eg.js → strings["Avocado Sourdough"]` |
| AR-0278 | Overnight Date Oats | شوفان بالتمر | `i18n-dictionary-eg.js → strings["Overnight Date Oats"] · +2` |
| AR-0294 | Harissa Roast Veg Pasta | باستا خضار بالهريسة | `i18n-dictionary-eg.js → strings["Harissa Roast Veg Pasta"] · +1` |
| AR-0302 | Falafel Power Wrap | راب فلافل | `i18n-dictionary-eg.js → strings["Falafel Power Wrap"] · +1` |
| AR-1115 | Falafel Power Wraps | راب فلافل | `i18n-dictionary-eg.js → strings["Falafel Power Wraps"] · +1` |
| AR-0492 | Beet & Labneh Toast | توست البنجر واللبنة | `i18n-dictionary-eg.js → strings["Beet & Labneh Toast"]` |
| AR-0493 | Dark Chocolate & Date Bites | بايتس شوكولاتة وتمر | `i18n-dictionary-eg.js → strings["Dark Chocolate & Date Bites"]` |
| AR-0325 | Grilled Halloumi Bowl | طبق الحلومي المشوي | `i18n-dictionary-eg.js → strings["Grilled Halloumi Bowl"] · +1` |
| AR-0340 | Roasted Tomato Soup | شوربة طماطم مشوية | `i18n-dictionary-eg.js → strings["Roasted Tomato Soup"] · +1` |
| AR-0496 | Za'atar Egg Flatbread | عيش زعتر بالبيض | `i18n-dictionary-eg.js → strings["Za'atar Egg Flatbread"]` |
| AR-0497 | Freekeh Chicken Bowl | طبق فراخ بالفريكة | `i18n-dictionary-eg.js → strings["Freekeh Chicken Bowl"]` |
| AR-1130 | Watermelon & Feta Salad | سلطة البطيخ والفيتا | `i18n-dictionary-eg.js → strings["Watermelon & Feta Salad"] · +1` |
| AR-1158 | Labneh & Za'atar Toast | توست اللبنة والزعتر | `i18n-dictionary-eg.js → strings["Labneh & Za'atar Toast"] · +1` |
| AR-0499 | Halloumi | الحلومي | `i18n-dictionary-eg.js → strings["Halloumi"]` |
| AR-0500 | Labneh | اللبنة | `i18n-dictionary-eg.js → strings["Labneh"]` |
| AR-0501 | Tahini | الطحينة | `i18n-dictionary-eg.js → strings["Tahini"]` |
| AR-0502 | Freekeh | الفريكة | `i18n-dictionary-eg.js → strings["Freekeh"]` |
| AR-0503 | Hummus | الحمص | `i18n-dictionary-eg.js → strings["Hummus"]` |
| AR-0504 | Quinoa | الكينوا | `i18n-dictionary-eg.js → strings["Quinoa"]` |
| AR-0505 | Sourdough | العيش المخمر | `i18n-dictionary-eg.js → strings["Sourdough"]` |
| AR-0282 | Medjool dates | تمر مجهول | `i18n-dictionary-eg.js → strings["Medjool dates"] · +3` |
| AR-0506 | Avocado | الأفوكادو | `i18n-dictionary-eg.js → strings["Avocado"]` |
| AR-0507 | Banana | الموز | `i18n-dictionary-eg.js → strings["Banana"]` |
| AR-0508 | Basil | الريحان | `i18n-dictionary-eg.js → strings["Basil"]` |
| AR-0509 | Carrot | الجزر | `i18n-dictionary-eg.js → strings["Carrot"]` |
| AR-0510 | Chia seeds | بذور الشيا | `i18n-dictionary-eg.js → strings["Chia seeds"]` |
| AR-0511 | Chicken thigh | ورك فراخ | `i18n-dictionary-eg.js → strings["Chicken thigh"]` |
| AR-0512 | Chickpeas | الحمص | `i18n-dictionary-eg.js → strings["Chickpeas"]` |
| AR-0513 | Chilli flakes | شطة مجروشة | `i18n-dictionary-eg.js → strings["Chilli flakes"]` |
| AR-0514 | Chopped walnuts | جوز مفروم | `i18n-dictionary-eg.js → strings["Chopped walnuts"]` |
| AR-0515 | Cinnamon | القرفة | `i18n-dictionary-eg.js → strings["Cinnamon"]` |
| AR-0323 | Cocoa powder | بودرة كاكاو | `i18n-dictionary-eg.js → strings["Cocoa powder"] · +1` |
| AR-0516 | Coriander | الكزبرة | `i18n-dictionary-eg.js → strings["Coriander"]` |
| AR-0517 | Cos lettuce | خس كوز | `i18n-dictionary-eg.js → strings["Cos lettuce"]` |
| AR-0518 | Cucumber | الخيار | `i18n-dictionary-eg.js → strings["Cucumber"]` |
| AR-0519 | Cumin | الكمون | `i18n-dictionary-eg.js → strings["Cumin"]` |
| AR-0520 | Dill | الشبت | `i18n-dictionary-eg.js → strings["Dill"]` |
| AR-0521 | Edamame | إدامامي | `i18n-dictionary-eg.js → strings["Edamame"]` |
| AR-0522 | Fennel | الشمر | `i18n-dictionary-eg.js → strings["Fennel"]` |
| AR-0523 | Feta | الفيتا | `i18n-dictionary-eg.js → strings["Feta"]` |
| AR-0524 | Flatbread | عيش مفرود | `i18n-dictionary-eg.js → strings["Flatbread"]` |
| AR-0525 | Garlic | التوم | `i18n-dictionary-eg.js → strings["Garlic"]` |
| AR-0526 | Garlic yoghurt | زبادي بالتوم | `i18n-dictionary-eg.js → strings["Garlic yoghurt"]` |
| AR-0527 | Ginger | الجنزبيل | `i18n-dictionary-eg.js → strings["Ginger"]` |
| AR-0345 | Greek yoghurt | زبادي يوناني | `i18n-dictionary-eg.js → strings["Greek yoghurt"] · +2` |
| AR-0528 | Herb oil | زيت بالأعشاب | `i18n-dictionary-eg.js → strings["Herb oil"]` |
| AR-0530 | Kale | كيل | `i18n-dictionary-eg.js → strings["Kale"]` |
| AR-0531 | Lemon | الليمون | `i18n-dictionary-eg.js → strings["Lemon"]` |
| AR-0318 | Lemon zest | بشر ليمون | `i18n-dictionary-eg.js → strings["Lemon zest"] · +1` |
| AR-0532 | Lime | ليم أخضر | `i18n-dictionary-eg.js → strings["Lime"]` |
| AR-0533 | Mint | النعناع | `i18n-dictionary-eg.js → strings["Mint"]` |
| AR-0534 | Oat drink | لبن شوفان | `i18n-dictionary-eg.js → strings["Oat drink"]` |
| AR-0535 | Olive oil | زيت الزيتون | `i18n-dictionary-eg.js → strings["Olive oil"]` |
| AR-0536 | Onion | البصل | `i18n-dictionary-eg.js → strings["Onion"]` |
| AR-0537 | Orange segments | شرايح برتقان | `i18n-dictionary-eg.js → strings["Orange segments"]` |
| AR-0246 | Pak choi | بوك تشوي | `i18n-dictionary-eg.js → strings["Pak choi"] · +1` |
| AR-0538 | Parsley | البقدونس | `i18n-dictionary-eg.js → strings["Parsley"]` |
| AR-0539 | Pasta | الباستا | `i18n-dictionary-eg.js → strings["Pasta"]` |
| AR-0309 | Pickled onion | بصل مخلل | `i18n-dictionary-eg.js → strings["Pickled onion"] · +1` |
| AR-0540 | Poached egg | بيضة بوشيه | `i18n-dictionary-eg.js → strings["Poached egg"]` |
| AR-0541 | Pumpkin seeds | لب قرع | `i18n-dictionary-eg.js → strings["Pumpkin seeds"]` |
| AR-0542 | Radish | الفجل | `i18n-dictionary-eg.js → strings["Radish"]` |
| AR-0543 | Red lentils | العدس الأحمر | `i18n-dictionary-eg.js → strings["Red lentils"]` |
| AR-0544 | Red pepper | الفلفل الأحمر | `i18n-dictionary-eg.js → strings["Red pepper"]` |
| AR-0314 | Roasted beetroot | بنجر مشوي | `i18n-dictionary-eg.js → strings["Roasted beetroot"] · +1` |
| AR-0256 | Roasted peppers | فلفل مشوي | `i18n-dictionary-eg.js → strings["Roasted peppers"] · +2` |
| AR-0328 | Roasted squash | قرع مشوي | `i18n-dictionary-eg.js → strings["Roasted squash"] · +1` |
| AR-0223 | Roasted sweet potato | بطاطا حلوة مشوية | `i18n-dictionary-eg.js → strings["Roasted sweet potato"] · +1` |
| AR-0545 | Rolled oats | شوفان مجروش | `i18n-dictionary-eg.js → strings["Rolled oats"]` |
| AR-0243 | Salmon fillet | فيليه سلمون | `i18n-dictionary-eg.js → strings["Salmon fillet"] · +1` |
| AR-0546 | Sea salt | ملح البحر | `i18n-dictionary-eg.js → strings["Sea salt"]` |
| AR-0547 | Sesame seeds | بذور السمسم | `i18n-dictionary-eg.js → strings["Sesame seeds"]` |
| AR-0307 | Shredded cabbage | كرنب مبشور | `i18n-dictionary-eg.js → strings["Shredded cabbage"] · +1` |
| AR-0548 | Soft boiled egg | بيض مسلوق طري | `i18n-dictionary-eg.js → strings["Soft boiled egg"]` |
| AR-0224 | Spiced chickpeas | حمص متبل | `i18n-dictionary-eg.js → strings["Spiced chickpeas"] · +1` |
| AR-0549 | Tahini lemon dressing | تتبيلة طحينة وليمون | `i18n-dictionary-eg.js → strings["Tahini lemon dressing"]` |
| AR-0310 | Tahini lemon sauce | صوص طحينة وليمون | `i18n-dictionary-eg.js → strings["Tahini lemon sauce"] · +1` |
| AR-0550 | Toasted pumpkin seeds | لب قرع محمص | `i18n-dictionary-eg.js → strings["Toasted pumpkin seeds"]` |
| AR-0551 | Turmeric | الكركم | `i18n-dictionary-eg.js → strings["Turmeric"]` |
| AR-0552 | Vanilla | الفانيليا | `i18n-dictionary-eg.js → strings["Vanilla"]` |
| AR-0553 | Vegetable stock | شوربة خضار | `i18n-dictionary-eg.js → strings["Vegetable stock"]` |
| AR-0244 | White miso | ميسو أبيض | `i18n-dictionary-eg.js → strings["White miso"] · +1` |
| AR-0304 | Wholemeal wrap | راب قمح كامل | `i18n-dictionary-eg.js → strings["Wholemeal wrap"] · +1` |
| AR-0554 | Almonds | اللوز | `i18n-dictionary-eg.js → strings["Almonds"]` |
| AR-0555 | Baby gem lettuce | خس صغير | `i18n-dictionary-eg.js → strings["Baby gem lettuce"]` |
| AR-0329 | Baby spinach | سبانخ صغيرة | `i18n-dictionary-eg.js → strings["Baby spinach"] · +1` |
| AR-0556 | Baked falafel | فلافل في الفرن | `i18n-dictionary-eg.js → strings["Baked falafel"]` |
| AR-0245 | Brown rice | رز بني | `i18n-dictionary-eg.js → strings["Brown rice"] · +1` |
| AR-0257 | Cherry tomatoes | طماطم كرزية | `i18n-dictionary-eg.js → strings["Cherry tomatoes"] · +3` |
| AR-0557 | Citrus dressing | تتبيلة حمضيات | `i18n-dictionary-eg.js → strings["Citrus dressing"]` |
| AR-0558 | Fresh herbs | أعشاب طازة | `i18n-dictionary-eg.js → strings["Fresh herbs"]` |
| AR-0334 | Grilled chicken breast | صدر فراخ مشوي | `i18n-dictionary-eg.js → strings["Grilled chicken breast"] · +1` |
| AR-0559 | Harissa | الهريسة | `i18n-dictionary-eg.js → strings["Harissa"]` |
| AR-0560 | Tomato | الطماطم | `i18n-dictionary-eg.js → strings["Tomato"]` |
| AR-0561 | Tomatoes | الطماطم | `i18n-dictionary-eg.js → strings["Tomatoes"]` |
| AR-0564 | 35 × weight | 35 × الوزن | `i18n-dictionary.js → strings["35 × weight"]` |
| AR-0565 | 14 × target ÷ 1,000 | 14 × الهدف ÷ 1,000 | `i18n-dictionary.js → strings["14 × target ÷ 1,000"]` |
| AR-0566 | kg ÷ m² | كجم ÷ م² | `i18n-dictionary.js → strings["kg ÷ m²"]` |
| AR-1303 | Omar Adel, operations | عمر عادل، العمليات | `i18n-dictionary.js → strings["Omar Adel, operations"] · +1` |
| AR-0570 | The Verdant kitchen | مطبخ Verdant | `i18n-dictionary.js → strings["The Verdant kitchen"]` |
| AR-0576 | Loading dishes… | بنحمّل الأطباق… | `i18n-dictionary-eg.js → strings["Loading dishes…"]` |

## 4. المخطط — Planner

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-0577 | Build your week | اعمل أسبوعك | `i18n-dictionary-eg.js → strings["Build your week"]` |
| AR-0578 | Generate my week | اعمل أسبوعي على طول | `i18n-dictionary-eg.js → strings["Generate my week"]` |
| AR-0579 | Generate | اعمل | `i18n-dictionary-eg.js → strings["Generate"]` |
| AR-0580 | Clear week | امسح الأسبوع | `i18n-dictionary-eg.js → strings["Clear week"]` |
| AR-0581 | Reset | ابدأ تاني | `i18n-dictionary-eg.js → strings["Reset"]` |
| AR-0585 | Save plan | احفظ الخطة | `i18n-dictionary-eg.js → strings["Save plan"]` |
| AR-0586 | Print my week | اطبع أسبوعي | `i18n-dictionary-eg.js → strings["Print my week"] · +1` |
| AR-0587 | Print | اطبع | `i18n-dictionary-eg.js → strings["Print"]` |
| AR-0588 | Weekly summary | ملخص الأسبوع | `i18n-dictionary-eg.js → strings["Weekly summary"]` |
| AR-0592 | Adjust your targets | عدّل أهدافك | `i18n-dictionary-eg.js → strings["Adjust your targets"]` |
| AR-0593 | Daily target | الهدف اليومي | `i18n-dictionary-eg.js → strings["Daily target"]` |
| AR-0594 | Daily targets | الأهداف اليومية | `i18n-dictionary-eg.js → strings["Daily targets"]` |
| AR-0600 | Days with meals | أيام فيها أكل | `i18n-dictionary-eg.js → strings["Days with meals"]` |
| AR-0601 | Meals planned | وجبات متخططة | `i18n-dictionary-eg.js → strings["Meals planned"]` |
| AR-0612 | Average per day | متوسط اليوم | `i18n-dictionary-eg.js → strings["Average per day"]` |
| AR-0615 | Energy | الطاقة | `i18n-dictionary-eg.js → strings["Energy"]` |
| AR-0616 | Carbohydrates | الكارب | `i18n-dictionary-eg.js → strings["Carbohydrates"]` |
| AR-0617 | Fat | الدهون | `i18n-dictionary-eg.js → strings["Fat"]` |
| AR-0618 | Protein | البروتين | `i18n-dictionary-eg.js → strings["Protein"]` |
| AR-0619 | On target | ماشي على الهدف | `i18n-dictionary-eg.js → strings["On target"]` |
| AR-0622 | Pick a meal | اختار وجبة | `i18n-dictionary-eg.js → strings["Pick a meal"]` |
| AR-0623 | Change | بدّل | `i18n-dictionary-eg.js → strings["Change"]` |
| AR-0624 | Selected | اتختار | `i18n-dictionary-eg.js → strings["Selected"]` |
| AR-0628 | Meal category | فئة الوجبة | `i18n-dictionary-eg.js → strings["Meal category"]` |
| AR-0629 | Search menu | دوّر في القايمة | `i18n-dictionary-eg.js → strings["Search menu"]` |
| AR-0630 | Remove meal | شيل الوجبة | `i18n-dictionary-eg.js → strings["Remove meal"]` |
| AR-0631 | Meal removed from | شيلنا الوجبة من | `i18n-dictionary-eg.js → strings["Meal removed from"]` |
| AR-0632 | · Member since | · عندنا من | `i18n-dictionary-eg.js → strings["· Member since"]` |
| AR-0633 | Your targets are ready — | أهدافك جاهزة — | `i18n-dictionary-eg.js → strings["Your targets are ready —"]` |
| AR-0635 | kcal · | سعرة · | `i18n-dictionary-eg.js → strings["kcal ·"]` |
| AR-0636 | g protein · | جم بروتين · | `i18n-dictionary-eg.js → strings["g protein ·"]` |
| AR-0637 | meals · | وجبات · | `i18n-dictionary-eg.js → strings["meals ·"]` |
| AR-0640 | The planner is unavailable | المخطط مش شغّال | `i18n-dictionary-eg.js → strings["The planner is unavailable"]` |
| AR-0642 | Clear search and filters | امسح البحث والفلاتر | `i18n-dictionary-eg.js → strings["Clear search and filters"] · +1` |
| AR-0643 | Search meals | دوّر في الوجبات | `i18n-dictionary-eg.js → strings["Search meals"] · +1` |
| AR-0644 | Search meals… | دوّر في الوجبات… | `i18n-dictionary-eg.js → strings["Search meals…"] · +1` |
| AR-0645 | Remove current meal | شيل الوجبة دي | `i18n-dictionary-eg.js → strings["Remove current meal"] · +1` |

### نصوص مباشرة من كود الصفحة

| ID | English | عربي | الموضع | ملاحظة |
| --- | --- | --- | --- | --- |
| AR-0692 | Removed … from … | اتشالت  | `assets/js/pages/planner.js:1079` | جزء جملة يُركّب في المتصفح |
| AR-0693 | Removed … from … |  من يوم  | `assets/js/pages/planner.js:1079` | جزء جملة يُركّب في المتصفح |
| AR-0694 | The planner is unavailable | الخطة مش متاحة | `assets/js/pages/planner.js:1121` | جزء جملة يُركّب في المتصفح |
| AR-0695 | Your saved week could not be loaded in this browser. Try reloading the page, or browse the menu in the meantime. | معرفناش نحمّل أسبوعك المتخزّن في المتصفح ده. جرّب تعيد تحميل الصفحة، أو شوف القائمة لحد ما الصفحة ترجع تشتغل. | `assets/js/pages/planner.js:1123` | في COPY-AR.md |
| AR-0696 | Browse the menu | شوف القائمة | `assets/js/pages/planner.js:1125` | جزء جملة يُركّب في المتصفح |
| AR-0656 | kcal / g | سعرة | `assets/js/pages/planner.js:213` | جزء جملة يُركّب في المتصفح |
| AR-0657 | kcal / g | جم | `assets/js/pages/planner.js:213` | جزء جملة يُركّب في المتصفح |
| AR-0658 | Pick a … for … | اختار  | `assets/js/pages/planner.js:224` | جزء جملة يُركّب في المتصفح |
| AR-0659 | Pick a … for … |  ليوم  | `assets/js/pages/planner.js:224` | جزء جملة يُركّب في المتصفح |
| AR-0660 | Remove … from … | شيل  | `assets/js/pages/planner.js:355` | جزء جملة يُركّب في المتصفح |
| AR-0661 | Remove … from … |  من  | `assets/js/pages/planner.js:355` | جزء جملة يُركّب في المتصفح |
| AR-0662 |  g protein |  بروتين | `assets/js/pages/planner.js:358` | جزء جملة يُركّب في المتصفح |
| AR-0663 |  of 3 meals |  من أصل 3 وجبات | `assets/js/pages/planner.js:403` | جزء جملة يُركّب في المتصفح |
| AR-0664 | calories: … of … kilocalories (…% of daily target) | سعرات  | `assets/js/pages/planner.js:408` | جزء جملة يُركّب في المتصفح |
| AR-0665 | calories: … of … kilocalories (…% of daily target) |  من  | `assets/js/pages/planner.js:408` | جزء جملة يُركّب في المتصفح |
| AR-0666 | calories: … of … kilocalories (…% of daily target) |  سعرة ( | `assets/js/pages/planner.js:408` | جزء جملة يُركّب في المتصفح |
| AR-0667 | calories: … of … kilocalories (…% of daily target) | % من هدف اليوم) | `assets/js/pages/planner.js:408` | جزء جملة يُركّب في المتصفح |
| AR-0668 |  to go |  فاضلة | `assets/js/pages/planner.js:448` | جزء جملة يُركّب في المتصفح |
| AR-0669 |  over target |  أكتر من الهدف | `assets/js/pages/planner.js:449` | جزء جملة يُركّب في المتصفح |
| AR-0670 | % of the daily target | % من هدف اليوم | `assets/js/pages/planner.js:457` | جزء جملة يُركّب في المتصفح |
| AR-0646 | Monday | الاثنين | `assets/js/pages/planner.js:48` | جزء جملة يُركّب في المتصفح |
| AR-0647 | Tuesday | الثلاثاء | `assets/js/pages/planner.js:49` | جزء جملة يُركّب في المتصفح |
| AR-0648 | Wednesday | الأربعاء | `assets/js/pages/planner.js:50` | جزء جملة يُركّب في المتصفح |
| AR-0671 | Saved · … of 21 meals | اتحفظ ·  | `assets/js/pages/planner.js:501` | جزء جملة يُركّب في المتصفح |
| AR-0672 | Saved · … of 21 meals |  من 21 وجبة | `assets/js/pages/planner.js:501` | جزء جملة يُركّب في المتصفح |
| AR-0673 |  of 21 meals planned |  من 21 وجبة في الخطة | `assets/js/pages/planner.js:506` | في COPY-AR.md |
| AR-0674 |  of 21 |  من 21 | `assets/js/pages/planner.js:509` | جزء جملة يُركّب في المتصفح |
| AR-0445 | Thursday | الخميس | `assets/js/pages/planner.js:51` | جزء جملة يُركّب في المتصفح · مشترك مع القاموس |
| AR-0446 | Friday | الجمعة | `assets/js/pages/planner.js:52` | جزء جملة يُركّب في المتصفح · مشترك مع القاموس |
| AR-0447 | Saturday | السبت | `assets/js/pages/planner.js:53` | جزء جملة يُركّب في المتصفح · مشترك مع القاموس |
| AR-0649 | Sunday | الأحد | `assets/js/pages/planner.js:54` | جزء جملة يُركّب في المتصفح |
| AR-0650 | Breakfast | الفطور | `assets/js/pages/planner.js:58` | جزء جملة يُركّب في المتصفح |
| AR-0651 | Lunch | الغداء | `assets/js/pages/planner.js:59` | جزء جملة يُركّب في المتصفح |
| AR-0675 |  meals · … kcal a day. Your week is ready. |  وجبة ·  | `assets/js/pages/planner.js:591` | جزء جملة يُركّب في المتصفح |
| AR-0676 |  meals · … kcal a day. Your week is ready. |  سعرة في اليوم. أسبوعك جاهز. | `assets/js/pages/planner.js:591` | في COPY-AR.md |
| AR-0652 | Dinner | العشاء | `assets/js/pages/planner.js:60` | جزء جملة يُركّب في المتصفح |
| AR-0653 | breakfast | فطور | `assets/js/pages/planner.js:65` | جزء جملة يُركّب في المتصفح |
| AR-0677 | Week saved · … of 21 meals. Plans are saved to this browser. | أسبوعك اتحفظ ·  | `assets/js/pages/planner.js:658` | جزء جملة يُركّب في المتصفح |
| AR-0678 | Week saved · … of 21 meals. Plans are saved to this browser. |  من 21 وجبة. الخطة متخزّنة في المتصفح ده. | `assets/js/pages/planner.js:658` | في COPY-AR.md |
| AR-0654 | lunch | غداء | `assets/js/pages/planner.js:66` | جزء جملة يُركّب في المتصفح |
| AR-0655 | dinner | عشاء | `assets/js/pages/planner.js:67` | جزء جملة يُركّب في المتصفح |
| AR-0679 |  min |  دقيقة | `assets/js/pages/planner.js:716` | جزء جملة يُركّب في المتصفح |
| AR-0680 | Selected … / Choose … for … | اتختار  | `assets/js/pages/planner.js:725` | جزء جملة يُركّب في المتصفح |
| AR-0681 | Selected … / Choose … for … | اختار  | `assets/js/pages/planner.js:725` | جزء جملة يُركّب في المتصفح |
| AR-0682 | Selected … / Choose … for … |  ليوم  | `assets/js/pages/planner.js:725` | جزء جملة يُركّب في المتصفح |
| AR-0683 | 1 … meal | وجبة  | `assets/js/pages/planner.js:815` | جزء جملة يُركّب في المتصفح |
| AR-0684 | … … meals |  وجبات  | `assets/js/pages/planner.js:816` | جزء جملة يُركّب في المتصفح |
| AR-0685 | Try a different search, or clear the filters to see every meal for this slot. | جرّب تدوّر بكلمة تانية، أو امسح الفلاتر عشان تشوف كل الوجبات المتاحة هنا. | `assets/js/pages/planner.js:828` | في COPY-AR.md |
| AR-0642 | Clear search and filters | امسح البحث والفلاتر | `assets/js/pages/planner.js:830` | جزء جملة يُركّب في المتصفح · مشترك مع القاموس |
| AR-0686 | Search meals | دوّر على وجبات | `assets/js/pages/planner.js:871` | جزء جملة يُركّب في المتصفح |
| AR-0687 | Search meals… | دوّر على وجبات… | `assets/js/pages/planner.js:872` | جزء جملة يُركّب في المتصفح |
| AR-0688 | Remove current meal | شيل الوجبة الحالية | `assets/js/pages/planner.js:873` | جزء جملة يُركّب في المتصفح |
| AR-0398 | Meal | وجبة | `assets/js/pages/planner.js:970` | جزء جملة يُركّب في المتصفح · مشترك مع القاموس |
| AR-0689 | Added … for … | اتضافت  | `assets/js/pages/planner.js:972` | جزء جملة يُركّب في المتصفح |
| AR-0690 | Added … for … |  ليوم  | `assets/js/pages/planner.js:972` | جزء جملة يُركّب في المتصفح |
| AR-0691 | Meal removed from … | اتشالت الوجبة من يوم  | `assets/js/pages/planner.js:983` | في COPY-AR.md |

## 5. التغذية — Nutrition calculator

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-0839 | Nutrition calculator | حاسبة التغذية | `i18n-dictionary-eg.js → strings["Nutrition calculator"]` |
| AR-0843 | Your details | بياناتك | `i18n-dictionary-eg.js → strings["Your details"]` |
| AR-0844 | Sex | إنت | `i18n-dictionary-eg.js → strings["Sex"]` |
| AR-0845 | Female | ست | `i18n-dictionary-eg.js → strings["Female"]` |
| AR-0846 | Male | راجل | `i18n-dictionary-eg.js → strings["Male"]` |
| AR-0847 | Women | ستات | `i18n-dictionary-eg.js → strings["Women"]` |
| AR-0848 | Men | رجالة | `i18n-dictionary-eg.js → strings["Men"]` |
| AR-0849 | Age (years) | العمر (بالسنين) | `i18n-dictionary-eg.js → strings["Age (years)"]` |
| AR-0850 | Height (cm) | الطول (سم) | `i18n-dictionary-eg.js → strings["Height (cm)"]` |
| AR-0851 | Weight (kg) | الوزن (كجم) | `i18n-dictionary-eg.js → strings["Weight (kg)"]` |
| AR-0852 | e.g. 30 | مثال: 30 | `i18n-dictionary-eg.js → strings["e.g. 30"] · +1` |
| AR-0853 | e.g. 80 | مثال: 80 | `i18n-dictionary-eg.js → strings["e.g. 80"] · +1` |
| AR-0854 | e.g. 180 | مثال: 180 | `i18n-dictionary-eg.js → strings["e.g. 180"] · +1` |
| AR-0858 | Activity level | مستوى نشاطك | `i18n-dictionary-eg.js → strings["Activity level"]` |
| AR-0860 | Sedentary | قاعد على طول | `i18n-dictionary-eg.js → strings["Sedentary"]` |
| AR-0863 | Lightly active | نشاط خفيف | `i18n-dictionary-eg.js → strings["Lightly active"]` |
| AR-0866 | Moderately active | نشاط متوسط | `i18n-dictionary-eg.js → strings["Moderately active"]` |
| AR-0869 | Active | نشيط | `i18n-dictionary-eg.js → strings["Active"]` |
| AR-0872 | Athlete | رياضي | `i18n-dictionary-eg.js → strings["Athlete"]` |
| AR-0875 | sedentary | نشاط قليل | `i18n-dictionary-eg.js → strings["sedentary"]` |
| AR-0876 | lightly active | نشاط خفيف | `i18n-dictionary-eg.js → strings["lightly active"]` |
| AR-0877 | moderately active | نشاط متوسط | `i18n-dictionary-eg.js → strings["moderately active"]` |
| AR-0878 | active | نشاط عالي | `i18n-dictionary-eg.js → strings["active"]` |
| AR-0879 | an athlete | رياضة يومية | `i18n-dictionary-eg.js → strings["an athlete"]` |
| AR-0886 | Your goal | هدفك | `i18n-dictionary-eg.js → strings["Your goal"]` |
| AR-0887 | Lose weight | تخس | `i18n-dictionary-eg.js → strings["Lose weight"]` |
| AR-0888 | Maintain | تثبت وزنك | `i18n-dictionary-eg.js → strings["Maintain"]` |
| AR-0889 | Gain weight | تزيد وزنك | `i18n-dictionary-eg.js → strings["Gain weight"]` |
| AR-0890 | lose weight gently | تخس بالراحة | `i18n-dictionary-eg.js → strings["lose weight gently"]` |
| AR-0891 | maintain weight | تثبت وزنك | `i18n-dictionary-eg.js → strings["maintain weight"]` |
| AR-0892 | gain weight steadily | تزيد بالراحة | `i18n-dictionary-eg.js → strings["gain weight steadily"]` |
| AR-0905 | Choose your typical week | اختار أسبوعك العادي | `i18n-dictionary-eg.js → strings["Choose your typical week"]` |
| AR-0909 | Your daily target | هدفك اليومي | `i18n-dictionary-eg.js → strings["Your daily target"]` |
| AR-0927 | BMR | حرقك وانت مرتاح | `i18n-dictionary-eg.js → strings["BMR"]` |
| AR-0929 | Body mass index | مؤشر كتلة الجسم | `i18n-dictionary-eg.js → strings["Body mass index"]` |
| AR-0945 | A daily target | هدف يومي | `i18n-dictionary-eg.js → strings["A daily target"]` |
| AR-0946 | What you will get | هتاخد إيه | `i18n-dictionary-eg.js → strings["What you will get"]` |
| AR-0948 | Water | الميه | `i18n-dictionary-eg.js → strings["Water"]` |
| AR-0949 | Underweight | وزنك قليل | `i18n-dictionary-eg.js → strings["Underweight"]` |
| AR-0950 | Healthy range | النطاق الصحي | `i18n-dictionary-eg.js → strings["Healthy range"]` |
| AR-0951 | Overweight | وزنك زايد | `i18n-dictionary-eg.js → strings["Overweight"]` |
| AR-0952 | Obese range | نطاق السمنة | `i18n-dictionary-eg.js → strings["Obese range"]` |
| AR-0958 | Transparency first | الوضوح الأول | `i18n-dictionary-eg.js → strings["Transparency first"]` |
| AR-0961 | What balance looks like | التوازن شكله إيه | `i18n-dictionary-eg.js → strings["What balance looks like"]` |
| AR-0962 | Putting numbers to work | نخلّي الأرقام تشتغل | `i18n-dictionary-eg.js → strings["Putting numbers to work"]` |
| AR-0965 | Protein at each meal | بروتين في كل وجبة | `i18n-dictionary-eg.js → strings["Protein at each meal"]` |
| AR-0971 | Fibre without effort | ألياف من غير مجهود | `i18n-dictionary-eg.js → strings["Fibre without effort"]` |
| AR-0978 | Build my planner | اعمل خطتي | `i18n-dictionary-eg.js → strings["Build my planner"]` |
| AR-0979 | , in the | ، في | `i18n-dictionary-eg.js → strings[", in the"]` |
| AR-0980 | , age | ، العمر | `i18n-dictionary-eg.js → strings[", age"]` |
| AR-0981 | · aiming to | · وهدفك | `i18n-dictionary-eg.js → strings["· aiming to"]` |
| AR-0984 | kcal a day for your goal | سعرة في اليوم لهدفك | `i18n-dictionary-eg.js → strings["kcal a day for your goal"]` |
| AR-0985 | — kcal a day | — سعرة في اليوم | `i18n-dictionary-eg.js → strings["— kcal a day"]` |
| AR-0986 | kcal a day | سعرة في اليوم | `i18n-dictionary-eg.js → strings["kcal a day"]` |
| AR-0992 | g a day | جم في اليوم | `i18n-dictionary-eg.js → strings["g a day"]` |
| AR-0993 | ml a day | مل في اليوم | `i18n-dictionary-eg.js → strings["ml a day"]` |
| AR-0994 | of energy | من طاقتك | `i18n-dictionary-eg.js → strings["of energy"]` |

## 6. الوصفات — Recipes

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-1186 | Browse recipes | دوّر في الوصفات | `i18n-dictionary-eg.js → strings["Browse recipes"]` |
| AR-1187 | Featured recipe | وصفة مميزة | `i18n-dictionary-eg.js → strings["Featured recipe"]` |
| AR-1188 | From the Verdant kitchen | من مطبخ Verdant | `i18n-dictionary-eg.js → strings["From the Verdant kitchen"]` |
| AR-1196 | recipes | وصفة | `i18n-dictionary-eg.js → strings["recipes"]` |
| AR-1198 | Max time | أقصى وقت | `i18n-dictionary-eg.js → strings["Max time"]` |
| AR-1199 | Any time | أي وقت | `i18n-dictionary-eg.js → strings["Any time"]` |
| AR-1200 | Tags | التصنيفات | `i18n-dictionary-eg.js → strings["Tags"]` |
| AR-1201 | Cook it | اطبخها | `i18n-dictionary-eg.js → strings["Cook it"]` |
| AR-1202 | View recipe | شوف الوصفة | `i18n-dictionary-eg.js → strings["View recipe"]` |
| AR-1203 | Save recipe | احفظ الوصفة | `i18n-dictionary-eg.js → strings["Save recipe"]` |
| AR-1204 | Print recipe | اطبع الوصفة | `i18n-dictionary-eg.js → strings["Print recipe"]` |
| AR-1205 | Print recipe for | اطبع وصفة | `i18n-dictionary-eg.js → strings["Print recipe for"]` |
| AR-1206 | Method | الطريقة | `i18n-dictionary-eg.js → strings["Method"]` |
| AR-1207 | Cook’s tip: | نصيحة الشيف: | `i18n-dictionary-eg.js → strings["Cook’s tip:"]` |
| AR-1208 | Cook's tip: | نصيحة الشيف: | `i18n-dictionary-eg.js → strings["Cook's tip:"]` |
| AR-1212 | Up to 15 min | لحد 15 دقيقة | `i18n-dictionary-eg.js → strings["Up to 15 min"]` |
| AR-1213 | Up to 30 min | لحد 30 دقيقة | `i18n-dictionary-eg.js → strings["Up to 30 min"]` |
| AR-1214 | Up to 45 min | لحد 45 دقيقة | `i18n-dictionary-eg.js → strings["Up to 45 min"]` |
| AR-1218 | Cook's tip | نصيحة الشيف | `i18n-dictionary-eg.js → strings["Cook's tip"]` |
| AR-1219 | Cook’s tip | نصيحة الشيف | `i18n-dictionary-eg.js → strings["Cook’s tip"]` |

## 7. المجلة — Journal

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-1307 | Featured story | قصة مميزة | `i18n-dictionary-eg.js → strings["Featured story"]` |
| AR-1308 | Journal stories are coming | قصص المجلة جاية | `i18n-dictionary-eg.js → strings["Journal stories are coming"]` |
| AR-1309 | Latest stories | أحدث القصص | `i18n-dictionary-eg.js → strings["Latest stories"]` |
| AR-1310 | More to read | اقرا كمان | `i18n-dictionary-eg.js → strings["More to read"]` |
| AR-1311 | View all stories | شوف كل القصص | `i18n-dictionary-eg.js → strings["View all stories"]` |
| AR-1312 | No stories here yet | لسه مفيش قصص هنا | `i18n-dictionary-eg.js → strings["No stories here yet"]` |
| AR-1315 | Search stories | دوّر في القصص | `i18n-dictionary-eg.js → strings["Search stories"]` |
| AR-1320 | Habits | عادات | `i18n-dictionary-eg.js → strings["Habits"]` |
| AR-1321 | Kitchen | المطبخ | `i18n-dictionary-eg.js → strings["Kitchen"]` |
| AR-1322 | Sustainability | الاستدامة | `i18n-dictionary-eg.js → strings["Sustainability"]` |
| AR-1323 | Verdant contributor | كاتب في Verdant | `i18n-dictionary-eg.js → strings["Verdant contributor"]` |
| AR-1324 | Verdant kitchen | مطبخ Verdant | `i18n-dictionary-eg.js → strings["Verdant kitchen"]` |
| AR-1325 | Written in Maadi | اتكتبت في المعادي | `i18n-dictionary-eg.js → strings["Written in Maadi"]` |
| AR-1331 | Related reading | اقرا كمان | `i18n-dictionary-eg.js → strings["Related reading"]` |
| AR-1332 | Back to stories | ارجع للقصص | `i18n-dictionary-eg.js → strings["Back to stories"]` |
| AR-1333 | Written by | كتبها | `i18n-dictionary-eg.js → strings["Written by"]` |
| AR-1334 | By | بقلم | `i18n-dictionary-eg.js → strings["By"]` |
| AR-1335 | Keep reading | اقرا كمان | `i18n-dictionary-eg.js → strings["Keep reading"]` |
| AR-1336 | Back to journal | ارجع للمجلة | `i18n-dictionary-eg.js → strings["Back to journal"]` |
| AR-1337 | Team member | عضو في الفريق | `i18n-dictionary-eg.js → strings["Team member"]` |

## 8. مين إحنا — About

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-1380 | Our story | حكايتنا | `i18n-dictionary-eg.js → strings["Our story"]` |
| AR-1381 | Our manifesto | إحنا بنؤمن بإيه | `i18n-dictionary-eg.js → strings["Our manifesto"]` |
| AR-1382 | How we got here | وصلنا هنا إزاي | `i18n-dictionary-eg.js → strings["How we got here"]` |
| AR-1384 | Our first kitchen | مطبخنا الأول | `i18n-dictionary-eg.js → strings["Our first kitchen"]` |
| AR-1389 | The people | الناس | `i18n-dictionary-eg.js → strings["The people"]` |
| AR-1393 | Nutrition Lead | مسؤولة التغذية | `i18n-dictionary-eg.js → strings["Nutrition Lead"]` |
| AR-1394 | Head of Sourcing | مسؤولة التوريد | `i18n-dictionary-eg.js → strings["Head of Sourcing"]` |
| AR-1356 | Operations | العمليات | `i18n-dictionary-eg.js → strings["Operations"] · +1` |
| AR-1395 | What we hold to | اللي بنتمسك بيه | `i18n-dictionary-eg.js → strings["What we hold to"]` |
| AR-1399 | How to read our labels | تقرا ملصقاتنا إزاي | `i18n-dictionary-eg.js → strings["How to read our labels"]` |
| AR-1400 | Taste the difference | جرّب الفرق بنفسك | `i18n-dictionary-eg.js → strings["Taste the difference"]` |
| AR-1403 | Waste nothing | ما نهدِرش حاجة | `i18n-dictionary-eg.js → strings["Waste nothing"]` |
| AR-1404 | Seasonal sourcing | بنجيب من الموسم | `i18n-dictionary-eg.js → strings["Seasonal sourcing"]` |
| AR-1405 | Grains and legumes | الحبوب والبقول | `i18n-dictionary-eg.js → strings["Grains and legumes"]` |
| AR-1406 | Vegetables and herbs | خضار وأعشاب | `i18n-dictionary-eg.js → strings["Vegetables and herbs"]` |
| AR-1407 | Fruit, in its moment | فاكهة في موسمها | `i18n-dictionary-eg.js → strings["Fruit, in its moment"] · +1` |
| AR-1408 | Dairy, eggs and labneh | ألبان وبيض ولبنة | `i18n-dictionary-eg.js → strings["Dairy, eggs and labneh"]` |
| AR-1374 | Four delivery zones | أربع مناطق توصيل | `i18n-dictionary-eg.js → strings["Four delivery zones"] · +1` |
| AR-1413 | rooted | من مكونات طازة | `i18n-dictionary-eg.js → strings["rooted"]` |
| AR-1415 | Food with | أكل له | `i18n-dictionary-eg.js → strings["Food with"]` |
| AR-1416 | in the people | وفي الناس | `i18n-dictionary-eg.js → strings["in the people"]` |
| AR-1438 | Come say hello | تعالى سلّم علينا | `i18n-dictionary-eg.js → strings["Come say hello"]` |
| AR-1457 | 5,000 meals served | اتقدم 5,000 وجبة | `i18n-dictionary-eg.js → strings["5,000 meals served"]` |

## 9. كلّمنا — Contact

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-1484 | Contact us | كلّمنا | `i18n-dictionary-eg.js → strings["Contact us"]` |
| AR-1486 | Get in touch | تواصل معانا | `i18n-dictionary-eg.js → strings["Get in touch"]` |
| AR-1487 | Send message | ابعت الرسالة | `i18n-dictionary-eg.js → strings["Send message"]` |
| AR-1488 | Send another message | ابعت رسالة تانية | `i18n-dictionary-eg.js → strings["Send another message"]` |
| AR-1489 | Message received | وصلتنا رسالتك | `i18n-dictionary-eg.js → strings["Message received"]` |
| AR-1491 | Your message | رسالتك | `i18n-dictionary-eg.js → strings["Your message"]` |
| AR-1492 | Your name | اسمك | `i18n-dictionary-eg.js → strings["Your name"]` |
| AR-1493 | Your reference | رقم الرسالة بتاعك | `i18n-dictionary-eg.js → strings["Your reference"]` |
| AR-1495 | Choose a topic | اختار الموضوع | `i18n-dictionary-eg.js → strings["Choose a topic"]` |
| AR-1496 | Order help | مساعدة في الطلب | `i18n-dictionary-eg.js → strings["Order help"]` |
| AR-1497 | Meal plans | خطط الوجبات | `i18n-dictionary-eg.js → strings["Meal plans"]` |
| AR-1498 | Corporate | للشركات | `i18n-dictionary-eg.js → strings["Corporate"]` |
| AR-1499 | Other | حاجة تانية | `i18n-dictionary-eg.js → strings["Other"]` |
| AR-1507 | characters | حرف | `i18n-dictionary-eg.js → strings["characters"]` |
| AR-1512 | , or email | ، أو بالإيميل | `i18n-dictionary-eg.js → strings[", or email"]` |
| AR-1513 | your email | إيميلك | `i18n-dictionary-eg.js → strings["your email"]` |
| AR-1515 | Before you write | قبل ما تكتب | `i18n-dictionary-eg.js → strings["Before you write"] · +1` |
| AR-1516 | Good questions | أسئلة بتتكرر | `i18n-dictionary-eg.js → strings["Good questions"]` |
| AR-1522 | Call or WhatsApp | كلّمنا أو واتساب | `i18n-dictionary-eg.js → strings["Call or WhatsApp"]` |
| AR-1523 | Phone & WhatsApp | التليفون وواتساب | `i18n-dictionary-eg.js → strings["Phone & WhatsApp"]` |
| AR-1524 | Message us on WhatsApp | كلّمنا واتساب | `i18n-dictionary-eg.js → strings["Message us on WhatsApp"]` |
| AR-1528 | On Road 9 in Maadi | في شارع 9 بالمعادي | `i18n-dictionary-eg.js → strings["On Road 9 in Maadi"]` |
| AR-1529 | Find the kitchen | لاقي المطبخ | `i18n-dictionary-eg.js → strings["Find the kitchen"]` |
| AR-1530 | Opening hours | ساعات الشغل | `i18n-dictionary-eg.js → strings["Opening hours"]` |
| AR-1531 | Hours: | الشغل: | `i18n-dictionary-eg.js → strings["Hours:"]` |
| AR-1533 | Verdant studio | استوديو Verdant | `i18n-dictionary-eg.js → strings["Verdant studio"]` |
| AR-1539 | Say | قول | `i18n-dictionary-eg.js → strings["Say"]` |
| AR-1541 | hello | مرحبًا | `i18n-dictionary-eg.js → strings["hello"]` |
| AR-1542 | Write to us | اكتب لنا | `i18n-dictionary-eg.js → strings["Write to us"]` |
| AR-1543 | Quick checks | بصّة سريعة | `i18n-dictionary-eg.js → strings["Quick checks"]` |
| AR-1556 | Allergies: | الحساسية: | `i18n-dictionary-eg.js → strings["Allergies:"]` |
| AR-1557 | Changes: | التعديلات: | `i18n-dictionary-eg.js → strings["Changes:"]` |
| AR-1558 | Delivery: | التوصيل: | `i18n-dictionary-eg.js → strings["Delivery:"]` |

## 10. السلة والدفع — Cart and checkout

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-1575 | Your basket — Verdant | سلتك — Verdant | `i18n-dictionary-eg.js → strings["Your basket — Verdant"]` |
| AR-1578 | Order summary | ملخص الطلب | `i18n-dictionary-eg.js → strings["Order summary"]` |
| AR-1579 | Your items | الحاجات بتاعتك | `i18n-dictionary-eg.js → strings["Your items"]` |
| AR-1580 | Items | الأصناف | `i18n-dictionary-eg.js → strings["Items"]` |
| AR-1581 | Subtotal | المجموع الفرعي | `i18n-dictionary-eg.js → strings["Subtotal"]` |
| AR-1582 | Delivery | التوصيل | `i18n-dictionary-eg.js → strings["Delivery"]` |
| AR-1583 | Discount | الخصم | `i18n-dictionary-eg.js → strings["Discount"]` |
| AR-1584 | Total | المجموع كله | `i18n-dictionary-eg.js → strings["Total"]` |
| AR-1585 | Checkout | الدفع | `i18n-dictionary-eg.js → strings["Checkout"]` |
| AR-1586 | Continue shopping | كمّل تسوق | `i18n-dictionary-eg.js → strings["Continue shopping"]` |
| AR-1587 | Continue to checkout | كمّل للدفع | `i18n-dictionary-eg.js → strings["Continue to checkout"]` |
| AR-1588 | Place order | أكّد الطلب | `i18n-dictionary-eg.js → strings["Place order"]` |
| AR-1589 | Back to basket | ارجع للسلة | `i18n-dictionary-eg.js → strings["Back to basket"]` |
| AR-1590 | Contact details | بيانات التواصل | `i18n-dictionary-eg.js → strings["Contact details"]` |
| AR-1591 | Full name | الاسم بالكامل | `i18n-dictionary-eg.js → strings["Full name"] · +1` |
| AR-1592 | Email | الإيميل | `i18n-dictionary-eg.js → strings["Email"]` |
| AR-1593 | Phone | التليفون | `i18n-dictionary-eg.js → strings["Phone"]` |
| AR-1594 | Delivery address | عنوان التوصيل | `i18n-dictionary-eg.js → strings["Delivery address"]` |
| AR-1595 | Area | المنطقة | `i18n-dictionary-eg.js → strings["Area"]` |
| AR-1596 | Street | الشارع | `i18n-dictionary-eg.js → strings["Street"]` |
| AR-1597 | Building | المبنى | `i18n-dictionary-eg.js → strings["Building"]` |
| AR-1598 | Apartment | الشقة | `i18n-dictionary-eg.js → strings["Apartment"]` |
| AR-1599 | (optional) | (اختياري) | `i18n-dictionary-eg.js → strings["(optional)"]` |
| AR-1600 | Address notes | ملاحظات العنوان | `i18n-dictionary-eg.js → strings["Address notes"]` |
| AR-1601 | Delivery note | ملحوظة التوصيل | `i18n-dictionary-eg.js → strings["Delivery note"]` |
| AR-1602 | Delivery slot | ميعاد التوصيل | `i18n-dictionary-eg.js → strings["Delivery slot"]` |
| AR-1603 | Choose a delivery slot | اختار ميعاد التوصيل | `i18n-dictionary-eg.js → strings["Choose a delivery slot"]` |
| AR-1604 | Choose your area | اختار منطقتك | `i18n-dictionary-eg.js → strings["Choose your area"]` |
| AR-1611 | Signed in as | داخل باسم | `i18n-dictionary-eg.js → strings["Signed in as"]` |
| AR-1616 | Almost there | فاضل حتة صغيرة | `i18n-dictionary-eg.js → strings["Almost there"]` |
| AR-1622 | Promo code | كود الخصم | `i18n-dictionary-eg.js → strings["Promo code"] · +1` |
| AR-1623 | Apply | فعّل | `i18n-dictionary-eg.js → strings["Apply"]` |
| AR-1624 | Remove code | شيل الكود | `i18n-dictionary-eg.js → strings["Remove code"]` |
| AR-1629 | Discount applied | اتفعّل الخصم | `i18n-dictionary-eg.js → strings["Discount applied"]` |
| AR-1633 | 20% off your first order | خصم 20% على أول طلب | `i18n-dictionary-eg.js → strings["20% off your first order"]` |
| AR-1635 | Free delivery | التوصيل ببلاش | `i18n-dictionary-eg.js → strings["Free delivery"]` |
| AR-1636 | applied — | اتفعّل — | `i18n-dictionary-eg.js → strings["applied —"]` |
| AR-1637 | is paused: | واقف دلوقتي: | `i18n-dictionary-eg.js → strings["is paused:"]` |
| AR-1638 | needs a subtotal of EGP | محتاج مجموع | `i18n-dictionary-eg.js → strings["needs a subtotal of EGP"]` |
| AR-1641 | Payment | الدفع | `i18n-dictionary-eg.js → strings["Payment"]` |
| AR-1642 | Cash on delivery | كاش عند الاستلام | `i18n-dictionary-eg.js → strings["Cash on delivery"]` |
| AR-1643 | Card | كارت | `i18n-dictionary-eg.js → strings["Card"]` |
| AR-1644 | Card (demo) | كارت (تجريبي) | `i18n-dictionary-eg.js → strings["Card (demo)"]` |
| AR-1649 | Card number | رقم الكارت | `i18n-dictionary-eg.js → strings["Card number"]` |
| AR-1650 | Expiry | تاريخ الانتهاء | `i18n-dictionary-eg.js → strings["Expiry"]` |
| AR-1658 | Thank you — order confirmed | شكرًا — الطلب اتأكد | `i18n-dictionary-eg.js → strings["Thank you — order confirmed"]` |
| AR-1661 | View my orders | شوف طلباتي | `i18n-dictionary-eg.js → strings["View my orders"]` |
| AR-1666 | Delivering | بنوصّل | `i18n-dictionary-eg.js → strings["Delivering"]` |
| AR-1671 | Free delivery on orders over | التوصيل ببلاش فوق | `i18n-dictionary-eg.js → strings["Free delivery on orders over"]` |
| AR-1674 | View basket | شوف السلة | `i18n-dictionary-eg.js → strings["View basket"]` |
| AR-1675 | Continue | كمّل | `i18n-dictionary-eg.js → strings["Continue"]` |

## 11. الحساب — Login and sign-up

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-1705 | Sign in — Verdant | دخول — Verdant | `i18n-dictionary-eg.js → strings["Sign in — Verdant"]` |
| AR-1708 | Good to see you | مبسوطين نشوفك | `i18n-dictionary-eg.js → strings["Good to see you"]` |
| AR-1711 | Create an account | اعمل حساب | `i18n-dictionary-eg.js → strings["Create an account"]` |
| AR-1712 | Create account | اعمل حساب | `i18n-dictionary-eg.js → strings["Create account"]` |
| AR-1716 | Sign in | دخول | `i18n-dictionary-eg.js → strings["Sign in"]` |
| AR-1717 | Sign out | خروج | `i18n-dictionary-eg.js → strings["Sign out"]` |
| AR-1732 | Fill in the demo details | املا بيانات التجربة | `i18n-dictionary-eg.js → strings["Fill in the demo details"]` |
| AR-1739 | Password | كلمة السر | `i18n-dictionary-eg.js → strings["Password"]` |
| AR-1740 | Confirm password | أكّد كلمة السر | `i18n-dictionary-eg.js → strings["Confirm password"]` |
| AR-1741 | Your password | كلمة السر بتاعتك | `i18n-dictionary-eg.js → strings["Your password"] · +1` |
| AR-1746 | Password strength | قوة كلمة السر | `i18n-dictionary-eg.js → strings["Password strength"]` |
| AR-1749 | Good | كويسة | `i18n-dictionary-eg.js → strings["Good"]` |
| AR-1750 | Strong | قوية | `i18n-dictionary-eg.js → strings["Strong"]` |
| AR-1751 | Weak | ضعيفة | `i18n-dictionary-eg.js → strings["Weak"]` |
| AR-1752 | Fair | معقولة | `i18n-dictionary-eg.js → strings["Fair"]` |
| AR-1754 | Show password | وري كلمة السر | `i18n-dictionary-eg.js → strings["Show password"] · +1` |
| AR-1755 | Hide password | خبي كلمة السر | `i18n-dictionary-eg.js → strings["Hide password"] · +1` |
| AR-1757 | Stay signed in | خلّيني داخل | `i18n-dictionary-eg.js → strings["Stay signed in"]` |
| AR-1763 | Continue with Google | كمّل بـ Google | `i18n-dictionary-eg.js → strings["Continue with Google"]` |
| AR-1764 | or | أو | `i18n-dictionary-eg.js → strings["or"]` |
| AR-1765 | Diet preference | تفضيل أكلك | `i18n-dictionary-eg.js → strings["Diet preference"]` |
| AR-1768 | I agree to the | موافق على | `i18n-dictionary-eg.js → strings["I agree to the"]` |
| AR-1771 | You’re signed in | إنت داخل | `i18n-dictionary-eg.js → strings["You’re signed in"]` |
| AR-1772 | You're signed in | إنت داخل | `i18n-dictionary-eg.js → strings["You're signed in"]` |
| AR-1773 | You’re signed in as | إنت داخل باسم | `i18n-dictionary-eg.js → strings["You’re signed in as"]` |
| AR-1774 | You're signed in as | إنت داخل باسم | `i18n-dictionary-eg.js → strings["You're signed in as"]` |
| AR-1775 | Back to home | ارجع للرئيسية | `i18n-dictionary-eg.js → strings["Back to home"]` |
| AR-1776 | Go to dashboard | روح للوحة التحكم | `i18n-dictionary-eg.js → strings["Go to dashboard"]` |
| AR-1777 | Welcome back, | أهلًا بعودتك، | `i18n-dictionary-eg.js → strings["Welcome back,"]` |
| AR-1778 | Join Verdant | انضم لـ Verdant | `i18n-dictionary-eg.js → strings["Join Verdant"]` |
| AR-1779 | Your account | حسابك | `i18n-dictionary-eg.js → strings["Your account"]` |
| AR-1780 | Account for | حساب | `i18n-dictionary-eg.js → strings["Account for"]` |
| AR-1781 | Verdant member | عضو في Verdant | `i18n-dictionary-eg.js → strings["Verdant member"]` |
| AR-1782 | Member | عضو | `i18n-dictionary-eg.js → strings["Member"]` |
| AR-1783 | Member since | عندنا من | `i18n-dictionary-eg.js → strings["Member since"]` |

## 12. لوحة التحكم — Dashboard

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-1787 | Good morning | صباح الفل | `i18n-dictionary-eg.js → strings["Good morning"]` |
| AR-1788 | Good afternoon | نهارك فل | `i18n-dictionary-eg.js → strings["Good afternoon"]` |
| AR-1789 | Good evening | مساءك فل | `i18n-dictionary-eg.js → strings["Good evening"]` |
| AR-1790 | Your Verdant account | حسابك في Verdant | `i18n-dictionary-eg.js → strings["Your Verdant account"]` |
| AR-1791 | Your Verdant week | أسبوعك في Verdant | `i18n-dictionary-eg.js → strings["Your Verdant week"]` |
| AR-1792 | Your week, at a glance | أسبوعك ببصّة واحدة | `i18n-dictionary-eg.js → strings["Your week, at a glance"]` |
| AR-1793 | Today’s plan | خطة النهارده | `i18n-dictionary-eg.js → strings["Today’s plan"]` |
| AR-1794 | Today's plan | خطة النهارده | `i18n-dictionary-eg.js → strings["Today's plan"]` |
| AR-1795 | Today against your target | النهارده مقابل هدفك | `i18n-dictionary-eg.js → strings["Today against your target"]` |
| AR-1799 | Overview | ملخص | `i18n-dictionary-eg.js → strings["Overview"]` |
| AR-1800 | My plan | خطتي | `i18n-dictionary-eg.js → strings["My plan"]` |
| AR-1801 | Favourites | المفضلة | `i18n-dictionary-eg.js → strings["Favourites"]` |
| AR-1802 | Orders | طلباتك | `i18n-dictionary-eg.js → strings["Orders"]` |
| AR-1803 | Profile | الملف بتاعي | `i18n-dictionary-eg.js → strings["Profile"]` |
| AR-1804 | Quick actions | حاجات سريعة | `i18n-dictionary-eg.js → strings["Quick actions"]` |
| AR-1805 | Orders placed | طلبات عملتها | `i18n-dictionary-eg.js → strings["Orders placed"]` |
| AR-1809 | or the | أو في | `i18n-dictionary-eg.js → strings["or the"]` |
| AR-1810 | nutrition calculator | حاسبة التغذية | `i18n-dictionary-eg.js → strings["nutrition calculator"]` |
| AR-1818 | Save changes | احفظ التعديلات | `i18n-dictionary-eg.js → strings["Save changes"]` |
| AR-1826 | Demo: | تجريبي: | `i18n-dictionary-eg.js → strings["Demo:"]` |
| AR-1829 | Saved meals & recipes | وجبات ووصفات محفوظة | `i18n-dictionary-eg.js → strings["Saved meals & recipes"]` |
| AR-1830 | Favourites, kept safe | المفضلة في أمان | `i18n-dictionary-eg.js → strings["Favourites, kept safe"]` |
| AR-1836 | Cook a recipe | اطبخ وصفة | `i18n-dictionary-eg.js → strings["Cook a recipe"]` |
| AR-1837 | See favourites | شوف المفضلة | `i18n-dictionary-eg.js → strings["See favourites"]` |
| AR-1843 | No orders yet | لسه مفيش طلبات | `i18n-dictionary-eg.js → strings["No orders yet"]` |
| AR-1844 | No plan yet | لسه مفيش خطة | `i18n-dictionary-eg.js → strings["No plan yet"]` |
| AR-1847 | Pending | مستني | `i18n-dictionary-eg.js → strings["Pending"]` |
| AR-1848 | Preparing | بيتجهز | `i18n-dictionary-eg.js → strings["Preparing"]` |
| AR-1849 | Confirmed | اتأكد | `i18n-dictionary-eg.js → strings["Confirmed"]` |
| AR-1850 | Delivered | وصل | `i18n-dictionary-eg.js → strings["Delivered"]` |
| AR-1851 | Cancelled | اتلغى | `i18n-dictionary-eg.js → strings["Cancelled"]` |
| AR-1852 | Canceled | اتلغى | `i18n-dictionary-eg.js → strings["Canceled"]` |
| AR-1853 | Order | طلب | `i18n-dictionary-eg.js → strings["Order"]` |
| AR-1854 | Reference | الرقم | `i18n-dictionary-eg.js → strings["Reference"]` |
| AR-1855 | Date | التاريخ | `i18n-dictionary-eg.js → strings["Date"]` |
| AR-1856 | Status | الحالة | `i18n-dictionary-eg.js → strings["Status"]` |
| AR-1862 | Calories today | سعرات النهارده | `i18n-dictionary-eg.js → strings["Calories today"]` |
| AR-1863 | calories | سعرات | `i18n-dictionary-eg.js → strings["calories"]` |
| AR-1864 | today | النهارده | `i18n-dictionary-eg.js → strings["today"]` |
| AR-1865 | Demo User | مستخدم تجريبي | `i18n-dictionary-eg.js → strings["Demo User"]` |
| AR-1866 | Demo | ديمو | `i18n-dictionary-eg.js → strings["Demo"]` |
| AR-1870 | Sort by | رتّب حسب | `i18n-dictionary-eg.js → strings["Sort by"]` |

## 13. 404 وعناوين الصفحات — 404, page titles, meta descriptions, shared fragments

### نصوص الواجهة

| ID | English | عربي | المصدر |
| --- | --- | --- | --- |
| AR-1875 | Page not found | الصفحة مش موجودة | `i18n-dictionary-eg.js → strings["Page not found"]` |
| AR-1881 | Popular right now: | الناس بتطلب دلوقتي: | `i18n-dictionary-eg.js → strings["Popular right now:"]` |
| AR-1882 | Go home | روح للرئيسية | `i18n-dictionary-eg.js → strings["Go home"]` |
| AR-1883 | Search the menu | دوّر في القايمة | `i18n-dictionary-eg.js → strings["Search the menu"]` |
| AR-1885 | 0 characters | 0 حرف | `i18n-dictionary-eg.js → strings["0 characters"]` |
| AR-1886 | 0 items | 0 صنف | `i18n-dictionary-eg.js → strings["0 items"]` |
| AR-1887 | 1 item | صنف واحد | `i18n-dictionary-eg.js → strings["1 item"]` |
| AR-1561 | Contact — Verdant | كلّمنا — Verdant | `i18n-dictionary-eg.js → strings["Contact — Verdant"]` |
| AR-1345 | Journal — Verdant | المجلة — Verdant | `i18n-dictionary-eg.js → strings["Journal — Verdant"]` |
| AR-0571 | Menu — Verdant | القايمة — Verdant | `i18n-dictionary-eg.js → strings["Menu — Verdant"]` |
| AR-1444 | Our story — Verdant | حكايتنا — Verdant | `i18n-dictionary-eg.js → strings["Our story — Verdant"]` |
| AR-1216 | Recipes — Verdant | الوصفات — Verdant | `i18n-dictionary-eg.js → strings["Recipes — Verdant"]` |
| AR-1993 | Edit in planner | عدّل في المخطط | `i18n-dictionary-eg.js → strings["Edit in planner"]` |
| AR-1994 | Meals and recipes you’ve saved | وجبات ووصفات حفظتها | `i18n-dictionary-eg.js → strings["Meals and recipes you’ve saved"]` |
| AR-1995 | Meals and recipes you've saved | وجبات ووصفات حفظتها | `i18n-dictionary-eg.js → strings["Meals and recipes you've saved"]` |
| AR-1996 | Meals planned of 21 | وجبات متخططة من 21 | `i18n-dictionary-eg.js → strings["Meals planned of 21"]` |
| AR-1998 | Search recipes | دوّر في الوصفات | `i18n-dictionary-eg.js → strings["Search recipes"]` |
| AR-1999 | Sourcing | التوريد | `i18n-dictionary-eg.js → strings["Sourcing"]` |
| AR-2000 | Studio | الاستوديو | `i18n-dictionary-eg.js → strings["Studio"]` |
| AR-2001 | We cook, you live | إحنا نطبخ، وإنت عيش | `i18n-dictionary-eg.js → strings["We cook, you live"]` |
| AR-2006 | dietary paths | أنظمة غذائية | `i18n-dictionary-eg.js → strings["dietary paths"]` |
| AR-2007 | applied | اتفعّل | `i18n-dictionary-eg.js → strings["applied"]` |
| AR-2008 | kcal / day | سعرة في اليوم | `i18n-dictionary-eg.js → strings["kcal / day"]` |
| AR-2009 | kcal | سعرة | `i18n-dictionary-eg.js → strings["kcal"]` |
| AR-2010 | g | جم | `i18n-dictionary-eg.js → strings["g"]` |
| AR-2011 | min | دقايق | `i18n-dictionary-eg.js → strings["min"]` |
| AR-2013 | Free delivery unlocked | التوصيل بقى ببلاش | `i18n-dictionary-eg.js → strings["Free delivery unlocked"]` |
| AR-2014 | Free (FREEDEL) | ببلاش (FREEDEL) | `i18n-dictionary-eg.js → strings["Free (FREEDEL)"]` |
| AR-2015 | away from free delivery | على التوصيل المجاني | `i18n-dictionary-eg.js → strings["away from free delivery"]` |
| AR-2016 | more for free delivery | للتوصيل المجاني | `i18n-dictionary-eg.js → strings["more for free delivery"]` |
| AR-2017 | g protein/day | جم بروتين في اليوم | `i18n-dictionary-eg.js → strings["g protein/day"]` |
| AR-2018 | kcal a day against a | سعرة في اليوم مقابل | `i18n-dictionary-eg.js → strings["kcal a day against a"]` |
| AR-2019 | of 21 meals planned | من 21 وجبة في الخطة | `i18n-dictionary-eg.js → strings["of 21 meals planned"]` |
| AR-2022 | Discount ( | الخصم ( | `i18n-dictionary-eg.js → strings["Discount ("]` |
| AR-2023 | kilocalories ( | سعرة ( | `i18n-dictionary-eg.js → strings["kilocalories ("]` |
| AR-2024 | Saved · | اتحفظ · | `i18n-dictionary-eg.js → strings["Saved ·"]` |
| AR-2025 | Week saved · | اتحفظ الأسبوع · | `i18n-dictionary-eg.js → strings["Week saved ·"]` |
| AR-2026 | View details for | شوف تفاصيل | `i18n-dictionary-eg.js → strings["View details for"]` |
| AR-2027 | View recipe for | شوف وصفة | `i18n-dictionary-eg.js → strings["View recipe for"]` |
| AR-2028 | Read featured story: | اقرا القصة المميزة: | `i18n-dictionary-eg.js → strings["Read featured story:"]` |
| AR-2030 | Today’s bowl | طبق النهارده | `i18n-dictionary-eg.js → strings["Today’s bowl"]` |
| AR-2031 | Rated | التقييم | `i18n-dictionary-eg.js → strings["Rated"]` |
| AR-2032 | See it on the menu | شوفه في القايمة | `i18n-dictionary-eg.js → strings["See it on the menu"]` |
| AR-2033 | The Sunday plate | طبق الحد | `i18n-dictionary-eg.js → strings["The Sunday plate"]` |
| AR-2034 | The Verdant | مجلة Verdant | `i18n-dictionary-eg.js → strings["The Verdant"]` |
| AR-2035 | . Hours: | . الشغل: | `i18n-dictionary-eg.js → strings[". Hours:"]` |
| AR-2036 | · Password | · كلمة السر | `i18n-dictionary-eg.js → strings["· Password"]` |
| AR-2037 | Search results | نتائج البحث | `i18n-dictionary-eg.js → strings["Search results"] · +1` |
| AR-1348 | Nour El-Sayed | نور السيد | `i18n-dictionary.js → strings["Nour El-Sayed"] · +1` |
| AR-1252 | Karim Hassan | كريم حسن | `i18n-dictionary.js → strings["Karim Hassan"] · +3` |
| AR-1237 | Salma Fathy | سلمى فتحي | `i18n-dictionary.js → strings["Salma Fathy"] · +2` |
| AR-1355 | Omar Adel | عمر عادل | `i18n-dictionary.js → strings["Omar Adel"] · +1` |

## 14. أعداد وتقدم المخطط — Counts, planner progress and weekly totals

### أنماط الترجمة

| ID | النمط الإنجليزي | البديل العربي | مثال | المصدر |
| --- | --- | --- | --- | --- |
| AR-0697 | `/^Showing (\d+) of (\d+) dishes$/i` | بيظهر $1 من $2 طبق | بيظهر 1 من 16 طبق | `i18n-dictionary-eg.js → patterns[0]` |
| AR-0698 | `/^Showing (\d+) of (\d+) dish$/i` | بيظهر $1 من $2 طبق | بيظهر 1 من 16 طبق | `i18n-dictionary-eg.js → patterns[1]` |
| AR-0699 | `/^Showing (\d+) of (\d+) results$/i` | بيظهر $1 من $2 نتيجة | بيظهر 1 من 16 نتيجة | `i18n-dictionary-eg.js → patterns[2]` |
| AR-0700 | `/^Showing 1 of ([3-9]\|10) stories$/i` | بيظهر قصة واحدة من $1 قصص | — | `i18n-dictionary-eg.js → patterns[3]` |
| AR-0701 | `/^Showing 1 of (\d+) stories$/i` | بيظهر قصة واحدة من $1 قصة | بيظهر قصة واحدة من 16 قصة | `i18n-dictionary-eg.js → patterns[4]` |
| AR-0702 | `/^Showing 2 of ([3-9]\|10) stories$/i` | بيظهر قصتان من $1 قصص | — | `i18n-dictionary-eg.js → patterns[5]` |
| AR-0703 | `/^Showing 2 of (\d+) stories$/i` | بيظهر قصتان من $1 قصة | — | `i18n-dictionary-eg.js → patterns[6]` |
| AR-0704 | `/^Showing ([3-9]\|10) of ([3-9]\|10) stories$/i` | بيظهر $1 قصص من $2 قصص | — | `i18n-dictionary-eg.js → patterns[7]` |
| AR-0705 | `/^Showing ([3-9]\|10) of (\d+) stories$/i` | بيظهر $1 قصص من $2 قصة | — | `i18n-dictionary-eg.js → patterns[8]` |
| AR-0706 | `/^Showing (\d+) of ([3-9]\|10) stories$/i` | بيظهر $1 من $2 قصص | — | `i18n-dictionary-eg.js → patterns[9]` |
| AR-0707 | `/^Showing (\d+) of (\d+) stories$/i` | بيظهر $1 من $2 قصة | بيظهر 1 من 16 قصة | `i18n-dictionary-eg.js → patterns[10]` |
| AR-0708 | `/^Showing (\d+) of (\d+) recipes$/i` | بيظهر $1 من $2 وصفة | بيظهر 1 من 16 وصفة | `i18n-dictionary-eg.js → patterns[11]` |
| AR-0709 | `/^Showing (\d+) of (\d+) meals$/i` | بيظهر $1 من $2 وجبة | بيظهر 1 من 16 وجبة | `i18n-dictionary-eg.js → patterns[12]` |
| AR-0710 | `/^Showing (\d+) of (\d+)$/i` | بيظهر $1 من $2 | بيظهر 1 من 16 | `i18n-dictionary-eg.js → patterns[13]` |
| AR-0711 | `/^([\d,]+) of 21 meals planned\. Open the planner to swap, add or auto-generate the rest\.$/i` | $1 من 21 وجبة في الخطة. افتح المخطط عشان تبدّل أو تزوّد أو تعمل الباقي أوتوماتيك. | — | `i18n-dictionary-eg.js → patterns[14]` |
| AR-0712 | `/^(\d+) of 21 meals planned\.$/i` | $1 من 21 وجبة في الخطة. | — | `i18n-dictionary-eg.js → patterns[15]` |
| AR-0713 | `/^(\d+) of 21 meals planned$/i` | $1 من 21 وجبة في الخطة | 1 من 21 وجبة في الخطة | `i18n-dictionary-eg.js → patterns[16]` |
| AR-0714 | `/^(\d+) of (\d+) meals planned\.$/i` | $1 من $2 وجبة في الخطة. | — | `i18n-dictionary-eg.js → patterns[17]` |
| AR-0715 | `/^(\d+) of (\d+) meals planned$/i` | اتخطط $1 من $2 وجبة | اتخطط 1 من 21 وجبة | `i18n-dictionary-eg.js → patterns[18]` |
| AR-0716 | `/^(\d+) of 21 meals\.$/i` | $1 من 21 وجبة. | — | `i18n-dictionary-eg.js → patterns[19]` |
| AR-0717 | `/^(\d+) of (\d+) meals\.$/i` | $1 من $2 وجبة. | — | `i18n-dictionary-eg.js → patterns[20]` |
| AR-0718 | `/^(\d+) of (\d+) meals$/i` | $1 من $2 وجبة | — | `i18n-dictionary-eg.js → patterns[21] · +1` |
| AR-0719 | `/^(\d+) of 21 meals$/i` | $1 من 21 وجبة | — | `i18n-dictionary-eg.js → patterns[22] · +1` |
| AR-0720 | `/^(\d+) of (\d+)$/i` | $1 من $2 | — | `i18n-dictionary-eg.js → patterns[23] · +1` |
| AR-0721 | `/^Saved · (\d+) of 21 meals$/i` | اتحفظ · $1 من 21 وجبة | — | `i18n-dictionary-eg.js → patterns[24] · +1` |
| AR-0722 | `/^Saved · (.+)$/i` | اتحفظ · $1 | — | `i18n-dictionary-eg.js → patterns[25] · +1` |
| AR-0723 | `/^Week saved · (.+)$/i` | اتحفظ الأسبوع · $1 | — | `i18n-dictionary-eg.js → patterns[26]` |
| AR-0724 | `/^(\d+) meals · ([\d,]+) kcal\/day · (\d+) g protein\/day$/i` | $1 وجبة · $2 سعرة في اليوم · $3 جم بروتين في اليوم | — | `i18n-dictionary-eg.js → patterns[27] · +1` |
| AR-0725 | `/^(\d+) meals · ([\d,]+) kcal\/day · (\d+) g protein\/day\.$/i` | $1 وجبة · $2 سعرة في اليوم · $3 جم بروتين في اليوم. | — | `i18n-dictionary-eg.js → patterns[28] · +1` |
| AR-0726 | `/^(\d+) meals? · ([\d,]+) kcal a day\. Your week is ready\.$/i` | $1 وجبة · $2 سعرة في اليوم. أسبوعك جاهز. | — | `i18n-dictionary-eg.js → patterns[29] · +1` |
| AR-0727 | `/^(\d+) meals? · ([\d,]+) kcal a day\.?$/i` | $1 وجبة · $2 سعرة في اليوم. | — | `i18n-dictionary-eg.js → patterns[30] · +1` |
| AR-0728 | `/^Page (\d+) of (\d+)$/i` | صفحة $1 من $2 | — | `i18n-dictionary-eg.js → patterns[31] · +1` |
| AR-0729 | `/^(\d+) of 4: (.+)$/i` | $1 من 4: $2 | — | `i18n-dictionary-eg.js → patterns[32] · +1` |
| AR-0730 | `/^Testimonial (\d+) of 4: (.+)$/i` | رأي عميل $1 من 4: $2 | — | `i18n-dictionary-eg.js → patterns[33] · +1` |
| AR-0731 | `/^Show testimonial (\d+): (.+)$/i` | شوف رأي العميل $1: $2 | — | `i18n-dictionary-eg.js → patterns[34] · +1` |
| AR-0732 | `/^1 story in (.+)$/i` | قصة واحدة في $1 | — | `i18n-dictionary-eg.js → patterns[35]` |
| AR-0733 | `/^2 stories in (.+)$/i` | قصتان في $1 | — | `i18n-dictionary-eg.js → patterns[36]` |
| AR-0734 | `/^([3-9]\|10) stories in (.+)$/i` | $1 قصص في $2 | — | `i18n-dictionary-eg.js → patterns[37]` |
| AR-0735 | `/^(\d+) stories in (.+)$/i` | $1 قصة في $2 | — | `i18n-dictionary-eg.js → patterns[38]` |
| AR-0736 | `/^1 story matching “(.+)”$/i` | قصة واحدة ماشية مع «$1» | — | `i18n-dictionary-eg.js → patterns[39]` |
| AR-0737 | `/^2 stories matching “(.+)”$/i` | قصتان ماشية مع «$1» | — | `i18n-dictionary-eg.js → patterns[40]` |
| AR-0738 | `/^([3-9]\|10) stories matching “(.+)”$/i` | $1 قصص ماشية مع «$2» | — | `i18n-dictionary-eg.js → patterns[41]` |
| AR-0739 | `/^(\d+) stories matching “(.+)”$/i` | $1 قصة ماشية مع «$2» | — | `i18n-dictionary-eg.js → patterns[42]` |
| AR-0740 | `/^1 story$/i` | قصة واحدة | قصة واحدة | `i18n-dictionary-eg.js → patterns[43]` |
| AR-0741 | `/^2 stories$/i` | قصتان | قصتان | `i18n-dictionary-eg.js → patterns[44]` |
| AR-0742 | `/^([3-9]\|10) stories$/i` | $1 قصص | — | `i18n-dictionary-eg.js → patterns[45]` |
| AR-0743 | `/^(\d+) stories$/i` | $1 قصة | 2 قصة | `i18n-dictionary-eg.js → patterns[46] · +1` |
| AR-0744 | `/^(.+) stories$/i` | قصص $1 | قصص 2 | `i18n-dictionary-eg.js → patterns[47]` |
| AR-0745 | `/^(\d+) (recipe\|recipes)$/i` | $1 وصفة | 1 وصفة | `i18n-dictionary-eg.js → patterns[48]` |
| AR-0746 | `/^(\d+) (meal\|meals)$/i` | $1 وجبة | 21 وجبة | `i18n-dictionary-eg.js → patterns[49]` |
| AR-0747 | `/^(\d+) (dish\|dishes)$/i` | $1 طبق | 1 طبق | `i18n-dictionary-eg.js → patterns[50]` |
| AR-0748 | `/^(\d+) dishes this season$/i` | $1 طبق في الموسم ده | — | `i18n-dictionary-eg.js → patterns[51]` |
| AR-0749 | `/^([\d,]+)\+ meals served$/i` | اتقدم $1+ وجبة | — | `i18n-dictionary-eg.js → patterns[52]` |
| AR-0750 | `/^([\d,]+) meals served$/i` | اتقدم $1 وجبة | اتقدم 5,000 وجبة | `i18n-dictionary-eg.js → patterns[53]` |
| AR-0751 | `/^(\d+) farms · (\d+) Cairo zones$/i` | $1 مزرعة · $2 مناطق في القاهرة | — | `i18n-dictionary-eg.js → patterns[54] · +1` |
| AR-0752 | `/^Open cart, ([\d,]+) items$/i` | افتح السلة، $1 صنف | — | `i18n-dictionary-eg.js → patterns[55]` |
| AR-0753 | `/^([\d,]+) articles? matching “(.+)”$/i` | $1 مقال ماشي مع «$2» | — | `i18n-dictionary-eg.js → patterns[56] · +1` |
| AR-0754 | `/^([\d,]+) items in your basket\.?$/i` | $1 صنف في سلتك. | 2 صنف في سلتك. | `i18n-dictionary-eg.js → patterns[57]` |
| AR-0755 | `/^Your targets are ready — ([\d,]+) kcal a day\.$/i` | أهدافك جاهزة — $1 سعرة في اليوم. | — | `i18n-dictionary-eg.js → patterns[58]` |
| AR-0756 | `/^Showing (\d+) of (\d+) dishes$/i` | باين $1 من $2 طبق | باين 1 من 16 طبق | `i18n-dictionary.js → patterns[0]` |
| AR-0757 | `/^Showing (\d+) of (\d+) dish$/i` | باين $1 من $2 طبق | باين 1 من 16 طبق | `i18n-dictionary.js → patterns[1]` |
| AR-0758 | `/^Showing (\d+) of (\d+) results$/i` | باين $1 من $2 نتيجة | باين 1 من 16 نتيجة | `i18n-dictionary.js → patterns[2]` |
| AR-0759 | `/^Showing (\d+) of (\d+) stories$/i` | باين $1 من $2 قصة | باين 1 من 16 قصة | `i18n-dictionary.js → patterns[3]` |
| AR-0760 | `/^Showing (\d+) of (\d+) recipes$/i` | باين $1 من $2 وصفة | باين 1 من 16 وصفة | `i18n-dictionary.js → patterns[4]` |
| AR-0761 | `/^Showing (\d+) of (\d+) meals$/i` | باين $1 من $2 وجبة | باين 1 من 16 وجبة | `i18n-dictionary.js → patterns[5]` |
| AR-0762 | `/^Showing (\d+) of (\d+)$/i` | باين $1 من $2 | باين 1 من 16 | `i18n-dictionary.js → patterns[6]` |
| AR-0763 | `/^(\d+) of (\d+) meals planned$/i` | متظبط $1 من $2 وجبة | متظبط 1 من 21 وجبة | `i18n-dictionary.js → patterns[7]` |
| AR-0764 | `/^(\d+) of 21 meals planned$/i` | متظبط $1 من 21 وجبة | متظبط 1 من 21 وجبة | `i18n-dictionary.js → patterns[8]` |
| AR-0765 | `/^Week saved · (.+)$/i` | الأسبوع اتحفظ · $1 | — | `i18n-dictionary.js → patterns[14]` |
| AR-0766 | `/^(\d+) dishes this season$/i` | $1 طبق من الموسم ده | — | `i18n-dictionary.js → patterns[22]` |
| AR-0767 | `/^Open cart, ([\d,]+) items$/i` | افتح السلة، $1 أصناف | — | `i18n-dictionary.js → patterns[150]` |
| AR-0768 | `/^([\d,]+) articles matching “(.+)”$/i` | $1 مقالات ماشية مع «$2» | — | `i18n-dictionary.js → patterns[152]` |
| AR-0769 | `/^1 tbsp$/i` | ملعقة كبيرة واحدة | ملعقة كبيرة واحدة | `i18n-dictionary.js → patterns[153]` |
| AR-0770 | `/^([\d,]+) tbsp$/i` | $1 ملعقة كبيرة | 1 ملعقة كبيرة | `i18n-dictionary.js → patterns[154]` |
| AR-0771 | `/^1 tsp$/i` | ملعقة صغيرة واحدة | ملعقة صغيرة واحدة | `i18n-dictionary.js → patterns[155]` |
| AR-0772 | `/^([\d,]+) tsp$/i` | $1 ملعقة صغيرة | 1 ملعقة صغيرة | `i18n-dictionary.js → patterns[156]` |
| AR-0773 | `/^1 clove$/i` | فص واحد | فص واحد | `i18n-dictionary.js → patterns[157]` |
| AR-0774 | `/^([\d,]+) cloves$/i` | $1 فصوص | — | `i18n-dictionary.js → patterns[158]` |
| AR-2093 | `/^1 pinch$/i` | رشة واحدة | رشة واحدة | `i18n-dictionary.js → patterns[159] · +1` |
| AR-2094 | `/^1 litre$/i` | لتر واحد | — | `i18n-dictionary.js → patterns[160] · +1` |
| AR-0775 | `/^([\d,]+) slices$/i` | $1 شرائح | — | `i18n-dictionary.js → patterns[161]` |
| AR-0776 | `/^([\d,]+) sticks$/i` | $1 عيدان | — | `i18n-dictionary.js → patterns[162]` |
| AR-0777 | `/\bMonday\b/i` | الاثنين | الاثنين | `i18n-dictionary.js → patterns[163]` |
| AR-0778 | `/\bTuesday\b/i` | الثلاثاء | الثلاثاء | `i18n-dictionary.js → patterns[164]` |
| AR-0779 | `/\bWednesday\b/i` | الأربعاء | الأربعاء | `i18n-dictionary.js → patterns[165]` |
| AR-0780 | `/\bThursday\b/i` | الخميس | الخميس | `i18n-dictionary.js → patterns[166]` |
| AR-0781 | `/\bFriday\b/i` | الجمعة | الجمعة | `i18n-dictionary.js → patterns[167]` |
| AR-0782 | `/\bSaturday\b/i` | السبت | السبت | `i18n-dictionary.js → patterns[168]` |
| AR-0783 | `/\bSunday\b/i` | الأحد | الأحد | `i18n-dictionary.js → patterns[169]` |
| AR-0784 | `/\bMon\b/i` | الاثنين | الاثنين | `i18n-dictionary.js → patterns[170]` |
| AR-0785 | `/\bTue\b/i` | الثلاثاء | الثلاثاء | `i18n-dictionary.js → patterns[171]` |
| AR-0786 | `/\bWed\b/i` | الأربعاء | الأربعاء | `i18n-dictionary.js → patterns[172]` |
| AR-0787 | `/\bThu\b/i` | الخميس | الخميس | `i18n-dictionary.js → patterns[173]` |
| AR-0788 | `/\bFri\b/i` | الجمعة | الجمعة | `i18n-dictionary.js → patterns[174]` |
| AR-0789 | `/\bSat\b/i` | السبت | السبت | `i18n-dictionary.js → patterns[175]` |
| AR-0790 | `/\bSun\b/i` | الأحد | الأحد | `i18n-dictionary.js → patterns[176]` |
| AR-0791 | `/\bJanuary\b/i` | يناير | يناير | `i18n-dictionary.js → patterns[177]` |
| AR-0792 | `/\bFebruary\b/i` | فبراير | فبراير | `i18n-dictionary.js → patterns[178]` |
| AR-0793 | `/\bMarch\b/i` | مارس | مارس | `i18n-dictionary.js → patterns[179]` |
| AR-0794 | `/\bApril\b/i` | أبريل | أبريل | `i18n-dictionary.js → patterns[180]` |
| AR-0795 | `/\bJune\b/i` | يونيو | يونيو | `i18n-dictionary.js → patterns[181]` |
| AR-0796 | `/\bJuly\b/i` | يوليو | يوليو | `i18n-dictionary.js → patterns[182]` |
| AR-0797 | `/\bAugust\b/i` | أغسطس | أغسطس | `i18n-dictionary.js → patterns[183]` |
| AR-0798 | `/\bSeptember\b/i` | سبتمبر | سبتمبر | `i18n-dictionary.js → patterns[184]` |
| AR-0799 | `/\bOctober\b/i` | أكتوبر | أكتوبر | `i18n-dictionary.js → patterns[185]` |
| AR-0800 | `/\bNovember\b/i` | نوفمبر | نوفمبر | `i18n-dictionary.js → patterns[186]` |
| AR-0801 | `/\bDecember\b/i` | ديسمبر | ديسمبر | `i18n-dictionary.js → patterns[187]` |
| AR-0802 | `/\bJan\b/i` | يناير | يناير | `i18n-dictionary.js → patterns[188]` |
| AR-0803 | `/\bFeb\b/i` | فبراير | فبراير | `i18n-dictionary.js → patterns[189]` |
| AR-0804 | `/\bMar\b/i` | مارس | مارس | `i18n-dictionary.js → patterns[190]` |
| AR-0805 | `/\bApr\b/i` | أبريل | أبريل | `i18n-dictionary.js → patterns[191]` |
| AR-0806 | `/\bJun\b/i` | يونيو | يونيو | `i18n-dictionary.js → patterns[192]` |
| AR-0807 | `/\bJul\b/i` | يوليو | يوليو | `i18n-dictionary.js → patterns[193]` |
| AR-0808 | `/\bAug\b/i` | أغسطس | أغسطس | `i18n-dictionary.js → patterns[194]` |
| AR-0809 | `/\bSept\b/i` | سبتمبر | سبتمبر | `i18n-dictionary.js → patterns[195]` |
| AR-0810 | `/\bSep\b/i` | سبتمبر | سبتمبر | `i18n-dictionary.js → patterns[196]` |
| AR-0811 | `/\bOct\b/i` | أكتوبر | أكتوبر | `i18n-dictionary.js → patterns[197]` |
| AR-0812 | `/\bNov\b/i` | نوفمبر | نوفمبر | `i18n-dictionary.js → patterns[198]` |
| AR-0813 | `/\bDec\b/i` | ديسمبر | ديسمبر | `i18n-dictionary.js → patterns[199]` |
| AR-0814 | `/\bbreakfast\b/i` | الفطور | الفطور | `i18n-dictionary.js → patterns[200]` |
| AR-0815 | `/\blunch\b/i` | الغداء | الغداء | `i18n-dictionary.js → patterns[201]` |
| AR-0816 | `/\bdinner\b/i` | العشاء | العشاء | `i18n-dictionary.js → patterns[202]` |
| AR-0817 | `/\bEnergy\b/i` | الطاقة | الطاقة | `i18n-dictionary.js → patterns[203]` |
| AR-0818 | `/\bProtein\b/i` | البروتين | البروتين | `i18n-dictionary.js → patterns[204]` |
| AR-0819 | `/\bCarbohydrates\b/i` | الكربوهيدرات | الكربوهيدرات | `i18n-dictionary.js → patterns[205]` |
| AR-0820 | `/\bFat\b/i` | الدهون | الدهون | `i18n-dictionary.js → patterns[206]` |
| AR-2184 | `/([\d,]+)% off your first order/g` | خصم $1% على أول طلب | خصم 20% على أول طلب | `i18n-dictionary.js → patterns[207] · +1` |
| AR-0821 | `/([\d,]+)% off weekly orders/g` | خصم $1% على الطلبات الأسبوعية | خصم 10% على الطلبات الأسبوعية | `i18n-dictionary.js → patterns[208]` |
| AR-2186 | `/([\d,]+)% off/g` | خصم $1% | خصم 1% | `i18n-dictionary.js → patterns[209] · +1` |
| AR-2077 | `/^EGP ([\d,]+(?:\.\d+)?) each · ([\d,]+) kcal$/i` | $1 ج.م للقطعة · $2 سعرة | — | `i18n-dictionary.js → patterns[213] · +1` |
| AR-2078 | `/^([\d,]+) kcal · ([\d,]+) g protein$/i` | $1 سعرة · $2 جم بروتين | — | `i18n-dictionary.js → patterns[214] · +1` |
| AR-2054 | `/^([\d,]+) g over target$/i` | $1 جم فوق الهدف | — | `i18n-dictionary.js → patterns[215] · +1` |
| AR-0822 | `/^([\d,]+) items in your basket\.?$/i` | $1 أصناف في سلتك. | 2 أصناف في سلتك. | `i18n-dictionary.js → patterns[216]` |
| AR-0823 | `/^Change (breakfast\|lunch\|dinner) for (\w+): (.+)$/i` | غيّر $1 لـ $2: $3 | — | `i18n-dictionary.js → patterns[217]` |
| AR-0824 | `/^Remove (.+) from (\w+) (breakfast\|lunch\|dinner)$/i` | شيل $1 من $2 $3 | — | `i18n-dictionary.js → patterns[218]` |
| AR-2172 | `/([\d,]+) minutes?\b/g` | $1 دقيقة | most are on the table in 30 دقيقة or less, with the nutrition shown before you start | `i18n-dictionary.js → patterns[219] · +1` |
| AR-0825 | `/([\d,]+) min\b/g` | $1 دقيقة | 1 دقيقة | `i18n-dictionary.js → patterns[220]` |
| AR-2174 | `/([\d,]+) mg\b/g` | $1 مجم | — | `i18n-dictionary.js → patterns[221] · +1` |
| AR-2175 | `/([\d,]+) g\b/g` | $1 جم | 1 جم | `i18n-dictionary.js → patterns[222] · +1` |
| AR-0826 | `/\bmains\b/i` | الأطباق الرئيسية | الأطباق الرئيسية | `i18n-dictionary.js → patterns[223]` |
| AR-0827 | `/\bbowls\b/i` | أطباق | أطباق | `i18n-dictionary.js → patterns[224]` |
| AR-0828 | `/\bsalads\b/i` | سلطات | سلطات | `i18n-dictionary.js → patterns[225]` |
| AR-0829 | `/\bsoups\b/i` | شوربات | شوربات | `i18n-dictionary.js → patterns[226]` |
| AR-0830 | `/\bdrinks\b/i` | مشروبات | مشروبات | `i18n-dictionary.js → patterns[227]` |
| AR-0831 | `/\bwraps\b/i` | لفائف | لفائف | `i18n-dictionary.js → patterns[228]` |
| AR-0832 | `/\bsnacks\b/i` | وجبات خفيفة | وجبات خفيفة | `i18n-dictionary.js → patterns[229]` |
| AR-0833 | `/\bdesserts\b/i` | حلويات | حلويات | `i18n-dictionary.js → patterns[230]` |
| AR-0834 | `/\bNutrition\b/gi` | التغذية | التغذية | `i18n-dictionary.js → patterns[231]` |
| AR-0835 | `/\bHabits\b/gi` | العادات | العادات | `i18n-dictionary.js → patterns[232]` |
| AR-0836 | `/\bSustainability\b/gi` | الاستدامة | الاستدامة | `i18n-dictionary.js → patterns[233]` |
| AR-0837 | `/\bKitchen\b/gi` | المطبخ | المطبخ | `i18n-dictionary.js → patterns[234]` |
| AR-0838 | `/\bmatching\b/gi` | ماشية مع | — | `i18n-dictionary.js → patterns[235]` |

## 15. أرقام ووحدات وفلوس ووقت — Numbers, units, money and time

### أنماط الترجمة

| ID | النمط الإنجليزي | البديل العربي | مثال | المصدر |
| --- | --- | --- | --- | --- |
| AR-2041 | `/^([\d,]+) kcal a day$/i` | $1 سعرة في اليوم | — | `i18n-dictionary-eg.js → patterns[59] · +1` |
| AR-2042 | `/^([\d,]+) kcal a day\.$/i` | $1 سعرة في اليوم. | — | `i18n-dictionary-eg.js → patterns[60] · +1` |
| AR-2043 | `/^([\d,]+) kcal\/day$/i` | $1 سعرة في اليوم | — | `i18n-dictionary-eg.js → patterns[61] · +1` |
| AR-2044 | `/^([\d,]+) kcal per day$/i` | $1 سعرة في اليوم | — | `i18n-dictionary-eg.js → patterns[62] · +1` |
| AR-2045 | `/^([\d,]+) kcal$/i` | $1 سعرة | 480 سعرة | `i18n-dictionary-eg.js → patterns[63] · +1` |
| AR-2046 | `/^([\d,]+) kcal · ([\d,]+)%$/i` | $1 سعرة · $2% | — | `i18n-dictionary-eg.js → patterns[64] · +1` |
| AR-2047 | `/^([\d,]+) \/ ([\d,]+) kcal · ([\d,]+)%$/i` | $1 / $2 سعرة · $3% | — | `i18n-dictionary-eg.js → patterns[65] · +1` |
| AR-2048 | `/^([\d,]+) g · ([\d,]+)%$/i` | $1 جم · $2% | — | `i18n-dictionary-eg.js → patterns[66] · +1` |
| AR-2049 | `/^([\d,]+) g protein$/i` | $1 جم بروتين | 38 جم بروتين | `i18n-dictionary-eg.js → patterns[67] · +1` |
| AR-2050 | `/^([\d,]+) g protein\/day$/i` | $1 جم بروتين في اليوم | 150 جم بروتين في اليوم | `i18n-dictionary-eg.js → patterns[68] · +1` |
| AR-2051 | `/^([\d,]+) g of protein each day$/i` | $1 جم بروتين كل يوم | — | `i18n-dictionary-eg.js → patterns[69] · +1` |
| AR-2052 | `/^([\d,]+) g$/i` | $1 جم | 1 جم | `i18n-dictionary-eg.js → patterns[70] · +1` |
| AR-2053 | `/^([\d,]+) g to go$/i` | فاضل $1 جم | — | `i18n-dictionary-eg.js → patterns[71]` |
| AR-2055 | `/^([\d,]+) kcal to go$/i` | فاضل $1 سعرة | — | `i18n-dictionary-eg.js → patterns[73]` |
| AR-2056 | `/^([\d,]+) ml$/i` | $1 مل | 35 مل | `i18n-dictionary-eg.js → patterns[74] · +1` |
| AR-2057 | `/^1 min read$/i` | قراية دقيقة واحدة | قراية دقيقة واحدة | `i18n-dictionary-eg.js → patterns[75] · +1` |
| AR-2058 | `/^([\d,]+) min read$/i` | قراية $1 دقايق | قراية 1 دقايق | `i18n-dictionary-eg.js → patterns[76] · +1` |
| AR-2059 | `/^1 min$/i` | دقيقة واحدة | دقيقة واحدة | `i18n-dictionary-eg.js → patterns[77]` |
| AR-2060 | `/^([\d,]+) min$/i` | $1 دقايق | 1 دقايق | `i18n-dictionary-eg.js → patterns[78]` |
| AR-2061 | `/^Up to ([\d,]+) min$/i` | لحد $1 دقايق | لحد 15 دقايق | `i18n-dictionary-eg.js → patterns[79]` |
| AR-2062 | `/^in (\d+) min$/i` | في $1 دقايق | — | `i18n-dictionary-eg.js → patterns[80]` |
| AR-2063 | `/^Ready in about ([\d,]+) minutes\.?$/i` | جاهز في حوالي $1 دقيقة | — | `i18n-dictionary-eg.js → patterns[81] · +1` |
| AR-2064 | `/^1 serving$/i` | بيكفي فرد | بيكفي فرد | `i18n-dictionary-eg.js → patterns[82]` |
| AR-2065 | `/^([\d,]+) servings$/i` | بيكفي $1 فرد | بيكفي 2 فرد | `i18n-dictionary-eg.js → patterns[83]` |
| AR-2066 | `/^([\d,]+) serving$/i` | بيكفي $1 فرد | بيكفي 1 فرد | `i18n-dictionary-eg.js → patterns[84]` |
| AR-2067 | `/^1 item$/i` | صنف واحد | صنف واحد | `i18n-dictionary-eg.js → patterns[85] · +1` |
| AR-2068 | `/^([\d,]+) items$/i` | $1 صنف | 0 صنف | `i18n-dictionary-eg.js → patterns[86]` |
| AR-2069 | `/^([\d,]+) item$/i` | $1 صنف | 1 صنف | `i18n-dictionary-eg.js → patterns[87]` |
| AR-2070 | `/^([\d,]+) characters?$/i` | $1 حرف | 1 حرف | `i18n-dictionary-eg.js → patterns[88] · +1` |
| AR-2071 | `/^([\d,]+)% of (?:the \|your )?target$/i` | $1% من الهدف | — | `i18n-dictionary-eg.js → patterns[89] · +1` |
| AR-2072 | `/^([\d,]+)% of target$/i` | $1% من الهدف | — | `i18n-dictionary-eg.js → patterns[90]` |
| AR-2073 | `/^([\d,]+)% of your ([\d,]+) kcal target$/i` | $1% من هدفك البالغ $2 سعرة | — | `i18n-dictionary-eg.js → patterns[91] · +1` |
| AR-2074 | `/^([\d,]+) kcal per day, (\d+) percent of your ([\d,]+) kcal target$/i` | $1 سعرة في اليوم، $2% من هدفك البالغ $3 سعرة | 1,527 سعرة في اليوم، 76% من هدفك البالغ 2,000 سعرة | `i18n-dictionary-eg.js → patterns[92]` |
| AR-2075 | `/^EGP ([\d,]+(?:\.\d+)?)$/i` | $1 ج.م | 35 ج.م | `i18n-dictionary-eg.js → patterns[93] · +1` |
| AR-2076 | `/^EGP ([\d,]+(?:\.\d+)?) each$/i` | $1 ج.م للقطعة | 35 ج.م للقطعة | `i18n-dictionary-eg.js → patterns[94] · +1` |
| AR-2079 | `/^· ([\d,]+) kcal$/i` | · $1 سعرة | — | `i18n-dictionary-eg.js → patterns[97] · +1` |
| AR-2080 | `/^· ([\d,]+) g protein$/i` | · $1 جم بروتين | — | `i18n-dictionary-eg.js → patterns[98] · +1` |
| AR-2081 | `/^([\d,]+) g for every ([\d,]+) kcal in your target\.$/i` | $1 جم على كل $2 سعرة في هدفك. | 14 جم على كل 1,000 سعرة في هدفك. | `i18n-dictionary-eg.js → patterns[99]` |
| AR-2082 | `/^([\d,]+) g for every ([\d,]+) kcal in your$/i` | $1 جم على كل $2 سعرة في | — | `i18n-dictionary-eg.js → patterns[100]` |
| AR-2083 | `/^Between ([\d,]+) and ([\d,]+) kcal a day\.$/i` | بين $1 و$2 سعرة في اليوم. | بين 1,200 و3,600 سعرة في اليوم. | `i18n-dictionary-eg.js → patterns[101] · +1` |
| AR-2084 | `/^Between ([\d,]+) and ([\d,]+)\. .+$/i` | بين $1 و$2. أهداف البروتين والكارب والدهون بتتعدل على تقسيمة 30 / 40 / 30. | بين 1,200 و3,600. أهداف البروتين والكارب والدهون بتتعدل على تقسيمة 30 / 40 / 30. | `i18n-dictionary-eg.js → patterns[102]` |
| AR-2085 | `/^Averaging ([\d,]+) kcal a day against a ([\d,]+) kcal target, with about (\d+) g of protein each day\. The full planner shows every slot and total\.$/i` | متوسطك $1 سعرة في اليوم مقابل هدف $2 سعرة، وحوالي $3 جم بروتين كل يوم. الخطة الكاملة بتبيّن كل خانة ومجموع. | — | `i18n-dictionary-eg.js → patterns[103]` |
| AR-2086 | `/^Rated ([\d.]+) out of 5$/i` | التقييم $1 من 5 | التقييم 5 من 5 | `i18n-dictionary-eg.js → patterns[104]` |
| AR-2087 | `/^1 tbsp$/i` | معلقة كبيرة واحدة | معلقة كبيرة واحدة | `i18n-dictionary-eg.js → patterns[105]` |
| AR-2088 | `/^([\d,]+) tbsp$/i` | $1 معلقة كبيرة | 1 معلقة كبيرة | `i18n-dictionary-eg.js → patterns[106]` |
| AR-2089 | `/^1 tsp$/i` | معلقة صغيرة واحدة | معلقة صغيرة واحدة | `i18n-dictionary-eg.js → patterns[107]` |
| AR-2090 | `/^([\d,]+) tsp$/i` | $1 معلقة صغيرة | 1 معلقة صغيرة | `i18n-dictionary-eg.js → patterns[108]` |
| AR-2091 | `/^1 clove$/i` | فص توم واحد | فص توم واحد | `i18n-dictionary-eg.js → patterns[109]` |
| AR-2092 | `/^([\d,]+) cloves$/i` | $1 فص توم | — | `i18n-dictionary-eg.js → patterns[110]` |
| AR-2095 | `/^([\d,]+) slices$/i` | $1 شرايح | — | `i18n-dictionary-eg.js → patterns[113]` |
| AR-2096 | `/^([\d,]+) sticks$/i` | $1 عود | — | `i18n-dictionary-eg.js → patterns[114]` |
| AR-2187 | `/^([\d,]+) g to go$/i` | تبقّى $1 جم | — | `i18n-dictionary.js → patterns[34]` |
| AR-2188 | `/^([\d,]+) min$/i` | $1 دقيقة | 1 دقيقة | `i18n-dictionary.js → patterns[38]` |
| AR-2189 | `/^Up to ([\d,]+) min$/i` | لحد $1 دقيقة | لحد 15 دقيقة | `i18n-dictionary.js → patterns[39]` |
| AR-2190 | `/^in (\d+) min$/i` | في $1 دقيقة | — | `i18n-dictionary.js → patterns[40]` |
| AR-2191 | `/^1 serving$/i` | حصة واحدة | حصة واحدة | `i18n-dictionary.js → patterns[42]` |
| AR-2192 | `/^([\d,]+) servings$/i` | $1 حصص | 2 حصص | `i18n-dictionary.js → patterns[43]` |
| AR-2193 | `/^([\d,]+) serving$/i` | $1 حصص | 1 حصص | `i18n-dictionary.js → patterns[44]` |
| AR-2194 | `/^([\d,]+) items$/i` | $1 أصناف | 0 أصناف | `i18n-dictionary.js → patterns[46]` |
| AR-2195 | `/^([\d,]+) item$/i` | $1 أصناف | 1 أصناف | `i18n-dictionary.js → patterns[47]` |
| AR-2196 | `/^([\d,]+)\+ meals served$/i` | اتقدّم $1+ وجبة | — | `i18n-dictionary.js → patterns[49]` |
| AR-2197 | `/^([\d,]+) meals served$/i` | اتقدّم $1 وجبة | اتقدّم 5,000 وجبة | `i18n-dictionary.js → patterns[50]` |
| AR-2198 | `/^([\d,]+) kcal per day, ([\d,]+) percent of your ([\d,]+) kcal target$/i` | $1 سعرة في اليوم، $2% من هدفك البالغ $3 سعرة | 1,527 سعرة في اليوم، 76% من هدفك البالغ 2,000 سعرة | `i18n-dictionary.js → patterns[53]` |
| AR-2199 | `/^([\d,]+) g for every ([\d,]+) kcal in your target\.$/i` | $1 جم لكل $2 سعرة في هدفك. | 14 جم لكل 1,000 سعرة في هدفك. | `i18n-dictionary.js → patterns[58]` |
| AR-2200 | `/^([\d,]+) g for every ([\d,]+) kcal in your$/i` | $1 جم لكل $2 سعرة في | — | `i18n-dictionary.js → patterns[59]` |
| AR-2201 | `/^Between ([\d,]+) and ([\d,]+)\. .+$/i` | بين $1 و$2. أهداف البروتين والكربوهيدرات والدهون بتتظبط على تقسيمة 30 / 40 / 30. | بين 1,200 و3,600. أهداف البروتين والكربوهيدرات والدهون بتتظبط على تقسيمة 30 / 40 / 30. | `i18n-dictionary.js → patterns[61]` |
| AR-2202 | `/^Averaging ([\d,]+) kcal a day against a ([\d,]+) kcal target, with about (\d+) g of protein each day\. The full planner shows every slot and total\.$/i` | بمتوسط $1 سعرة في اليوم مقابل هدف $2 سعرة، وحوالي $3 جم بروتين كل يوم. خطة الأكل كلها بتوضحلك كل خانة وكل مجموع. | — | `i18n-dictionary.js → patterns[62]` |
| AR-2203 | `/^Rated ([\d.]+) out of 5$/i` | تقييم $1 من 5 | تقييم 5 من 5 | `i18n-dictionary.js → patterns[63]` |
| AR-2248 | `/([\d,]+) kcal/g` | $1 سعرة | 480 سعرة | `i18n-dictionary.js → patterns[210]` |
| AR-2249 | `/([\d,]+) g protein/g` | $1 جم بروتين | 38 جم بروتين | `i18n-dictionary.js → patterns[211]` |
| AR-2176 | `/EGP\s?([\d,]+(?:\.\d+)?)/g` | $1 ج.م | 35 ج.م | `i18n-dictionary.js → patterns[212] · +1` |

## 16. تواريخ وتحيات — Dates and greetings

### أنماط الترجمة

| ID | النمط الإنجليزي | البديل العربي | مثال | المصدر |
| --- | --- | --- | --- | --- |
| AR-2097 | `/^Today · (\w{3}) (\d{1,2}) (\w{3,9})$/i` | النهارده · $1 $2 $3 | النهارده · Sat 5 Dec | `i18n-dictionary-eg.js → patterns[115]` |
| AR-2098 | `/^Tomorrow · (\w{3}) (\d{1,2}) (\w{3,9})$/i` | بكرة · $1 $2 $3 | بكرة · Sun 6 Dec | `i18n-dictionary-eg.js → patterns[116]` |
| AR-2099 | `/^Today, ([\d:]+[–-][\d:]+)$/i` | النهارده، $1 | النهارده، 12:00–15:00 | `i18n-dictionary-eg.js → patterns[117]` |
| AR-2100 | `/^Delivering today, ([\d:]+[–-][\d:]+)$/i` | بنوصّل النهارده، $1 | بنوصّل النهارده، 12:00–15:00 | `i18n-dictionary-eg.js → patterns[118]` |
| AR-2101 | `/^Member since (.+)$/i` | عضو عندنا من $1 | — | `i18n-dictionary-eg.js → patterns[120]` |
| AR-2102 | `/^· Member since (.+)$/i` | · عضو عندنا من $1 | — | `i18n-dictionary-eg.js → patterns[121]` |
| AR-2103 | `/^(\w+) calories: ([\d,]+) of ([\d,]+) kilocalories \(([\d,]+)% of daily target\)$/i` | سعرات $1: $2 من $3 سعرة ($4% من الهدف اليومي) | سعرات Friday: 0 من 2,000 سعرة (0% من الهدف اليومي) | `i18n-dictionary-eg.js → patterns[122]` |
| AR-2104 | `/^BMI scale from (\d+(?:\.\d+)?) to (\d+(?:\.\d+)?)\.?$/i` | مقياس مؤشر كتلة الجسم من $1 لـ $2 | مقياس مؤشر كتلة الجسم من 14 لـ 40 | `i18n-dictionary-eg.js → patterns[123]` |
| AR-2105 | `/^Energy: (\d+) percent of the daily target$/i` | الطاقة: $1% من الهدف اليومي | الطاقة: 0% من الهدف اليومي | `i18n-dictionary-eg.js → patterns[124]` |
| AR-2106 | `/^Protein: (\d+) percent of the daily target$/i` | البروتين: $1% من الهدف اليومي | البروتين: 0% من الهدف اليومي | `i18n-dictionary-eg.js → patterns[125]` |
| AR-2107 | `/^Carbohydrates: (\d+) percent of the daily target$/i` | الكارب: $1% من الهدف اليومي | الكارب: 0% من الهدف اليومي | `i18n-dictionary-eg.js → patterns[126]` |
| AR-2108 | `/^Carbs: (\d+) percent of the daily target$/i` | الكارب: $1% من الهدف اليومي | — | `i18n-dictionary-eg.js → patterns[127]` |
| AR-2109 | `/^Fat: (\d+) percent of the daily target$/i` | الدهون: $1% من الهدف اليومي | الدهون: 0% من الهدف اليومي | `i18n-dictionary-eg.js → patterns[128]` |
| AR-2110 | `/^(\w+): ([\d,]+) percent of the daily target$/i` | $1: $2% من الهدف اليومي | Fat: 0% من الهدف اليومي | `i18n-dictionary-eg.js → patterns[129] · +1` |
| AR-2111 | `/^Energy: ([\d,]+) of ([\d,]+) kcal$/i` | الطاقة: $1 من $2 سعرة | — | `i18n-dictionary-eg.js → patterns[130]` |
| AR-2112 | `/^Protein: ([\d,]+) of ([\d,]+) g$/i` | البروتين: $1 من $2 جم | — | `i18n-dictionary-eg.js → patterns[131]` |
| AR-2113 | `/^Carbohydrates: ([\d,]+) of ([\d,]+) g$/i` | الكارب: $1 من $2 جم | — | `i18n-dictionary-eg.js → patterns[132]` |
| AR-2114 | `/^Carbs: ([\d,]+) of ([\d,]+) g$/i` | الكارب: $1 من $2 جم | — | `i18n-dictionary-eg.js → patterns[133]` |
| AR-2115 | `/^Fat: ([\d,]+) of ([\d,]+) g$/i` | الدهون: $1 من $2 جم | — | `i18n-dictionary-eg.js → patterns[134]` |
| AR-2116 | `/^([A-Za-z]+): ([\d,]+) of ([\d,]+) (kcal\|g)$/i` | $1: $2 من $3 $4 | — | `i18n-dictionary-eg.js → patterns[135] · +1` |
| AR-2117 | `/^Good morning, (.+)\.$/i` | صباح الفل، $1. | — | `i18n-dictionary-eg.js → patterns[136]` |
| AR-2118 | `/^Good morning\.$/i` | صباح الفل. | — | `i18n-dictionary-eg.js → patterns[137]` |
| AR-2119 | `/^Good afternoon, (.+)\.$/i` | نهارك فل، $1. | — | `i18n-dictionary-eg.js → patterns[138]` |
| AR-2120 | `/^Good afternoon\.$/i` | نهارك فل. | — | `i18n-dictionary-eg.js → patterns[139]` |
| AR-2121 | `/^Good evening, (.+)\.$/i` | مساءك فل، $1. | — | `i18n-dictionary-eg.js → patterns[140]` |
| AR-2122 | `/^Good evening\.$/i` | مساءك فل. | — | `i18n-dictionary-eg.js → patterns[141]` |
| AR-2123 | `/^Welcome back, (.+)\.$/i` | أهلًا بعودتك، $1. | — | `i18n-dictionary-eg.js → patterns[142]` |
| AR-2124 | `/^Account created — welcome, (.+)$/i` | عملنا حسابك — أهلًا بيك، $1 | — | `i18n-dictionary-eg.js → patterns[143]` |
| AR-2125 | `/^Signed in as (.+) — we have filled in your contact details\. Guest checkout is also welcome\.$/i` | إنت داخل باسم $1 — ملينا بياناتك. وتقدر تدفع كضيف برضه. | — | `i18n-dictionary-eg.js → patterns[144]` |
| AR-2126 | `/^Signed in as (.+)$/i` | داخل باسم $1 | — | `i18n-dictionary-eg.js → patterns[145] · +1` |
| AR-2127 | `/^You’re signed in as (.+)$/i` | إنت داخل باسم $1 | — | `i18n-dictionary-eg.js → patterns[146]` |
| AR-2128 | `/^You're signed in as (.+)$/i` | إنت داخل باسم $1 | — | `i18n-dictionary-eg.js → patterns[147]` |
| AR-2129 | `/^Account for (.+)$/i` | حساب $1 | — | `i18n-dictionary-eg.js → patterns[148]` |
| AR-2204 | `/^Today · (\w{3}) (\d{1,2}) (\w{3,9})$/i` | اليوم · $1 $2 $3 | اليوم · Sat 5 Dec | `i18n-dictionary.js → patterns[64]` |
| AR-2205 | `/^Tomorrow · (\w{3}) (\d{1,2}) (\w{3,9})$/i` | غداً · $1 $2 $3 | غداً · Sun 6 Dec | `i18n-dictionary.js → patterns[65]` |
| AR-2206 | `/^Today, ([\d:]+[–-][\d:]+)$/i` | اليوم، $1 | اليوم، 12:00–15:00 | `i18n-dictionary.js → patterns[66]` |
| AR-2207 | `/^Delivering today, ([\d:]+[–-][\d:]+)$/i` | التوصيل اليوم، $1 | التوصيل اليوم، 12:00–15:00 | `i18n-dictionary.js → patterns[67]` |
| AR-2208 | `/^(\d{1,2}) Jan (\d{4})$/i` | $1 يناير $2 | — | `i18n-dictionary.js → patterns[68]` |
| AR-2209 | `/^(\d{1,2}) Feb (\d{4})$/i` | $1 فبراير $2 | — | `i18n-dictionary.js → patterns[69]` |
| AR-2210 | `/^(\d{1,2}) Mar (\d{4})$/i` | $1 مارس $2 | — | `i18n-dictionary.js → patterns[70]` |
| AR-2211 | `/^(\d{1,2}) Apr (\d{4})$/i` | $1 أبريل $2 | — | `i18n-dictionary.js → patterns[71]` |
| AR-2212 | `/^(\d{1,2}) May (\d{4})$/i` | $1 مايو $2 | — | `i18n-dictionary.js → patterns[72]` |
| AR-2213 | `/^(\d{1,2}) Jun (\d{4})$/i` | $1 يونيو $2 | — | `i18n-dictionary.js → patterns[73]` |
| AR-2214 | `/^(\d{1,2}) Jul (\d{4})$/i` | $1 يوليو $2 | — | `i18n-dictionary.js → patterns[74]` |
| AR-2215 | `/^(\d{1,2}) Aug (\d{4})$/i` | $1 أغسطس $2 | — | `i18n-dictionary.js → patterns[75]` |
| AR-2216 | `/^(\d{1,2}) Sep (\d{4})$/i` | $1 سبتمبر $2 | — | `i18n-dictionary.js → patterns[76]` |
| AR-2217 | `/^(\d{1,2}) Sept (\d{4})$/i` | $1 سبتمبر $2 | — | `i18n-dictionary.js → patterns[77]` |
| AR-2218 | `/^(\d{1,2}) Oct (\d{4})$/i` | $1 أكتوبر $2 | — | `i18n-dictionary.js → patterns[78]` |
| AR-2219 | `/^(\d{1,2}) Nov (\d{4})$/i` | $1 نوفمبر $2 | — | `i18n-dictionary.js → patterns[79]` |
| AR-2220 | `/^(\d{1,2}) Dec (\d{4})$/i` | $1 ديسمبر $2 | — | `i18n-dictionary.js → patterns[80]` |
| AR-2221 | `/^Member since (.+)$/i` | عضو منذ $1 | — | `i18n-dictionary.js → patterns[82]` |
| AR-2222 | `/^· Member since (.+)$/i` | · عضو منذ $1 | — | `i18n-dictionary.js → patterns[83]` |
| AR-2223 | `/^(\w+) calories: ([\d,]+) of ([\d,]+) kilocalories \(([\d,]+)% of daily target\)$/i` | سعرات $1: $2 من $3 سعرة ($4% من هدف اليوم) | سعرات Friday: 0 من 2,000 سعرة (0% من هدف اليوم) | `i18n-dictionary.js → patterns[84]` |
| AR-2224 | `/^BMI scale from (\d+(?:\.\d+)?) to (\d+(?:\.\d+)?)\.?$/i` | مقياس مؤشر كتلة الجسم من $1 إلى $2 | مقياس مؤشر كتلة الجسم من 14 إلى 40 | `i18n-dictionary.js → patterns[85]` |
| AR-2225 | `/^Good morning, (.+)\.$/i` | صباح الخير، $1. | — | `i18n-dictionary.js → patterns[87]` |
| AR-2226 | `/^Good morning\.$/i` | صباح الخير. | — | `i18n-dictionary.js → patterns[88]` |
| AR-2227 | `/^Good afternoon, (.+)\.$/i` | نهارك سعيد، $1. | — | `i18n-dictionary.js → patterns[89]` |
| AR-2228 | `/^Good afternoon\.$/i` | نهارك سعيد. | — | `i18n-dictionary.js → patterns[90]` |
| AR-2229 | `/^Good evening, (.+)\.$/i` | مساء الخير، $1. | — | `i18n-dictionary.js → patterns[91]` |
| AR-2230 | `/^Good evening\.$/i` | مساء الخير. | — | `i18n-dictionary.js → patterns[92]` |
| AR-2231 | `/^Welcome back, (.+)\.$/i` | نورت تاني، $1. | — | `i18n-dictionary.js → patterns[93]` |
| AR-2232 | `/^Account created — welcome, (.+)$/i` | عملنا حسابك — أهلاً، $1 | — | `i18n-dictionary.js → patterns[94]` |
| AR-2233 | `/^You’re signed in as (.+)$/i` | انت داخل باسم $1 | — | `i18n-dictionary.js → patterns[96]` |
| AR-2234 | `/^You're signed in as (.+)$/i` | انت داخل باسم $1 | — | `i18n-dictionary.js → patterns[97]` |

## 17. أفعال الوجبات والوصفات والسلة والمخطط — Meal, recipe, basket and planner actions

### أنماط الترجمة

| ID | النمط الإنجليزي | البديل العربي | مثال | المصدر |
| --- | --- | --- | --- | --- |
| AR-2130 | `/^Add (.+) to basket$/i` | زوّد $1 في السلة | — | `i18n-dictionary-eg.js → patterns[149]` |
| AR-2131 | `/^Save (.+) to favourites$/i` | احفظ $1 في المفضلة | — | `i18n-dictionary-eg.js → patterns[150]` |
| AR-2132 | `/^Save (.+) to favorites$/i` | احفظ $1 في المفضلة | — | `i18n-dictionary-eg.js → patterns[151]` |
| AR-2133 | `/^View details for (.+)$/i` | شوف تفاصيل $1 | — | `i18n-dictionary-eg.js → patterns[152] · +1` |
| AR-2134 | `/^View recipe for (.+)$/i` | شوف وصفة $1 | — | `i18n-dictionary-eg.js → patterns[153] · +1` |
| AR-2135 | `/^Read featured story: (.+)$/i` | اقرا القصة المميزة: $1 | — | `i18n-dictionary-eg.js → patterns[154]` |
| AR-2136 | `/^Remove (.+) from basket$/i` | شيل $1 من السلة | — | `i18n-dictionary-eg.js → patterns[155] · +1` |
| AR-2137 | `/^Remove (.+) from favourites$/i` | شيل $1 من المفضلة | — | `i18n-dictionary-eg.js → patterns[156] · +1` |
| AR-2138 | `/^Decrease quantity of (.+)$/i` | قلّل كمية $1 | — | `i18n-dictionary-eg.js → patterns[157] · +1` |
| AR-2139 | `/^Increase quantity of (.+)$/i` | زوّد كمية $1 | — | `i18n-dictionary-eg.js → patterns[158] · +1` |
| AR-2140 | `/^Quantity for (.+)$/i` | الكمية بتاعة $1 | — | `i18n-dictionary-eg.js → patterns[159]` |
| AR-2141 | `/^Print recipe for (.+)$/i` | اطبع وصفة $1 | — | `i18n-dictionary-eg.js → patterns[160] · +1` |
| AR-2142 | `/^Save recipe for (.+)$/i` | احفظ وصفة $1 | — | `i18n-dictionary-eg.js → patterns[161]` |
| AR-2143 | `/^Portrait of (.+)$/i` | صورة $1 | صورة Omar Adel | `i18n-dictionary-eg.js → patterns[162] · +1` |
| AR-2144 | `/^(.+) added to your basket\.?$/i` | زوّدنا $1 في سلتك. | — | `i18n-dictionary-eg.js → patterns[163]` |
| AR-2145 | `/^(.+) added to your planner\.?$/i` | زوّدنا $1 في خطتك. | — | `i18n-dictionary-eg.js → patterns[164]` |
| AR-2146 | `/^(.+) removed from your basket\.?$/i` | شيلنا $1 من سلتك. | — | `i18n-dictionary-eg.js → patterns[165]` |
| AR-2147 | `/^(.+) removed from your favourites\.?$/i` | شيلنا $1 من مفضلتك. | — | `i18n-dictionary-eg.js → patterns[166]` |
| AR-2148 | `/^(.+) saved to your favourites\.?$/i` | حفظنا $1 في مفضلتك. | — | `i18n-dictionary-eg.js → patterns[167]` |
| AR-2149 | `/^Meal removed from (.+)$/i` | شيلنا الوجبة من $1 | — | `i18n-dictionary-eg.js → patterns[168]` |
| AR-2150 | `/^(.+) applied\.$/i` | فعّلنا $1. | — | `i18n-dictionary-eg.js → patterns[169]` |
| AR-2151 | `/^(.+) applied — (.+)\.$/i` | فعّلنا $1 — $2. | — | `i18n-dictionary-eg.js → patterns[170]` |
| AR-2152 | `/^(.+) is paused: (.+)$/i` | $1 واقف دلوقتي: $2 | — | `i18n-dictionary-eg.js → patterns[171] · +1` |
| AR-2153 | `/^(.+) needs a subtotal of EGP ([\d,]+) or more\.$/i` | $1 محتاج مجموع $2 ج.م أو أكتر. | — | `i18n-dictionary-eg.js → patterns[172]` |
| AR-2154 | `/^Add breakfast for (.+)$/i` | زوّد الفطار ليوم $1 | — | `i18n-dictionary-eg.js → patterns[173]` |
| AR-2155 | `/^Add lunch for (.+)$/i` | زوّد الغدا ليوم $1 | — | `i18n-dictionary-eg.js → patterns[174]` |
| AR-2156 | `/^Add dinner for (.+)$/i` | زوّد العشا ليوم $1 | — | `i18n-dictionary-eg.js → patterns[175]` |
| AR-2157 | `/^Remove (.+) for (.+)$/i` | شيل $1 من $2 | — | `i18n-dictionary-eg.js → patterns[176]` |
| AR-2158 | `/^Choose breakfast$/i` | اختار الفطار | — | `i18n-dictionary-eg.js → patterns[177]` |
| AR-2159 | `/^Choose lunch$/i` | اختار الغدا | — | `i18n-dictionary-eg.js → patterns[178]` |
| AR-2160 | `/^Choose dinner$/i` | اختار العشا | — | `i18n-dictionary-eg.js → patterns[179]` |
| AR-2161 | `/^Change breakfast for (\w+): (.+)$/i` | بدّل الفطار ليوم $2: $3 | — | `i18n-dictionary-eg.js → patterns[180]` |
| AR-2162 | `/^Change lunch for (\w+): (.+)$/i` | بدّل الغدا ليوم $2: $3 | — | `i18n-dictionary-eg.js → patterns[181]` |
| AR-2163 | `/^Change dinner for (\w+): (.+)$/i` | بدّل العشا ليوم $2: $3 | — | `i18n-dictionary-eg.js → patterns[182]` |
| AR-2164 | `/^Remove (.+) from (\w+) breakfast$/i` | شيل $1 من فطار $2 | — | `i18n-dictionary-eg.js → patterns[183]` |
| AR-2165 | `/^Remove (.+) from (\w+) lunch$/i` | شيل $1 من غدا $2 | — | `i18n-dictionary-eg.js → patterns[184]` |
| AR-2166 | `/^Remove (.+) from (\w+) dinner$/i` | شيل $1 من عشا $2 | — | `i18n-dictionary-eg.js → patterns[185]` |
| AR-2235 | `/^Add (.+) to basket$/i` | زوّد $1 للسلة | — | `i18n-dictionary.js → patterns[98]` |
| AR-2236 | `/^Save (.+) to favourites$/i` | حفظ $1 في المفضلة | — | `i18n-dictionary.js → patterns[99]` |
| AR-2237 | `/^Save (.+) to favorites$/i` | حفظ $1 في المفضلة | — | `i18n-dictionary.js → patterns[100]` |
| AR-2238 | `/^Read featured story: (.+)$/i` | قراءة القصة المميزة: $1 | — | `i18n-dictionary.js → patterns[103]` |
| AR-2239 | `/^Quantity for (.+)$/i` | كمية $1 | — | `i18n-dictionary.js → patterns[108]` |
| AR-2240 | `/^(.+) added to your basket\.?$/i` | $1 اتضاف للسلة بتاعتك. | — | `i18n-dictionary.js → patterns[111]` |
| AR-2241 | `/^(.+) added to your planner\.?$/i` | $1 اتضاف لخطة أكلك. | — | `i18n-dictionary.js → patterns[112]` |
| AR-2242 | `/^(.+) removed from your basket\.?$/i` | $1 اتشال من السلة بتاعتك. | — | `i18n-dictionary.js → patterns[113]` |
| AR-2243 | `/^(.+) removed from your favourites\.?$/i` | $1 اتشال من المفضلة بتاعتك. | — | `i18n-dictionary.js → patterns[114]` |
| AR-2244 | `/^Meal removed from (.+)$/i` | اتشالت الوجبة من $1 | — | `i18n-dictionary.js → patterns[115]` |
| AR-2245 | `/^(.+) applied\.$/i` | $1 اتطبق. | — | `i18n-dictionary.js → patterns[116]` |
| AR-2246 | `/^(.+) applied — (.+)\.$/i` | $1 اتطبق — $2. | — | `i18n-dictionary.js → patterns[117]` |
| AR-2247 | `/^(.+) needs a subtotal of EGP ([\d,]+) or more\.$/i` | $1 محتاج مجموع قبل التوصيل $2 ج.م أو أكتر. | — | `i18n-dictionary.js → patterns[119]` |

## 18. طلبات وأكواد وتوصيل مجاني — Orders, promos, free delivery and search empties

### أنماط الترجمة

| ID | النمط الإنجليزي | البديل العربي | مثال | المصدر |
| --- | --- | --- | --- | --- |
| AR-1676 | `/^Order (VRD-[A-Z0-9]+)$/i` | طلب $1 | — | `i18n-dictionary-eg.js → patterns[186] · +1` |
| AR-1677 | `/^Message (MSG-[A-Z0-9]+)$/i` | رسالة $1 | — | `i18n-dictionary-eg.js → patterns[187] · +1` |
| AR-1678 | `/^Free delivery (?:on orders )?over EGP ([\d,]+)$/i` | التوصيل ببلاش فوق $1 ج.م | التوصيل ببلاش فوق 500 ج.م | `i18n-dictionary-eg.js → patterns[188]` |
| AR-1679 | `/^Free delivery over ([\d,]+) in Cairo$/i` | التوصيل ببلاش فوق $1 في القاهرة | — | `i18n-dictionary-eg.js → patterns[189]` |
| AR-1680 | `/^Delivery EGP ([\d,]+), free over EGP ([\d,]+)$/i` | التوصيل $1 ج.م، وببلاش فوق $2 ج.م | التوصيل 35 ج.م، وببلاش فوق 500 ج.م | `i18n-dictionary-eg.js → patterns[190]` |
| AR-1681 | `/^EGP ([\d,]+) more for free delivery$/i` | فاضل $1 ج.م على التوصيل المجاني | — | `i18n-dictionary-eg.js → patterns[191]` |
| AR-1682 | `/^Add (.+) more for free delivery$/i` | فاضل $1 على التوصيل المجاني | — | `i18n-dictionary-eg.js → patterns[192]` |
| AR-1683 | `/^(.+) away from free delivery$/i` | فاضل $1 على التوصيل المجاني | — | `i18n-dictionary-eg.js → patterns[193]` |
| AR-1684 | `/^(.+) more for free delivery$/i` | فاضل $1 على التوصيل المجاني | — | `i18n-dictionary-eg.js → patterns[194]` |
| AR-1685 | `/^([\d,]+)% off (.+)$/i` | خصم $1% على $2 | خصم 10% على weekly orders | `i18n-dictionary-eg.js → patterns[195] · +1` |
| AR-1686 | `/^No results for “(.+)”$/i` | مفيش نتايج لـ «$1» | — | `i18n-dictionary-eg.js → patterns[196]` |
| AR-1687 | `/^No results for "(.+)"$/i` | مفيش نتايج لـ «$1» | — | `i18n-dictionary-eg.js → patterns[197]` |
| AR-1688 | `/^Nothing in the journal matches “(.+)” yet\. Try a shorter word, an author’s name, or browse by topic\.$/i` | مفيش حاجة في المجلة ماشية مع «$1» لسه. جرّب كلمة أقصر، أو اسم كاتب، أو دوّر حسب الموضوع. | — | `i18n-dictionary-eg.js → patterns[198]` |
| AR-1689 | `/^Nothing in the journal matches “(.+)” yet\. Try a shorter word, an author's name, or browse by topic\.$/i` | مفيش حاجة في المجلة ماشية مع «$1» لسه. جرّب كلمة أقصر، أو اسم كاتب، أو دوّر حسب الموضوع. | — | `i18n-dictionary-eg.js → patterns[199]` |
| AR-1690 | `/^Please add a little more detail\s*[-–—]\s*1 more character needed\.$/i` | لو سمحت زوّد حرف واحد على الأقل عشان الرسالة تكمل. | — | `i18n-dictionary-eg.js → patterns[200]` |
| AR-1691 | `/^Please add a little more detail\s*[-–—]\s*([\d,]+) more characters? needed\.$/i` | لو سمحت زوّد $1 حرف على الأقل عشان الرسالة تكمل. | — | `i18n-dictionary-eg.js → patterns[201]` |
| AR-1692 | `/^Free delivery (?:on orders )?over EGP ([\d,]+)$/i` | توصيل مجاني للطلبات فوق $1 ج.م | توصيل مجاني للطلبات فوق 500 ج.م | `i18n-dictionary.js → patterns[122]` |
| AR-1693 | `/^Free delivery over ([\d,]+) in Cairo$/i` | توصيل مجاني للطلبات فوق $1 في القاهرة | — | `i18n-dictionary.js → patterns[123]` |
| AR-1694 | `/^Delivery EGP ([\d,]+), free over EGP ([\d,]+)$/i` | التوصيل $1 ج.م، ومجاني للطلبات فوق $2 ج.م | التوصيل 35 ج.م، ومجاني للطلبات فوق 500 ج.م | `i18n-dictionary.js → patterns[124]` |
| AR-1695 | `/^EGP ([\d,]+) more for free delivery$/i` | تبقّى $1 ج.م للتوصيل المجاني | — | `i18n-dictionary.js → patterns[125]` |
| AR-1696 | `/^Add (.+) more for free delivery$/i` | تبقّى $1 للتوصيل المجاني | — | `i18n-dictionary.js → patterns[126]` |
| AR-1697 | `/^(.+) away from free delivery$/i` | تبقّى $1 للتوصيل المجاني | — | `i18n-dictionary.js → patterns[127]` |
| AR-1698 | `/^(.+) more for free delivery$/i` | تبقّى $1 للتوصيل المجاني | — | `i18n-dictionary.js → patterns[128]` |
| AR-1699 | `/^No results for “(.+)”$/i` | مفيش نتائج لـ «$1» | — | `i18n-dictionary.js → patterns[130]` |
| AR-1700 | `/^No results for "(.+)"$/i` | مفيش نتائج لـ «$1» | — | `i18n-dictionary.js → patterns[131]` |
| AR-1701 | `/^Nothing in the journal matches “(.+)” yet\. Try a shorter word, an author’s name, or browse by topic\.$/i` | مفيش حاجة في المجلة ماشية مع «$1» لسه. جرّب كلمة أقصر، أو اسم كاتب، أو بص حسب الموضوع. | — | `i18n-dictionary.js → patterns[132]` |
| AR-1702 | `/^Nothing in the journal matches “(.+)” yet\. Try a shorter word, an author's name, or browse by topic\.$/i` | مفيش حاجة في المجلة ماشية مع «$1» لسه. جرّب كلمة أقصر، أو اسم كاتب، أو بص حسب الموضوع. | — | `i18n-dictionary.js → patterns[133]` |
| AR-1703 | `/^Please add a little more detail\s*[-–—]\s*1 more character needed\.$/i` | زوّد حرف واحد على الأقل عشان الرسالة تكمل. | — | `i18n-dictionary.js → patterns[134]` |
| AR-1704 | `/^Please add a little more detail\s*[-–—]\s*([\d,]+) more characters? needed\.$/i` | زوّد $1 حرف على الأقل عشان الرسالة تكمل. | — | `i18n-dictionary.js → patterns[135]` |

## 19. نتائج التغذية — Nutrition result fragments

### أنماط الترجمة

| ID | النمط الإنجليزي | البديل العربي | مثال | المصدر |
| --- | --- | --- | --- | --- |
| AR-0997 | `/^Your BMI is ([\d.]+)$/i` | مؤشر كتلة جسمك $1 | — | `i18n-dictionary-eg.js → patterns[202] · +1` |
| AR-0998 | `/^BMI is ([\d.]+)$/i` | مؤشر كتلة الجسم $1 | — | `i18n-dictionary-eg.js → patterns[203] · +1` |
| AR-0999 | `/^([\d,]+) kcal a day at rest \(BMR\)$/i` | $1 سعرة في اليوم وانت مرتاح (BMR) | — | `i18n-dictionary-eg.js → patterns[204]` |
| AR-1000 | `/^([\d,]+) kcal a day to maintain \(TDEE\)$/i` | $1 سعرة في اليوم عشان تثبت وزنك (TDEE) | — | `i18n-dictionary-eg.js → patterns[205]` |
| AR-1001 | `/^([\d,]+) kcal a day for your goal$/i` | $1 سعرة في اليوم لهدفك | — | `i18n-dictionary-eg.js → patterns[206] · +1` |
| AR-1002 | `/^kcal a day(,)?$/i` | سعرة في اليوم$1 | سعرة في اليوم | `i18n-dictionary-eg.js → patterns[207] · +1` |
| AR-1003 | `/^g protein ·$/i` | جم بروتين · | جم بروتين · | `i18n-dictionary-eg.js → patterns[208] · +1` |
| AR-1004 | `/^kcal\/day ·$/i` | سعرة في اليوم · | — | `i18n-dictionary-eg.js → patterns[209] · +1` |
| AR-1005 | `/^kcal per day,$/i` | سعرة في اليوم، | — | `i18n-dictionary-eg.js → patterns[210] · +1` |
| AR-1006 | `/^kcal target, with about$/i` | سعرة هدف، مع حوالي | — | `i18n-dictionary-eg.js → patterns[211]` |
| AR-1007 | `/^g of protein each day\. The full planner shows every slot and total\.$/i` | جم بروتين كل يوم. الخطة الكاملة بتبيّن كل خانة ومجموع. | — | `i18n-dictionary-eg.js → patterns[212]` |
| AR-1008 | `/^\s*of ([\d,]+) (سعرة\|kcal)\b/i` | من $1 $2 | — | `i18n-dictionary-eg.js → patterns[213] · +1` |
| AR-1009 | `/^([\d,]+) kcal a day at rest \(BMR\)$/i` | $1 سعرة في اليوم وانت مرتاح | — | `i18n-dictionary.js → patterns[138]` |
| AR-1010 | `/^([\d,]+) kcal a day to maintain \(TDEE\)$/i` | $1 سعرة في اليوم عشان تثبت على وزنك | — | `i18n-dictionary.js → patterns[139]` |
| AR-1011 | `/^kcal target, with about$/i` | سعرة هدف، مع نحو | — | `i18n-dictionary.js → patterns[145]` |
| AR-1012 | `/^g of protein each day\. The full planner shows every slot and total\.$/i` | جم بروتين كل يوم. خطة الأكل كلها بتوضحلك كل خانة وكل مجموع. | — | `i18n-dictionary.js → patterns[146]` |
| AR-1013 | `/^Add (breakfast\|lunch\|dinner) for (.+)$/i` | زوّد $1 لـ $2 | — | `i18n-dictionary.js → patterns[147]` |
| AR-1014 | `/^Remove (.+) for (.+)$/i` | شيل $1 لـ $2 | — | `i18n-dictionary.js → patterns[148]` |
| AR-1015 | `/^Account for (.+)$/i` | حساب لـ $1 | — | `i18n-dictionary.js → patterns[238]` |
| AR-2179 | `/([\d,]+) of ([\d,]+) (سعرة\|kcal)/g` | $1 من $2 $3 | — | `i18n-dictionary.js → patterns[239] · +1` |
| AR-1016 | `/([\d,]+) kcal to go\b/g` | $1 سعرة فاضلة | — | `i18n-dictionary.js → patterns[243]` |
| AR-1017 | `/([\d,]+) سعرة to go\b/g` | $1 سعرة فاضلة | — | `i18n-dictionary.js → patterns[244]` |
| AR-1018 | `/\bDemo User\b/g` | مستخدم تجريبي | مستخدم تجريبي | `i18n-dictionary.js → patterns[245]` |
| AR-1019 | `/\bDemo\b/g` | ديمو | ديمو | `i18n-dictionary.js → patterns[246]` |
| AR-1020 | `/\bCalories\b/g` | السعرات | السعرات | `i18n-dictionary.js → patterns[247]` |
| AR-1021 | `/\bCarbs\b/g` | الكربوهيدرات | الكربوهيدرات | `i18n-dictionary.js → patterns[248]` |
| AR-1022 | `/\bVERDANT\b/g` | فيردانت | — | `i18n-dictionary.js → patterns[249]` |
| AR-1023 | `/\bVerdant\b/g` | فيردانت | The فيردانت | `i18n-dictionary.js → patterns[250]` |

## 20. احتياطيات النصوص الطويلة — Unanchored fallbacks for longer meta strings

### أنماط الترجمة

| ID | النمط الإنجليزي | البديل العربي | مثال | المصدر |
| --- | --- | --- | --- | --- |
| AR-2167 | `/([\d,]+) min read\b/g` | قراية $1 دقايق | قراية 1 دقايق | `i18n-dictionary-eg.js → patterns[214]` |
| AR-2168 | `/([\d,]+) servings?\b/g` | بيكفي $1 فرد | بيكفي 1 فرد | `i18n-dictionary-eg.js → patterns[215]` |
| AR-2169 | `/([\d,]+) items?\b/g` | $1 صنف | 1 صنف | `i18n-dictionary-eg.js → patterns[216]` |
| AR-2170 | `/([\d,]+) kcal\b/g` | $1 سعرة | 480 سعرة | `i18n-dictionary-eg.js → patterns[217]` |
| AR-2171 | `/([\d,]+) g protein\b/g` | $1 جم بروتين | 38 جم بروتين | `i18n-dictionary-eg.js → patterns[218]` |
| AR-2173 | `/([\d,]+) min\b/g` | $1 دقايق | 1 دقايق | `i18n-dictionary-eg.js → patterns[220]` |
| AR-2177 | `/([\d,]+) kcal to go\b/g` | فاضل $1 سعرة | — | `i18n-dictionary-eg.js → patterns[224]` |
| AR-2178 | `/([\d,]+) سعرة to go\b/g` | فاضل $1 سعرة | — | `i18n-dictionary-eg.js → patterns[225]` |
| AR-2180 | `/\bbowls\b/gi` | أطباق الحبوب | أطباق الحبوب | `i18n-dictionary-eg.js → patterns[227]` |
| AR-2181 | `/\bbreakfast\b/gi` | الفطار | الفطار | `i18n-dictionary-eg.js → patterns[228]` |
| AR-2182 | `/\blunch\b/gi` | الغدا | الغدا | `i18n-dictionary-eg.js → patterns[229]` |
| AR-2183 | `/\bdinner\b/gi` | العشا | العشا | `i18n-dictionary-eg.js → patterns[230]` |
| AR-2185 | `/([\d,]+)% off weekly orders/g` | خصم $1% على طلبات الأسبوع | خصم 10% على طلبات الأسبوع | `i18n-dictionary-eg.js → patterns[232]` |

## السمات

> الأنواع مشتقة من استخدام السمة في HTML/JS. لو سمة مستخدمة في أكتر من نوع، بتظهر تحت النوع الأساسي مع ملاحظة.

### placeholder

| ID | English | عربي | ملاحظة | المصدر |
| --- | --- | --- | --- | --- |
| AR-2254 | Search meals, recipes, journal… | دوّر في الوجبات والوصفات والمجلة… |  | `i18n-dictionary-eg.js → attributes["Search meals, recipes, journal…"]` |
| AR-2255 | Search dishes or ingredients… | دوّر على أطباق أو مكونات… |  | `i18n-dictionary-eg.js → attributes["Search dishes or ingredients…"]` |
| AR-2256 | Search recipes, ingredients… | دوّر في الوصفات والمكونات… |  | `i18n-dictionary-eg.js → attributes["Search recipes, ingredients…"]` |
| AR-2257 | Search stories, topics, authors… | دوّر في القصص والموضوعات والكتّاب… |  | `i18n-dictionary-eg.js → attributes["Search stories, topics, authors…"]` |
| AR-2258 | Try “salad”, “salmon” or “soup” | جرّب «سلطة» أو «سلمون» أو «شوربة» |  | `i18n-dictionary-eg.js → attributes["Try “salad”, “salmon” or “soup”"]` |
| AR-0050 | Email address | الإيميل | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Email address"] · +1` |
| AR-1741 | Your password | كلمة السر بتاعتك | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Your password"] · +1` |
| AR-2259 | Repeat your password | اكتب كلمة السر تاني |  | `i18n-dictionary-eg.js → attributes["Repeat your password"]` |
| AR-2260 | Your full name | اسمك بالكامل |  | `i18n-dictionary-eg.js → attributes["Your full name"]` |
| AR-1591 | Full name | الاسم بالكامل | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Full name"] · +1` |
| AR-2261 | At least 8 characters | 8 حروف على الأقل |  | `i18n-dictionary-eg.js → attributes["At least 8 characters"]` |
| AR-1622 | Promo code | كود الخصم | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Promo code"] · +1` |
| AR-2262 | Allergies, gate instructions, or anything our kitchen should know | الحساسية، تعليمات البوابة، أو أي حاجة مطبخنا لازم يعرفها |  | `i18n-dictionary-eg.js → attributes["Allergies, gate instructions, or anything our kitchen should know"]` |
| AR-2263 | Landmark, doorman, gate code — anything that helps our driver find you | علامة مميزة، بواب، أو كود البوابة — أي حاجة تساعد السواق يوصلك |  | `i18n-dictionary-eg.js → attributes["Landmark, doorman, gate code — anything that helps our driver find you"]` |
| AR-2264 | For example: I would like to pause my plan next week and add a delivery note for Thursday. | مثلًا: عايز أوقف خطتي الأسبوع الجاي وأزوّد ملحوظة توصيل ليوم الخميس. |  | `i18n-dictionary-eg.js → attributes["For example: I would like to pause my plan next week and add a delivery note for Thursday."]` |
| AR-0852 | e.g. 30 | مثال: 30 | نص واجهة كذلك | `i18n-dictionary.js → attributes["e.g. 30"] · +1` |
| AR-0853 | e.g. 80 | مثال: 80 | نص واجهة كذلك | `i18n-dictionary.js → attributes["e.g. 80"] · +1` |
| AR-0854 | e.g. 180 | مثال: 180 | نص واجهة كذلك | `i18n-dictionary.js → attributes["e.g. 180"] · +1` |
| AR-2326 | Mariam El-Sayed | مريم السيد |  | `i18n-dictionary-eg.js → attributes["Mariam El-Sayed"]` |
| AR-2327 | Road 9 | شارع 9 |  | `i18n-dictionary-eg.js → attributes["Road 9"]` |
| AR-2328 | Building 14 | مبنى 14 |  | `i18n-dictionary-eg.js → attributes["Building 14"]` |
| AR-2329 | Apt 3, floor 2 | شقة 3، الدور التاني |  | `i18n-dictionary-eg.js → attributes["Apt 3, floor 2"]` |

### aria-label

| ID | English | عربي | ملاحظة | المصدر |
| --- | --- | --- | --- | --- |
| AR-0027 | Search | دوّر | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Search"] · +1` |
| AR-0021 | Open cart | افتح السلة | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Open cart"] · +1` |
| AR-0022 | Open menu | افتح القايمة | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Open menu"] · +1` |
| AR-0023 | Close | اقفل | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Close"] · +1` |
| AR-0024 | Close menu | اقفل القايمة | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Close menu"] · +1` |
| AR-0025 | Close search | اقفل البحث | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Close search"] · +1` |
| AR-0026 | Close basket | اقفل السلة | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Close basket"] · +1` |
| AR-2250 | Dismiss announcement | اقفل الإعلان ده |  | `i18n-dictionary-eg.js → attributes["Dismiss announcement"]` |
| AR-0016 | Account | حسابي | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Account"] · +1` |
| AR-2251 | Verdant home | الصفحة الرئيسية لـ Verdant |  | `i18n-dictionary-eg.js → attributes["Verdant home"]` |
| AR-0008 | Home | الرئيسية | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Home"] · +2` |
| AR-0009 | Menu | القايمة | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Menu"] · +1` |
| AR-0017 | Basket | السلة | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Basket"] · +1` |
| AR-0072 | Notifications | الإشعارات | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Notifications"] · +1` |
| AR-2252 | Primary | الأساسي |  | `i18n-dictionary-eg.js → attributes["Primary"]` |
| AR-2253 | Mobile | قايمة الموبايل |  | `i18n-dictionary-eg.js → attributes["Mobile"]` |
| AR-0039 | Back to top | ارجع لفوق | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Back to top"] · +1` |
| AR-0029 | Explore | اكتشف | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Explore"] · +1` |
| AR-1754 | Show password | وري كلمة السر | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Show password"] · +1` |
| AR-1755 | Hide password | خبي كلمة السر | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Hide password"] · +1` |
| AR-2265 | Breadcrumb | التنقل في الصفحة |  | `i18n-dictionary-eg.js → attributes["Breadcrumb"]` |
| AR-2266 | Filter by category | فلتر حسب الفئة |  | `i18n-dictionary-eg.js → attributes["Filter by category"]` |
| AR-2267 | Filter by diet | فلتر حسب النظام الغذائي |  | `i18n-dictionary-eg.js → attributes["Filter by diet"]` |
| AR-2268 | Filter articles by category | فلتر المقالات حسب الفئة |  | `i18n-dictionary-eg.js → attributes["Filter articles by category"]` |
| AR-2269 | Clear search | امسح البحث |  | `i18n-dictionary-eg.js → attributes["Clear search"]` |
| AR-2270 | Choose a testimonial | اختار رأي عميل |  | `i18n-dictionary-eg.js → attributes["Choose a testimonial"]` |
| AR-2271 | Customer testimonials | آراء عملائنا |  | `i18n-dictionary-eg.js → attributes["Customer testimonials"]` |
| AR-2272 | Next testimonial | رأي العميل اللي بعده |  | `i18n-dictionary-eg.js → attributes["Next testimonial"]` |
| AR-2273 | Previous testimonial | رأي العميل اللي قبله |  | `i18n-dictionary-eg.js → attributes["Previous testimonial"]` |
| AR-2274 | Rated 4.5 out of 5 | تقييم 4.5 من 5 |  | `i18n-dictionary-eg.js → attributes["Rated 4.5 out of 5"]` |
| AR-2275 | Rated 5 out of 5 | تقييم 5 من 5 |  | `i18n-dictionary-eg.js → attributes["Rated 5 out of 5"]` |
| AR-2276 | Helpful pages | صفحات تهمك |  | `i18n-dictionary-eg.js → attributes["Helpful pages"]` |
| AR-2277 | About the journal | عن المجلة |  | `i18n-dictionary-eg.js → attributes["About the journal"]` |
| AR-2278 | Basket contents and checkout | محتوى السلة والدفع |  | `i18n-dictionary-eg.js → attributes["Basket contents and checkout"]` |
| AR-2279 | Delivery information | معلومات التوصيل |  | `i18n-dictionary-eg.js → attributes["Delivery information"]` |
| AR-2280 | Payment method | طريقة الدفع |  | `i18n-dictionary-eg.js → attributes["Payment method"]` |
| AR-2281 | Free delivery progress | تقدمك للتوصيل المجاني |  | `i18n-dictionary-eg.js → attributes["Free delivery progress"]` |
| AR-2282 | Remove promo code | شيل كود الخصم |  | `i18n-dictionary-eg.js → attributes["Remove promo code"]` |
| AR-2283 | This week at a glance | الأسبوع ده ببصّة واحدة |  | `i18n-dictionary-eg.js → attributes["This week at a glance"]` |
| AR-2284 | Your daily targets | أهدافك اليومية |  | `i18n-dictionary-eg.js → attributes["Your daily targets"]` |
| AR-2285 | Macros against daily targets | العناصر الغذائية مقابل أهدافك اليومية |  | `i18n-dictionary-eg.js → attributes["Macros against daily targets"]` |
| AR-2287 | Ways to reach Verdant | طرق توصلك لـ Verdant |  | `i18n-dictionary-eg.js → attributes["Ways to reach Verdant"]` |
| AR-2288 | Our promises | وعودنا |  | `i18n-dictionary-eg.js → attributes["Our promises"]` |
| AR-1515 | Before you write | قبل ما تكتب | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Before you write"] · +1` |
| AR-2289 | Sourcing commitments | التزاماتنا في التوريد |  | `i18n-dictionary-eg.js → attributes["Sourcing commitments"]` |
| AR-2290 | Verdant in numbers | Verdant بالأرقام |  | `i18n-dictionary-eg.js → attributes["Verdant in numbers"]` |
| AR-2291 | What Verdant stands for | Verdant إيه وبتؤمن بإيه |  | `i18n-dictionary-eg.js → attributes["What Verdant stands for"]` |
| AR-2292 | What you get with a dashboard | هتاخد إيه مع لوحة التحكم |  | `i18n-dictionary-eg.js → attributes["What you get with a dashboard"]` |
| AR-2293 | Your Verdant at a glance | نظرة على Verdant بتاعتك |  | `i18n-dictionary-eg.js → attributes["Your Verdant at a glance"]` |
| AR-2294 | Dashboard sections | أقسام لوحة التحكم |  | `i18n-dictionary-eg.js → attributes["Dashboard sections"]` |
| AR-2295 | Orders and profile | الطلبات والملف بتاعي |  | `i18n-dictionary-eg.js → attributes["Orders and profile"]` |
| AR-2296 | Recipes at a glance | الوصفات ببصّة واحدة |  | `i18n-dictionary-eg.js → attributes["Recipes at a glance"]` |
| AR-2297 | Menu at a glance | القايمة ببصّة واحدة |  | `i18n-dictionary-eg.js → attributes["Menu at a glance"]` |
| AR-2298 | Energy estimates | تقديرات الطاقة |  | `i18n-dictionary-eg.js → attributes["Energy estimates"]` |
| AR-2299 | BMI scale from 14 to 40 | مقياس مؤشر كتلة الجسم من 14 لـ 40 |  | `i18n-dictionary-eg.js → attributes["BMI scale from 14 to 40"]` |
| AR-2300 | Sign in or create an account | ادخل أو اعمل حساب |  | `i18n-dictionary-eg.js → attributes["Sign in or create an account"]` |
| AR-2301 | Subscribe to newsletter | اشترك في النشرة |  | `i18n-dictionary-eg.js → attributes["Subscribe to newsletter"]` |
| AR-2302 | Subscribe to the Verdant newsletter | اشترك في نشرة Verdant |  | `i18n-dictionary-eg.js → attributes["Subscribe to the Verdant newsletter"]` |
| AR-2303 | Verdant on Facebook | Verdant على فيسبوك |  | `i18n-dictionary-eg.js → attributes["Verdant on Facebook"]` |
| AR-2304 | Verdant on Instagram | Verdant على إنستغرام |  | `i18n-dictionary-eg.js → attributes["Verdant on Instagram"]` |
| AR-2305 | Verdant on TikTok | Verdant على تيك توك |  | `i18n-dictionary-eg.js → attributes["Verdant on TikTok"]` |
| AR-2313 | Energy: 0 percent of the daily target | الطاقة: 0% من الهدف اليومي |  | `i18n-dictionary-eg.js → attributes["Energy: 0 percent of the daily target"]` |
| AR-2314 | Protein: 0 percent of the daily target | البروتين: 0% من الهدف اليومي |  | `i18n-dictionary-eg.js → attributes["Protein: 0 percent of the daily target"]` |
| AR-2315 | Carbohydrates: 0 percent of the daily target | الكارب: 0% من الهدف اليومي |  | `i18n-dictionary-eg.js → attributes["Carbohydrates: 0 percent of the daily target"]` |
| AR-2316 | Fat: 0 percent of the daily target | الدهون: 0% من الهدف اليومي |  | `i18n-dictionary-eg.js → attributes["Fat: 0 percent of the daily target"]` |
| AR-2317 | Monday calories: 0 of 2,000 kilocalories (0% of daily target) | سعرات الاتنين: 0 من 2,000 سعرة (0% من الهدف اليومي) |  | `i18n-dictionary-eg.js → attributes["Monday calories: 0 of 2,000 kilocalories (0% of daily target)"]` |
| AR-2318 | Tuesday calories: 0 of 2,000 kilocalories (0% of daily target) | سعرات التلات: 0 من 2,000 سعرة (0% من الهدف اليومي) |  | `i18n-dictionary-eg.js → attributes["Tuesday calories: 0 of 2,000 kilocalories (0% of daily target)"]` |
| AR-2319 | Wednesday calories: 0 of 2,000 kilocalories (0% of daily target) | سعرات الأربع: 0 من 2,000 سعرة (0% من الهدف اليومي) |  | `i18n-dictionary-eg.js → attributes["Wednesday calories: 0 of 2,000 kilocalories (0% of daily target)"]` |
| AR-2320 | Thursday calories: 0 of 2,000 kilocalories (0% of daily target) | سعرات الخميس: 0 من 2,000 سعرة (0% من الهدف اليومي) |  | `i18n-dictionary-eg.js → attributes["Thursday calories: 0 of 2,000 kilocalories (0% of daily target)"]` |
| AR-2321 | Friday calories: 0 of 2,000 kilocalories (0% of daily target) | سعرات الجمعة: 0 من 2,000 سعرة (0% من الهدف اليومي) |  | `i18n-dictionary-eg.js → attributes["Friday calories: 0 of 2,000 kilocalories (0% of daily target)"]` |
| AR-2322 | Saturday calories: 0 of 2,000 kilocalories (0% of daily target) | سعرات السبت: 0 من 2,000 سعرة (0% من الهدف اليومي) |  | `i18n-dictionary-eg.js → attributes["Saturday calories: 0 of 2,000 kilocalories (0% of daily target)"]` |
| AR-2323 | Sunday calories: 0 of 2,000 kilocalories (0% of daily target) | سعرات الحد: 0 من 2,000 سعرة (0% من الهدف اليومي) |  | `i18n-dictionary-eg.js → attributes["Sunday calories: 0 of 2,000 kilocalories (0% of daily target)"]` |
| AR-2324 | 1,527 kcal per day, 76 percent of your 2,000 kcal target | 1,527 سعرة في اليوم، 76% من هدفك البالغ 2,000 سعرة |  | `i18n-dictionary-eg.js → attributes["1,527 kcal per day, 76 percent of your 2,000 kcal target"]` |
| AR-1407 | Fruit, in its moment | فاكهة في موسمها | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Fruit, in its moment"] · +1` |
| AR-2038 | Browse the menu by category | دوّر في القايمة حسب الفئة | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Browse the menu by category"] · +1` |
| AR-2037 | Search results | نتائج البحث | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Search results"] · +1` |
| AR-2330 | About the author | عن الكاتب |  | `i18n-dictionary-eg.js → attributes["About the author"]` |
| AR-0644 | Search meals… | دوّر في الوجبات… | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Search meals…"] · +1` |
| AR-0643 | Search meals | دوّر في الوجبات | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Search meals"] · +1` |
| AR-0103 | Dialog | نافذة | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Dialog"] · +1` |
| AR-0104 | Decrease quantity | قلّل الكمية | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Decrease quantity"] · +1` |
| AR-0105 | Increase quantity | زوّد الكمية | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Increase quantity"] · +1` |
| AR-0645 | Remove current meal | شيل الوجبة دي | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Remove current meal"] · +1` |
| AR-1991 | Breadcrumb | التنقل |  | `legal-i18n.js → attributes["Breadcrumb"]` |

### title

| ID | English | عربي | ملاحظة | المصدر |
| --- | --- | --- | --- | --- |
| AR-0586 | Print my week | اطبع أسبوعي | نص واجهة كذلك | `i18n-dictionary-eg.js → attributes["Print my week"] · +1` |
| AR-2286 | Map of Maadi, Cairo — Verdant studio area | خريطة المعادي، القاهرة — منطقة الاستوديو بتاع Verdant |  | `i18n-dictionary-eg.js → attributes["Map of Maadi, Cairo — Verdant studio area"]` |

### alt

| ID | English | عربي | ملاحظة | المصدر |
| --- | --- | --- | --- | --- |
| AR-2306 | Portrait of Karim Hassan | صورة كريم حسن |  | `i18n-dictionary-eg.js → attributes["Portrait of Karim Hassan"]` |
| AR-2307 | Portrait of Nour El-Sayed | صورة نور السيد |  | `i18n-dictionary-eg.js → attributes["Portrait of Nour El-Sayed"]` |
| AR-2308 | Portrait of Omar Adel | صورة عمر عادل |  | `i18n-dictionary-eg.js → attributes["Portrait of Omar Adel"]` |
| AR-2309 | Portrait of Salma Fathy | صورة سلمى فتحي |  | `i18n-dictionary-eg.js → attributes["Portrait of Salma Fathy"]` |
| AR-2310 | A table of Verdant dishes — grain bowls, salads, roasted vegetables and fresh bread, photographed overhead | ترابيزة أطباق Verdant — أطباق حبوب وسلطات وخضار مشوي وعيش طازة، متصورة من فوق |  | `i18n-dictionary-eg.js → attributes["A table of Verdant dishes — grain bowls, salads, roasted vegetables and fresh bread, photographed overhead"]` |
| AR-2311 | A table of Verdant dishes made with seasonal vegetables, grains and herbs | ترابيزة أطباق Verdant معمولة بخضار وحبوب وأعشاب الموسم |  | `i18n-dictionary-eg.js → attributes["A table of Verdant dishes made with seasonal vegetables, grains and herbs"]` |
| AR-2312 | Colourful Verdant bowls with grains, greens and roasted vegetables on a table | أطباق Verdant ملونة بحبوب وخضار وخضار مشوية على ترابيزة |  | `i18n-dictionary-eg.js → attributes["Colourful Verdant bowls with grains, greens and roasted vegetables on a table"]` |
| AR-2325 | The Harvest Bowl — quinoa, roasted sweet potato, chickpeas, kale and avocado served on a dark plate, photographed overhead | طبق الكينوا والبطاطا — كينوا وبطاطا حلوة مشوية وحمص متبل وكيل وأفوكادو في طبق غامق، متصور من فوق |  | `i18n-dictionary-eg.js → attributes["The Harvest Bowl — quinoa, roasted sweet potato, chickpeas, kale and avocado served on a dark plate, photographed overhead"]` |

---

_تم توليد الملف بواسطة `skills/verdant-brand/scripts/extract-copy.mjs`. لإعادة التوليد: `node skills/verdant-brand/scripts/extract-copy.mjs`._

