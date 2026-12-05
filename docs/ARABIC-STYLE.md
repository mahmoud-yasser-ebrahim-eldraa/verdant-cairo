# Arabic copy style guide — Egyptian

**Goal:** the Arabic site should read like a premium Cairene food brand, not a translated
brochure. Use **Egyptian colloquial (Masri)** for verbs, instructions, marketing copy and
microcopy, with clean noun choices. Keep it warm, confident and simple. No exclamation marks.

## Voice

- Talk to one person: “تقدر”, “عندك”, “معاك”, “اختار”, “شوف”, “جرّب”.
- Prefer short sentences and concrete verbs.
- Premium, not slangy: Egyptian dialect with a calm, polished finish.
- No diet-culture shame, no medical claims, no hype.
- Keep English brand names (`Verdant` in the wordmark), promo codes, emails and phone numbers.

## Use / avoid

| Avoid (MSA / literal) | Use (Egyptian) |
| --- | --- |
| يُطهى، تُطهى، تُحضَّر | بنطبخ، بنحضّر |
| يُوصَّل، يتم التوصيل | بنوصّل، التوصيل بيوصل |
| يمكنك، بإمكانك | تقدر |
| يرجى، يُرجى | لو سمحت، من فضلك |
| اختر | اختار |
| اضغط | دوس |
| استخدم | استعمل |
| قم بـ | اعمل |
| لدى | عندك / معاك |
| موسمي · محلي | من الموسم · من البلد / طازة من السوق |
| بول الحصاد / طبق الحصاد | طبق الكينوا والبطاطا |
| بول الحلومي المشوي | طبق الحلومي المشوي |
| غداء الثلاثاء الثابت لدي | غدايا الثابت يوم الثلاثاء |
| بنيته في مخططي مرة | عملته مرة في الخطة |
| ينظم الأسبوع نفسه في معظمه | بقى هو اللي منظّم أسبوعي تقريبًا |
| في المعادي (alone after passive cooking) | في مطبخنا بالمعادي |
| تُطهى طازجة في المعادي | بنطبخها طازة في مطبخنا بالمعادي |
| الوجبات تُحضَّر يوميًا | بنحضّر الوجبات كل يوم |
| التسوق الآن | اطلب الآن / اشتري دلوقتي |
| متابعة | كمّل |
| إنشاء حساب | اعمل حساب |
| تسجيل الدخول | دخول |
| حاسبة التغذية | حاسبة التغذية (fine) |
| الخطة الأسبوعية | خطة الأسبوع / الأسبوع بتاعك |
| المفضلة | المفضلة (fine) |
| الطلبات | طلباتك (fine) |

## Dish names (suggested)

Use clear Egyptian-friendly names, not literal English word order:

- Harvest Bowl → **طبق الكينوا والبطاطا**
- Green Goddess Salad → **سلطة جوديس الخضراء** / “سلطة الأعشاب الخضراء”
- Miso Salmon → **سلمون بالميسو**
- Charred Chicken & Freekeh → **دجاج مشوي مع الفريكة**
- Golden Lentil Soup → **شوربة العدس**
- Avocado Sourdough → **توست أفوكادو**
- Overnight Date Oats → **شوفان بالتمر**
- Date & Tahini Smoothie → **سموذي التمر والطحينة**
- Harissa Roast Veg Pasta → **باستا خضار بالهريسة**
- Falafel Power Wrap → **راب فلافل**
- Beet & Labneh Toast → **توست اللبنة والزيتون** / “توست اللبنة”
- Dark Chocolate & Date Bites → **بيتس شوكولاتة وتمر**
- Grilled Halloumi Bowl → **طبق الحلومي المشوي**
- Citrus Chicken Salad → **سلطة الدجاج بالليمون**
- Roasted Tomato Soup → **شوربة طماطم مشوية**
- Za’atar Egg Flatbread → **عيش بالزعتر والبيض**

## Example rewrites

- “وتُطهى طازجة في المعادي” → **“بنطبخها طازة في مطبخنا بالمعادي.”**
- “موسمي · محلي” → **“من الموسم · من البلد”** (or “طازة من السوق · من البلد”).
- “بول الحصاد غداء الثلاثاء الثابت لدي. بنيته في مخططي مرة، والآن ينظم الأسبوع نفسه في معظمه.”
  → **“بقيت باختار طبق الكينوا والبطاطا لغدا كل يوم تلات. ضفته لخطتي مرة، ومن ساعتها بقيت بجهّز أسبوعي بسهولة أكبر.”**
- “يمكنك اختيار الوجبات” → **“تقدر تختار الوجبات.”**
- “يرجى إدخال بريد إلكتروني صحيح” → **“لو سمحت اكتب بريد إلكتروني صحيح.”**
- “تُحضَّر الوجبات طازجة” → **“بنحضّر الوجبات طازة.”**

## Keeping code intact

- Never change keys, ids, regex patterns, placeholders, numbers, prices, macros or dates.
- In `i18n-dictionary.js`, change only the Arabic **values**; keep the English keys and regex
  structure exactly.
- In `data-ar.js`, change only the Arabic content fields; keep ids, categories, diet/tag keys,
  images and numeric data.
- Keep placeholders like `{count}`, `$1`, `%s` and `{slot}` unchanged.
- Western digits; currency `ج.م` with the number first.

## QA

- Search for MSA markers: `يُ`, `تُ`, `يمكنك`, `يرجى`, `اختر`, `لدى`, `موسمي`, `محلي`,
  `تُطهى`, `تُحضَّر`, `يُوصَّل`, `قم بـ`, `اضغط`, `استخدم`, `متابعة`, `تسجيل الدخول`.
- Read every long paragraph aloud; if it sounds like a news bulletin, rewrite it.
- Keep labels short enough for buttons and cards in Arabic at 360 px.
