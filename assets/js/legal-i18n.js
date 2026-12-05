/*
 * Verdant — legal-i18n.js (v3 legal pages)
 *
 * English -> Arabic strings for every visible text node on privacy.html
 * and terms.html (headings, paragraphs, list items, aside and buttons),
 * plus the two page <title>s and meta descriptions. Keys are the exact,
 * whitespace-normalised English text-node strings, so they match after
 * inline markup (<strong>, <a>, <time>) splits a paragraph into nodes.
 * <code> contents (e.g. verdant.lang), the hello@verdant.eg address and
 * pure punctuation are intentionally absent: the i18n engine skips them.
 *
 * Load AFTER i18n-dictionary.js and BEFORE i18n.js, on the two legal
 * pages only. Exposes window.VERDANT_I18N_LEGAL and merges its strings
 * into window.VERDANT_I18N_DICT without overwriting existing entries,
 * which is the map i18n.js builds its indexes from.
 */
"use strict";
window.VERDANT_I18N_LEGAL = {
  strings: {
    "Privacy policy — Verdant": "سياسة الخصوصية — فيردانت",
    "How the Verdant demo handles your information: data stored only in your browser's local storage, no real payments or orders, and how to clear it at any time.": "إزاي النسخة التجريبية من فيردانت بتتعامل مع معلوماتك: البيانات بتتخزّن في متصفحك بس، من غير دفع أو طلبات حقيقية، وإزاي تمسحها في أي وقت.",
    "Skip to content": "عدّي للمحتوى",
    "Home": "الرئيسية",
    "Privacy policy": "سياسة الخصوصية",
    "Legal": "قانوني",
    "Verdant is a demonstration website for a fictional Cairo food company. This policy explains, in plain terms, what the demo stores, where it stores it, and what never leaves your browser.": "فيردانت موقع تجريبي لشركة أكل خيالية في القاهرة. السياسة دي بتشرح ببساطة النسخة التجريبية بتخزّن إيه، وبتخزّنه فين، وإيه اللي عمره ما بيطلع برّه متصفحك.",
    "Last updated": "آخر تحديث",
    "5 December 2026": "5 ديسمبر 2026",
    "Demo notice: there is no Verdant server behind this site. Accounts, orders and sign-ups described below exist only in your browser and are not transmitted anywhere.": "تنبيه النسخة التجريبية: الموقع ده مفيش وراه أي سيرفر من فيردانت. الحسابات والطلبات والتسجيلات المذكورة تحت موجودة في متصفحك بس، ومش بتتبعت لأي مكان.",
    "Contact us": "اتصل بنا",
    "Last updated:": "آخر تحديث:",
    "This is a demonstration policy written for a fictional service. It is not legal advice, and it does not describe a real trading business. If Verdant were ever operated commercially, this policy would be replaced by one written for that real service.": "دي سياسة تجريبية مكتوبة لخدمة خيالية. دي مش استشارة قانونية، ومش بتوصف نشاط تجاري حقيقي. ولو فيردانت اشتغلت تجاريًا في يوم من الأيام، السياسة دي هتتبدل بواحدة مكتوبة للخدمة الحقيقية دي.",
    "1. A demo, in short": "1. النسخة التجريبية في سطور",
    "This website runs entirely in your browser. There is no account database, no ordering system and no payment processor behind it. When you browse the menu, build a basket or a meal plan, create a demo account, place a demo order or subscribe to the newsletter, the result is saved in your own browser’s local storage. Nothing is sent to Verdant servers, because there are none to receive it.": "الموقع ده بيشتغل بالكامل جوّه متصفحك. مفيش قاعدة بيانات حسابات، ولا نظام طلبات، ولا شركة دفع وراه. لما تتصفح المنيو، أو تجهّز سلة أو خطة وجبات، أو تعمل حساب تجريبي، أو تبدأ طلب تجريبي، أو تشترك في النشرة البريدية، النتيجة بتتحفظ في تخزين متصفحك بس. ومفيش حاجة بتتبعت لسيرفرز فيردانت، عشان أصلًا مفيش سيرفرز تستقبلها.",
    "The only information that ever leaves this page through normal browsing is the technical request for the files that make up the site itself. Every typeface used here, including Alexandria for Arabic text, is served from this site, so loading them makes no third-party font request.": "المعلومة الوحيدة اللي بتطلع من الصفحة دي أثناء التصفح العادي هي الطلب التقني لملفات الموقع نفسه. كل الخطوط اللي مستخدمة هنا، ومنها Alexandria للنصوص العربية، بتتحمّل من الموقع ده نفسه، فمفيش أي طلب خطوط على جهة خارجية.",
    "2. What the demo stores, and where": "2. النسخة التجريبية بتخزّن إيه، وفين بالظبط",
    "Everything below is stored locally under the site’s own local-storage keys:": "كل اللي تحت ده متخزّن على جهازك بس، تحت مفاتيح تخزين الموقع:",
    "Language choice": "اختيار اللغة",
    "— English or Arabic (": "— الإنجليزية أو العربية (",
    "), so the site reloads in the language you picked.": ")، عشان الموقع يفتح باللغة اللي طلبتها.",
    "Basket and favourites": "السلة والمفضلة",
    "— the meals you added and the ones you marked as favourites.": "— الوجبات اللي ضفتها واللي علّمتها مفضلة.",
    "Meal planner and nutrition targets": "مخطط الوجبات وأهداف التغذية",
    "— your planned week, calorie and macro targets, and any saved plan.": "— أسبوعك المخطط، وأهداف السعرات والعناصر الغذائية الأساسية، وأي خطة محفوظة.",
    "Demo account": "الحساب التجريبي",
    "— the name, email address, dietary preference and password you enter on the sign-up page. These never leave your browser, but please do not use a real password here: the demo is not a secure place for one.": "— الاسم والإيميل وتفضيل الأكل وكلمة السر اللي بتدخلهم في صفحة التسجيل. دول عمرهم ما بيطلعوا برّه متصفحك، بس بلاش تستخدم كلمة سر حقيقية هنا: النسخة التجريبية مش مكان آمن لكلمات السر.",
    "Demo orders, messages and newsletter sign-up": "الطلبات التجريبية والرسائل والاشتراك في النشرة البريدية",
    "— records of the demo checkout, contact-form messages and newsletter subscriptions you create on this device.": "— سجلات إتمام الطلب التجريبي، ورسائل نموذج التواصل، واشتراكات النشرة البريدية اللي بتعملها على الجهاز ده.",
    "If you email us directly at": "ولو بعتّ لنا إيميل مباشرة على",
    ", that email is handled outside this website, in the ordinary way emails are handled.": "، الإيميل ده بيتعامل برّه الموقع ده، بالطريقة المعتادة لمعالجة الإيميلات.",
    "3. Cookies and browser storage": "3. الكوكيز وتخزين المتصفح",
    "This demo does not set advertising or analytics cookies, and it does not track you across other websites. It uses your browser’s local storage (and, if the offline service worker is enabled, its cache storage) only so that the basket, planner, language choice and demo account described above survive a reload. These are sometimes called essential storage: the site cannot remember your basket or your language without them.": "النسخة التجريبية دي مش بتحط كوكيز إعلانات ولا تحليلات، ومش بتتتبعك في مواقع تانية. هي بس بتستخدم تخزين متصفحك، ولو عامل الخدمة دون اتصال مفعّل، كاش المتصفح كمان، عشان السلة والمخطط واختيار اللغة والحساب التجريبي المذكورون فوق يفضلوا موجودين بعد إعادة التحميل. دول بيتسمّوا أحيانًا تخزينًا أساسيًا: الموقع مش هيقدر يفتكر سلتك ولا لغتك من غيرهم.",
    "Because storage lives on your device, clearing your browser’s site data for this site removes it all at once: basket, favourites, planner, demo account, demo orders and language choice. There is no copy held anywhere else to restore from.": "ولأن التخزين على جهازك، مسح بيانات الموقع من متصفحك بيمسح كل حاجة مرة واحدة: السلة والمفضلة والمخطط والحساب التجريبي والطلبات التجريبية واختيار اللغة. ومفيش نسخة محفوظة في أي مكان تاني ترجع منها.",
    "4. How information is used": "4. المعلومات بنستخدمها في إيه",
    "To run the demo features you asked for: remembering your basket, favourites, planner, targets and language between visits.": "لتشغيل مزايا النسخة التجريبية اللي طلبتها: حفظ سلتك ومفضلتك ومخططك وأهدافك ولغتك بين الزيارات.",
    "To show your demo account, demo orders and dashboard on this device.": "لعرض حسابك التجريبي وطلباتك التجريبية ولوحة تحكمك على الجهاز ده.",
    "To record a newsletter subscription locally, if you choose to make one. The demo cannot send you email.": "لتسجيل اشتراكك في النشرة البريدية على جهازك بس، لو اشتركت. النسخة التجريبية مش هتقدر تبعت لك إيميلات.",
    "To reply to you, if you contact us by email or through the details on the contact page.": "للرد عليك، لو كلّمتنا بالإيميل أو من خلال البيانات الموجودة في صفحة التواصل.",
    "We do not sell personal information, and the demo has no way to share it: the data described in section 2 is never transmitted by the site.": "إحنا مش بنبيع معلومات شخصية، والنسخة التجريبية مفيش عندها أي طريقة لمشاركتها: البيانات المذكورة في القسم 2 عمر الموقع ما بيبعتها.",
    "5. Sharing and third parties": "5. المشاركة والجهات الخارجية",
    "Your browser may contact the host serving this site’s files in the ordinary course of loading it. That host receives the usual technical information that accompanies any web request, such as your IP address and browser type. The fonts are served from this site, so there is no third-party font request. Links on this site to external services, such as WhatsApp, are governed by those services’ own policies once you follow them.": "متصفحك ممكن يتواصل مع الجهة المضيفة اللي بتقدّم ملفات الموقع أثناء تحميله بشكل طبيعي. الجهة دي بتستقبل المعلومات التقنية المعتادة اللي بترافق أي طلب ويب، زي عنوان IP بتاعك ونوع المتصفح. الخطوط بتتحمّل من الموقع ده نفسه، فمفيش أي طلب خطوط على جهة خارجية. والروابط في الموقع ده لخدمات خارجية، زي واتساب، بتخضع لسياسات الخدمات دي نفسها أول ما تدوس عليها.",
    "6. Retention and security": "6. الاحتفاظ بالبيانات وأمانها",
    "Local data stays on your device until you clear it, remove it through the site, or clear your browser storage. Because the demo has no server component, we cannot access, back up or delete your stored data for you — clearing site data in your browser does all of that immediately.": "البيانات اللي على جهازك بتفضل موجودة لحد ما تمسحها بنفسك، أو تشيلها من خلال الموقع، أو تمسح تخزين متصفحك. ولأن النسخة التجريبية مفيهاش أي جزء على سيرفر، إحنا مش هنقدر نوصل لبياناتك المتخزنة ولا نعملها نسخة احتياطية ولا نمسحها نيابة عنك — مسح بيانات الموقع من متصفحك بيعمل كل ده فورًا.",
    "For the same reason, treat everything you type into this demo as visible to anyone who can use this browser. Do not enter real passwords, payment details or sensitive personal or health information. Payment is never taken here: checkout is a demonstration only.": "لنفس السبب، اعتبر أي حاجة بتكتبها في النسخة التجريبية دي ظاهرة لأي حد يقدر يستخدم المتصفح ده. متدخّلش كلمات سر حقيقية، ولا بيانات دفع، ولا معلومات شخصية أو صحية حساسة. الدفع عمره ما بيحصل هنا: إتمام الشراء مجرد عرض تجريبي.",
    "7. Children": "7. الأطفال",
    "This demo is a general-audience showcase and is not directed at children. Please do not submit personal information about a child through it.": "النسخة التجريبية دي عرض عام للجمهور ومش موجّهة للأطفال. من فضلك متبعتش من خلالها أي معلومات شخصية عن طفل.",
    "8. Changes to this policy": "8. تعديلات على السياسة دي",
    "We may update this policy as the demo develops. When we do, the “Last updated” date at the top of this page will change, and the new version will apply from the moment it is published here. Substantive changes to how data is handled would be described in plain language at the top of the policy.": "ممكن نحدّث السياسة دي مع تطوّر النسخة التجريبية. ولما نعمل كده، تاريخ «آخر تحديث» اللي فوق في الصفحة دي هيتغيّر، والنسخة الجديدة هتسري من لحظة نشرها هنا. وأي تغييرات جوهرية في طريقة التعامل مع البيانات هتتشرح بلغة بسيطة في أول السياسة.",
    "9. Contact us": "9. كلّمنا",
    "Questions about this policy, or about anything the demo stores on your device, are welcome at": "أسئلة عن السياسة دي، أو عن أي حاجة النسخة التجريبية بتخزّنها على جهازك، مرحب بيها على",
    "or through the": "أو من خلال",
    "contact page": "صفحة التواصل",
    ". For the rules that govern using this site, see our": ". ولقواعد استخدام الموقع ده، راجع",
    "terms of service": "شروط الخدمة",
    "Read our terms of service": "اقرأ شروط الخدمة",
    "Terms of service — Verdant": "شروط الخدمة — فيردانت",
    "The terms for using the Verdant demo: no real orders or payments, menu and allergen information, acceptable use, and changes to these terms.": "شروط استخدام النسخة التجريبية من فيردانت: مفيش طلبات أو مدفوعات حقيقية، ومعلومات المنيو والحساسية، والاستخدام المقبول، وتعديلات الشروط.",
    "Terms of service": "شروط الخدمة",
    "The terms for using the Verdant website. In short: this is a demonstration of a fictional Cairo food service — nothing here places a real order, takes a payment or arranges a delivery.": "شروط استخدام موقع فيردانت. باختصار: ده عرض تجريبي لخدمة أكل خيالية في القاهرة — مفيش هنا أي حاجة بتعمل طلب حقيقي، ولا بتاخد دفع، ولا بترتّب توصيل.",
    "Demo notice: Verdant is a fictional company created for this showcase. Prices are in Egyptian pounds (EGP) and are illustrative only.": "تنبيه النسخة التجريبية: فيردانت شركة خيالية معمولة للعرض ده. الأسعار بالجنيه المصري، وهي توضيحية بس.",
    "By using this website you agree to these terms. They are written for a demonstration site, not for a real trading business, and they are not legal advice. If a real service were ever launched under the Verdant name, it would publish its own terms.": "باستخدامك الموقع ده إنت موافق على الشروط دي. الشروط مكتوبة لموقع تجريبي، مش لنشاط تجاري حقيقي، وهي مش استشارة قانونية. ولو خدمة حقيقية اشتغلت يومًا ما تحت اسم فيردانت، هتنشر شروطها الخاصة.",
    "1. About this site": "1. عن الموقع ده",
    "Verdant is a fictional healthy-food company based, within the story of this demo, in Maadi, Cairo. The menu, recipes, journal, team and delivery zones shown here form part of that fictional presentation. This site is provided for demonstration and evaluation purposes.": "فيردانت شركة أكل صحي خيالية، مقرها ضمن قصة النسخة التجريبية دي في المعادي، القاهرة. المنيو والوصفات والمجلة والفريق ومناطق التوصيل المعروضة هنا جزء من العرض الخيالي ده. والموقع ده معمول لأغراض العرض والتقييم.",
    "2. Demo accounts": "2. الحسابات التجريبية",
    "The sign-up and sign-in pages create a": "صفحات التسجيل وتسجيل الدخول بتعمل",
    "demo account stored only in your browser": "حسابًا تجريبيًا متخزّن في متصفحك بس",
    ". It is not a real account: it cannot be used anywhere else, it is not backed up, and it disappears when you clear your browser’s site data. Please do not use a password you use anywhere else. You are responsible for activity that takes place under a demo account on your own device.": ". ده مش حساب حقيقي: مش هتقدر تستخدمه في أي مكان تاني، ومفيش له نسخة احتياطية، وبيختفي لما تمسح بيانات الموقع من متصفحك. ومن فضلك متستخدمش كلمة سر بتستخدمها في أي مكان تاني. وإنت المسؤول عن أي نشاط بيحصل تحت حساب تجريبي على جهازك.",
    "3. Menu, prices and nutrition information": "3. المنيو والأسعار ومعلومات التغذية",
    "Menus change with the seasons, and dishes, ingredients and prices (shown in EGP) may change without notice. Prices shown are illustrative. Every meal lists calories and macros as estimates calculated from its recipe; they are educational information, not medical or dietary advice, and they may vary with portioning and substitutions.": "المنيو بيتغيّر مع المواسم، والأطباق والمكونات والأسعار، المعروضة بالجنيه المصري، ممكن تتغيّر من غير تنبيه. الأسعار المعروضة توضيحية. وكل وجبة فيها سعرات وعناصر غذائية كتقديرات محسوبة من وصفتها؛ دي معلومات تعليمية، مش نصيحة طبية ولا تغذية، وممكن تختلف حسب حجم الحصة والبدائل.",
    "Allergens": "مسببات الحساسية",
    "Each meal lists the allergens it contains, and the demo aims to present that information accurately. However, meals are prepared in a working kitchen where nuts, gluten, dairy, egg, soy, sesame and other allergens are present, and cross-contact can occur. Allergen information therefore cannot be guaranteed against every individual sensitivity. If you have a severe allergy, please contact us at": "كل وجبة فيها مسببات الحساسية اللي تحتويها، والنسخة التجريبية بتحاول تعرض المعلومات دي بدقة. لكن الوجبات بتتحضّر في مطبخ شغال فيه مكسرات وجلوتين وألبان وبيض وصويا وسمسم ومسببات تانية، وممكن يحصل تلامس بينها. عشان كده معلومات الحساسية مش مضمونة ضد كل حساسية فردية. لو عندك حساسية شديدة، كلّمنا على",
    "before relying on any meal listed here, and always check the allergen information on the meal itself.": "قبل ما تعتمد على أي وجبة مذكورة هنا، ودايمًا راجع معلومات الحساسية على الوجبة نفسها.",
    "4. Orders, payment and delivery": "4. الطلبات والدفع والتوصيل",
    "Checkout on this site is a demonstration.": "إتمام الطلب في الموقع ده مجرد عرض تجريبي.",
    "No real order is placed, no payment is taken and no delivery is made.": "مفيش طلب حقيقي بيتنفّذ، ولا فلوس بتتدفع، ولا توصيل بيحصل.",
    "A completed demo checkout creates a record in your browser’s local storage only; it is not an offer, an acceptance or a contract, and it does not reserve food, a delivery slot or a price.": "إتمام الطلب التجريبي بيخلق سجل في تخزين متصفحك بس؛ ده مش عرض ولا قبول ولا عقد، ومش بيحجز أكل ولا موعد توصيل ولا سعر.",
    "References elsewhere on this site to delivery zones (Maadi, Zamalek, New Cairo and Sheikh Zayed), delivery times and minimum orders describe how the fictional service is presented and are indicative only.": "الإشارات في أماكن تانية من الموقع لمناطق التوصيل، المعادي والزمالك والقاهرة الجديدة والشيخ زايد، ومواعيد التوصيل والحد الأدنى للطلبات بتوصف طريقة عرض الخدمة الخيالية، وهي استرشادية بس.",
    "5. Cancellations, returns and refunds": "5. الإلغاء والإرجاع واسترداد الفلوس",
    "Because the demo takes no payment and sends no order anywhere, there is nothing to cancel, return or refund. If you complete the demo checkout, the resulting record exists only on your device and can be removed with your other browser site data. The returns position described for fresh food elsewhere in a real service — that perishable, prepared food generally cannot be returned once delivered, other than where it is faulty — does not apply to any transaction here, because there is no transaction.": "ولأن النسخة التجريبية مش بتاخد أي دفع ومش بتبعت أي طلب لأي مكان، مفيش حاجة تتلغى ولا ترجع ولا فلوسها ترجع. لو كمّلت إتمام الطلب التجريبي، السجل الناتج موجود على جهازك بس وتقدر تشيله مع باقي بيانات المتصفح. وموقف الإرجاع الموصوف للأكل الطازج في خدمة حقيقية في أماكن تانية — إن الأكل الجاهز سريع التلف عمومًا مينفعش يرجع بعد التوصيل، إلا لو كان فيه عيب — مش بينطبق على أي معاملة هنا، عشان أصلًا مفيش معاملة.",
    "6. Acceptable use": "6. الاستخدام المقبول",
    "When using this site, please do not:": "وإنت بتستخدم الموقع ده، من فضلك متنفّذش الحاجات دي:",
    "use it for any unlawful purpose, or in breach of these terms;": "تستخدمه في أي غرض مخالف للقانون، أو بما يخالف الشروط دي؛",
    "attempt to gain unauthorised access to accounts, data or systems, yours or anyone else’s;": "تحاول توصل من غير إذن لحسابات أو بيانات أو أنظمة، بتاعتك أو بتاعة أي حد تاني؛",
    "interfere with the operation of the site, or probe or scan it for vulnerabilities;": "تعطّل تشغيل الموقع، أو تفحصه وتدوّر فيه على ثغرات؛",
    "submit false information presented as real, including real passwords or payment details;": "تبعت معلومات غلط على إنها حقيقية، بما فيها كلمات سر وبيانات دفع حقيقية؛",
    "use automated means to scrape or copy the site’s content at scale; or": "تستخدم وسايل آلية تجمع أو تنسخ محتوى الموقع بكميات كبيرة؛ أو",
    "upload or submit content that is unlawful, infringing, or that discloses another person’s personal information without their permission.": "ترفع أو تبعت محتوى مخالف للقانون أو منتهك لحقوق غيرك، أو بيكشف معلومات شخصية لحد تاني من غير إذنه.",
    "We may restrict or remove access to features of this demo where use appears to breach these terms. As the demo stores data locally, most of what you submit never reaches us at all: see our": "ممكن نقيّد أو نشيل الوصول لمزايا النسخة التجريبية دي لو الاستخدام شكله مخالف للشروط دي. ولأن النسخة التجريبية بتخزّن البيانات على جهازك، معظم اللي بتبعته عمره ما بيوصل لنا أصلًا: راجع",
    "privacy policy": "سياسة الخصوصية",
    "7. Content you submit": "7. المحتوى اللي بتبعته",
    "Messages sent through the contact form and similar features are stored locally in your browser in this demo. Anything you choose to send us by email remains yours; by sending it you give us permission to read and respond to it. Please do not include sensitive personal information, payment details or passwords in any message to this demo.": "الرسائل اللي بتتبعت من خلال نموذج التواصل والمزايا المشابهة بتتخزّن في متصفحك في النسخة التجريبية دي. وأي حاجة تقرر تبعتها لنا بالإيميل بتفضل بتاعتك؛ وبإرسالها إنت بتدينا إذن نقراها ونرد عليها. ومن فضلك متضمّنش معلومات شخصية حساسة ولا بيانات دفع ولا كلمات سر في أي رسالة للنسخة التجريبية دي.",
    "8. Intellectual property": "8. الملكية الفكرية",
    "The Verdant name, wordmark and logo, and the text, recipes, photography and design of this site, are presented as the property of Verdant or its licensors and are provided for your personal, non-commercial use of this demo. You may not copy, reproduce or reuse them commercially without permission. Third-party material — including photographs and typefaces used under their own licences — remains the property of its respective owners and is subject to those licences.": "اسم فيردانت وشعارها النصي واللوجو، ونصوص الموقع ووصفاته وصوره وتصميمه، معروضة على إنها ملك فيردانت أو المرخّصين لها ومتوفرة لاستخدامك الشخصي غير التجاري للنسخة التجريبية دي. ومينفعش تنسخها أو تعيد إنتاجها أو تعيد استخدامها تجاريًا من غير إذن. والمواد الخارجية — بما فيها الصور والخطوط المستخدمة بتراخيصها الخاصة — بتفضل ملك أصحابها وبتخضع للتراخيص دي.",
    "9. Availability and third-party links": "9. الإتاحة وروابط الجهات الخارجية",
    "This demo is provided “as is” for demonstration. We aim for it to work well, but we do not guarantee uninterrupted availability or freedom from errors, and features may change or be withdrawn without notice. Links to third-party services (for example WhatsApp) are provided for convenience; we do not control those services and are not responsible for their content or availability.": "النسخة التجريبية دي مقدمة «كما هي» لأغراض العرض. إحنا بنحاول نشغّلها كويس، لكن مش بنضمن توافرها من غير انقطاع ولا خلوّها من أخطاء، والمزايا ممكن تتغيّر أو تتسحب من غير تنبيه. الروابط لخدمات خارجية، زي واتساب مثلًا، موجودة لتسهيل الوصول؛ إحنا مش بنتحكم في الخدمات دي ومش مسؤولين عن محتواها ولا توافرها.",
    "10. Liability": "10. المسؤولية",
    "To the extent permitted by law, we are not liable for loss arising from use of this demonstration site, including reliance on menu, price, nutrition or allergen information presented here. Nothing in these terms excludes liability that cannot lawfully be excluded. This section is a plain-language summary for a fictional service, not a legal opinion.": "في حدود ما يسمح به القانون، إحنا مش مسؤولين عن أي خسارة ناتجة عن استخدام موقع العرض التجريبي ده، بما فيها الاعتماد على معلومات المنيو أو الأسعار أو التغذية أو مسببات الحساسية المعروضة هنا. ومفيش حاجة في الشروط دي بتستبعد مسؤولية مينفعش استبعادها قانونيًا. القسم ده ملخص بلغة بسيطة لخدمة خيالية، مش رأي قانوني.",
    "11. Changes to these terms": "11. تعديلات على الشروط دي",
    "We may update these terms as the demo develops. The “Last updated” date at the top of this page will change when we do, and the updated terms apply from publication. Continued use of the site after a change means you accept the updated terms.": "ممكن نحدّث الشروط دي مع تطوّر النسخة التجريبية. تاريخ «آخر تحديث» اللي فوق في الصفحة دي هيتغيّر لما نعمل كده، والشروط المحدثة هتسري من لحظة نشرها. واستمرارك في استخدام الموقع بعد أي تغيير معناه إنك قبلت الشروط المحدثة.",
    "12. Contact us": "12. كلّمنا",
    "Questions about these terms are welcome at": "أسئلة عن الشروط دي مرحب بيها على",
    ". For how information is handled, see our": ". ولطريقة التعامل مع المعلومات، راجع",
    "Read our privacy policy": "اقرأ سياسة الخصوصية"
  },
  attributes: {
    "Breadcrumb": "التنقل"
  }
};

(function () {
  var legal = window.VERDANT_I18N_LEGAL;
  var dict = window.VERDANT_I18N_DICT;
  if (!legal || !dict || typeof dict !== "object") return;
  if (!dict.strings || typeof dict.strings !== "object") dict.strings = {};
  if (!dict.attributes || typeof dict.attributes !== "object") dict.attributes = {};
  Object.keys(legal.strings).forEach(function (key) {
    if (!Object.prototype.hasOwnProperty.call(dict.strings, key)) {
      dict.strings[key] = legal.strings[key];
    }
  });
  Object.keys(legal.attributes).forEach(function (key) {
    if (!Object.prototype.hasOwnProperty.call(dict.attributes, key)) {
      dict.attributes[key] = legal.attributes[key];
    }
  });
})();
