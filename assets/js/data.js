"use strict";

window.VERDANT_DATA = Object.freeze({
  brand: {
    name: "Verdant",
    tagline: "Eat well. Live rooted.",
    email: "hello@verdant.eg",
    phone: "+20 100 123 4567",
    whatsapp: "+20 100 123 4567",
    address: "14 Road 9, Maadi, Cairo, Egypt",
    hours: "Sun–Thu 8:00–22:00 · Fri–Sat 9:00–23:00",
    deliveryZones: ["Maadi", "Zamalek", "New Cairo", "Sheikh Zayed"],
    social: { instagram: "#", facebook: "#", tiktok: "#" }
  },
  meta: {
    version: "1.0.0",
    currency: "EGP",
    deliveryFee: 35,
    freeDeliveryThreshold: 500,
    demo: true
  },
  meals: [
    {
      id: "m01",
      name: "Harvest Bowl",
      category: "bowls",
      diets: ["vegan", "gluten-free"],
      image: "assets/images/food/meal-01.webp",
      price: 185,
      kcal: 520,
      protein: 18,
      carbs: 62,
      fat: 22,
      fibre: 12,
      sodium: 420,
      time: 25,
      description: "Quinoa, roasted sweet potato and spiced chickpeas with avocado, kale and a tahini lemon dressing. Warm, filling and made to be eaten slowly.",
      ingredients: ["Quinoa", "Roasted sweet potato", "Spiced chickpeas", "Kale", "Avocado", "Tahini lemon dressing", "Toasted pumpkin seeds"],
      allergens: ["sesame"],
      badge: "Bestseller",
      featured: true
    },
    {
      id: "m02",
      name: "Green Goddess Salad",
      category: "salads",
      diets: ["vegetarian", "low-carb", "gluten-free"],
      image: "assets/images/food/meal-02.webp",
      price: 165,
      kcal: 380,
      protein: 14,
      carbs: 34,
      fat: 21,
      fibre: 9,
      sodium: 340,
      time: 15,
      description: "Crisp lettuce, avocado, cucumber and edamame under a herby yoghurt dressing. Light on the plate, generous on flavour.",
      ingredients: ["Baby gem lettuce", "Avocado", "Cucumber", "Edamame", "Radish", "Herb yoghurt dressing", "Pumpkin seeds"],
      allergens: ["dairy", "soy"]
    },
    {
      id: "m03",
      name: "Miso Salmon",
      category: "mains",
      diets: ["high-protein", "gluten-free"],
      image: "assets/images/food/meal-03.webp",
      price: 285,
      kcal: 610,
      protein: 42,
      carbs: 38,
      fat: 31,
      fibre: 6,
      sodium: 620,
      time: 20,
      description: "Salmon glazed with white miso, served with brown rice and gingered greens. Savoury, glossy and quietly satisfying.",
      ingredients: ["Salmon fillet", "White miso", "Brown rice", "Pak choi", "Ginger", "Lime", "Sesame seeds"],
      allergens: ["fish", "soy", "sesame"],
      badge: "Chef's pick",
      featured: true
    },
    {
      id: "m04",
      name: "Charred Chicken & Freekeh",
      category: "mains",
      diets: ["high-protein"],
      image: "assets/images/food/meal-04.webp",
      price: 245,
      kcal: 590,
      protein: 46,
      carbs: 52,
      fat: 20,
      fibre: 9,
      sodium: 540,
      time: 30,
      description: "Charred chicken over nutty freekeh with roasted peppers, cherry tomatoes and a cool garlic yoghurt. A proper weeknight dinner.",
      ingredients: ["Chicken thigh", "Freekeh", "Roasted peppers", "Cherry tomatoes", "Parsley", "Lemon", "Garlic yoghurt"],
      allergens: ["gluten", "dairy"],
      featured: true
    },
    {
      id: "m05",
      name: "Golden Lentil Soup",
      category: "soups",
      diets: ["vegan", "gluten-free", "dairy-free"],
      image: "assets/images/food/meal-05.webp",
      price: 135,
      kcal: 310,
      protein: 16,
      carbs: 42,
      fat: 9,
      fibre: 11,
      sodium: 460,
      time: 30,
      description: "Red lentils simmered with turmeric, cumin and sweet carrot, finished with lemon and coriander. Golden, gentle and deeply comforting.",
      ingredients: ["Red lentils", "Carrot", "Onion", "Turmeric", "Cumin", "Vegetable stock", "Lemon", "Coriander"],
      allergens: []
    },
    {
      id: "m06",
      name: "Avocado Sourdough",
      category: "breakfast",
      diets: ["vegetarian"],
      image: "assets/images/food/meal-06.webp",
      price: 155,
      kcal: 420,
      protein: 15,
      carbs: 44,
      fat: 22,
      fibre: 8,
      sodium: 480,
      time: 12,
      description: "Sourdough, smashed avocado and a soft poached egg with chilli and lemon. Simple food, made carefully.",
      ingredients: ["Sourdough", "Avocado", "Poached egg", "Rocket", "Lemon", "Chilli flakes", "Pumpkin seeds"],
      allergens: ["gluten", "eggs"]
    },
    {
      id: "m07",
      name: "Overnight Date Oats",
      category: "breakfast",
      diets: ["vegan", "dairy-free"],
      image: "assets/images/food/meal-07.webp",
      price: 120,
      kcal: 350,
      protein: 12,
      carbs: 52,
      fat: 11,
      fibre: 9,
      sodium: 120,
      time: 10,
      description: "Oats soaked overnight with Medjool dates, chia and cinnamon, topped with banana and walnuts. Ready in the fridge before the morning rush.",
      ingredients: ["Rolled oats", "Oat drink", "Medjool dates", "Chia seeds", "Banana", "Cinnamon", "Vanilla", "Chopped walnuts"],
      allergens: ["nuts"],
      badge: "New",
      featured: true
    },
    {
      id: "m08",
      name: "Date & Tahini Smoothie",
      category: "drinks",
      diets: ["vegan", "gluten-free", "dairy-free"],
      image: "assets/images/food/meal-08.webp",
      price: 95,
      kcal: 280,
      protein: 8,
      carbs: 38,
      fat: 12,
      fibre: 6,
      sodium: 90,
      time: 10,
      description: "Banana, dates and tahini blended with oat drink and a pinch of cinnamon. Creamy, naturally sweet and ready to drink.",
      ingredients: ["Banana", "Medjool dates", "Tahini", "Oat drink", "Cinnamon", "Vanilla", "Ice"],
      allergens: ["sesame"]
    },
    {
      id: "m09",
      name: "Harissa Roast Veg Pasta",
      category: "mains",
      diets: ["vegan"],
      image: "assets/images/food/meal-09.webp",
      price: 195,
      kcal: 540,
      protein: 17,
      carbs: 72,
      fat: 20,
      fibre: 10,
      sodium: 520,
      time: 28,
      description: "Pasta folded through roasted courgette, peppers and tomatoes with harissa and chickpeas. Warm heat, soft herbs and a little olive oil at the end.",
      ingredients: ["Pasta", "Courgette", "Roasted peppers", "Cherry tomatoes", "Harissa", "Chickpeas", "Basil", "Olive oil"],
      allergens: ["gluten"]
    },
    {
      id: "m10",
      name: "Falafel Power Wrap",
      category: "wraps",
      diets: ["vegan", "dairy-free"],
      image: "assets/images/food/meal-10.webp",
      price: 145,
      kcal: 480,
      protein: 19,
      carbs: 56,
      fat: 19,
      fibre: 10,
      sodium: 560,
      time: 18,
      description: "Baked falafel and hummus in a wholemeal wrap with cabbage, tomato, pickled onion and tahini lemon sauce. A handheld lunch with real staying power.",
      ingredients: ["Wholemeal wrap", "Baked falafel", "Hummus", "Shredded cabbage", "Tomato", "Pickled onion", "Tahini lemon sauce"],
      allergens: ["gluten", "sesame"]
    },
    {
      id: "m11",
      name: "Beet & Labneh Toast",
      category: "breakfast",
      diets: ["vegetarian"],
      image: "assets/images/food/meal-11.webp",
      price: 150,
      kcal: 390,
      protein: 16,
      carbs: 40,
      fat: 18,
      fibre: 6,
      sodium: 420,
      time: 12,
      description: "Toasted sourdough with labneh, roasted beetroot and a soft boiled egg, finished with za'atar and dill. Earthy, tangy and bright.",
      ingredients: ["Sourdough", "Labneh", "Roasted beetroot", "Soft boiled egg", "Za'atar", "Dill", "Lemon zest", "Chopped walnuts"],
      allergens: ["gluten", "dairy", "eggs", "nuts"]
    },
    {
      id: "m12",
      name: "Dark Chocolate & Date Bites",
      category: "snacks",
      diets: ["vegan", "gluten-free"],
      image: "assets/images/food/meal-12.webp",
      price: 75,
      kcal: 210,
      protein: 5,
      carbs: 26,
      fat: 11,
      fibre: 4,
      sodium: 45,
      time: 15,
      description: "Two-bite squares of Medjool dates, almonds and dark chocolate with a pinch of sea salt. Small, rich and made for an afternoon pause.",
      ingredients: ["Medjool dates", "Almonds", "Dark chocolate 70 percent", "Cocoa powder", "Vanilla", "Sea salt"],
      allergens: ["nuts"]
    },
    {
      id: "m13",
      name: "Grilled Halloumi Bowl",
      category: "bowls",
      diets: ["vegetarian", "high-protein", "gluten-free"],
      image: "assets/images/food/meal-13.webp",
      price: 210,
      kcal: 560,
      protein: 28,
      carbs: 45,
      fat: 28,
      fibre: 9,
      sodium: 780,
      time: 22,
      description: "Golden halloumi over quinoa with roasted squash, spinach and tomatoes, dressed with lemon and herbs. Salty, sweet and wonderfully textural.",
      ingredients: ["Halloumi", "Quinoa", "Roasted squash", "Baby spinach", "Cherry tomatoes", "Lemon", "Herb oil"],
      allergens: ["dairy"],
      badge: "Seasonal",
      featured: true
    },
    {
      id: "m14",
      name: "Citrus Chicken Salad",
      category: "salads",
      diets: ["high-protein", "gluten-free", "dairy-free"],
      image: "assets/images/food/meal-14.webp",
      price: 195,
      kcal: 430,
      protein: 38,
      carbs: 28,
      fat: 18,
      fibre: 5,
      sodium: 480,
      time: 20,
      description: "Grilled chicken with orange, fennel and avocado over crisp leaves. Fresh and zingy, with enough protein to carry the afternoon.",
      ingredients: ["Grilled chicken breast", "Orange segments", "Fennel", "Cos lettuce", "Avocado", "Fresh herbs", "Citrus dressing"],
      allergens: []
    },
    {
      id: "m15",
      name: "Roasted Tomato Soup",
      category: "soups",
      diets: ["vegetarian", "gluten-free"],
      image: "assets/images/food/meal-15.webp",
      price: 125,
      kcal: 260,
      protein: 9,
      carbs: 32,
      fat: 11,
      fibre: 6,
      sodium: 520,
      time: 30,
      description: "Tomatoes and peppers roasted until sweet, blended with garlic and basil and finished with a spoon of yoghurt. Comfort in a bowl.",
      ingredients: ["Tomatoes", "Red pepper", "Onion", "Garlic", "Vegetable stock", "Basil", "Greek yoghurt"],
      allergens: ["dairy"]
    },
    {
      id: "m16",
      name: "Za'atar Egg Flatbread",
      category: "breakfast",
      diets: ["vegetarian"],
      image: "assets/images/food/meal-16.webp",
      price: 140,
      kcal: 460,
      protein: 21,
      carbs: 48,
      fat: 20,
      fibre: 5,
      sodium: 560,
      time: 15,
      description: "A warm flatbread with scrambled eggs, feta, tomato and cucumber, dusted with za'atar. A slow morning, folded into something portable.",
      ingredients: ["Flatbread", "Eggs", "Feta", "Tomato", "Cucumber", "Za'atar", "Mint"],
      allergens: ["gluten", "eggs", "dairy"]
    }
  ],
  recipes: [
    {
      id: "r01",
      name: "Harissa Honey Salmon",
      category: "mains",
      tags: ["high-protein", "gluten-free"],
      image: "assets/images/food/meal-03.webp",
      time: 25,
      servings: 2,
      kcal: 480,
      protein: 38,
      carbs: 28,
      fat: 24,
      description: "Salmon in a harissa and honey glaze with green beans and lemon. Sweet heat, crisp skin and a pan sauce worth mopping up.",
      ingredients: [
        { qty: "2", item: "salmon fillets (150 g each)" },
        { qty: "1 tbsp", item: "harissa paste" },
        { qty: "1 tbsp", item: "honey" },
        { qty: "1", item: "lime, juiced" },
        { qty: "1 clove", item: "garlic, grated" },
        { qty: "1 tsp", item: "ground cumin" },
        { qty: "200 g", item: "green beans, trimmed" },
        { qty: "1 tbsp", item: "olive oil" },
        { qty: "2 tbsp", item: "chopped coriander" },
        { qty: "1 pinch", item: "sea salt" }
      ],
      steps: [
        "Whisk the harissa, honey, lime juice, garlic, cumin and salt in a shallow dish.",
        "Add the salmon and turn to coat. Rest for 10 minutes while you heat the oven to 200°C.",
        "Sear the salmon skin side down in hot olive oil for 4 minutes without moving it.",
        "Flip, brush with the remaining glaze and finish in the oven for 5 to 6 minutes.",
        "Blister the green beans in the same pan, then serve the salmon over them with coriander and lime wedges."
      ],
      tip: "Bring the salmon to room temperature for 15 minutes before cooking. It seasons more evenly and the skin crisps better."
    },
    {
      id: "r02",
      name: "Golden Lentil Soup",
      category: "soups",
      tags: ["vegan", "gluten-free"],
      image: "assets/images/food/meal-05.webp",
      time: 30,
      servings: 4,
      kcal: 310,
      protein: 16,
      carbs: 42,
      fat: 9,
      description: "A sunny pot of red lentils, carrot and turmeric with lemon at the end. It keeps well, freezes beautifully and feeds a crowd without fuss.",
      ingredients: [
        { qty: "300 g", item: "red lentils, rinsed" },
        { qty: "1", item: "onion, finely chopped" },
        { qty: "2", item: "carrots, diced" },
        { qty: "2 sticks", item: "celery, diced" },
        { qty: "1 tbsp", item: "olive oil" },
        { qty: "2 tsp", item: "ground turmeric" },
        { qty: "1 tsp", item: "ground cumin" },
        { qty: "1 litre", item: "vegetable stock" },
        { qty: "1", item: "lemon, juiced" },
        { qty: "2 tbsp", item: "chopped coriander" }
      ],
      steps: [
        "Soften the onion, carrot and celery in olive oil over medium heat for 6 to 8 minutes.",
        "Stir in the turmeric and cumin for 30 seconds until the oil turns golden.",
        "Add the lentils and stock, bring to a gentle simmer and cook for 18 to 20 minutes.",
        "Blend roughly half the soup, leaving the rest chunky, then stir it back together.",
        "Finish with lemon juice and salt, and serve with coriander on top."
      ],
      tip: "Leave some lentils unblended. The texture stays spoonable and the soup feels more substantial."
    },
    {
      id: "r03",
      name: "Overnight Date Oats",
      category: "breakfast",
      tags: ["vegan", "dairy-free"],
      image: "assets/images/food/meal-07.webp",
      time: 10,
      servings: 2,
      kcal: 350,
      protein: 12,
      carbs: 52,
      fat: 11,
      description: "Oats and chia soaked overnight with chopped Medjool dates and cinnamon, then topped with banana and walnuts. Ten minutes tonight, breakfast handled tomorrow.",
      ingredients: [
        { qty: "160 g", item: "rolled oats" },
        { qty: "400 ml", item: "oat drink" },
        { qty: "6", item: "Medjool dates, pitted and chopped" },
        { qty: "2 tbsp", item: "chia seeds" },
        { qty: "1", item: "banana, sliced" },
        { qty: "1 tsp", item: "ground cinnamon" },
        { qty: "1 tsp", item: "vanilla extract" },
        { qty: "40 g", item: "chopped walnuts" }
      ],
      steps: [
        "Stir the oats, oat drink, chia, dates, cinnamon and vanilla together in a bowl or jar.",
        "Cover and chill overnight, or for at least 4 hours.",
        "Stir well in the morning and loosen with a splash of oat drink if needed.",
        "Top with banana slices and walnuts, then eat cold or warmed gently."
      ],
      tip: "Make two jars on Sunday evening. They keep in the fridge for up to three days and save weekday mornings."
    },
    {
      id: "r04",
      name: "Freekeh Chicken Bowl",
      category: "bowls",
      tags: ["high-protein"],
      image: "assets/images/food/meal-04.webp",
      time: 30,
      servings: 2,
      kcal: 570,
      protein: 46,
      carbs: 52,
      fat: 20,
      description: "Smoky freekeh with charred, paprika-rubbed chicken, tomatoes, cucumber and garlicky yoghurt. A bowl with bite at every layer.",
      ingredients: [
        { qty: "300 g", item: "freekeh, rinsed" },
        { qty: "2", item: "chicken breasts (about 170 g each)" },
        { qty: "1 tbsp", item: "olive oil" },
        { qty: "1 tsp", item: "smoked paprika" },
        { qty: "1", item: "lemon, juiced" },
        { qty: "200 g", item: "cherry tomatoes, halved" },
        { qty: "1", item: "cucumber, diced" },
        { qty: "150 g", item: "Greek yoghurt" },
        { qty: "1 clove", item: "garlic, grated" },
        { qty: "50 g", item: "parsley leaves, roughly chopped" }
      ],
      steps: [
        "Simmer the freekeh in salted water for 20 minutes, then drain and season with lemon juice.",
        "Rub the chicken with olive oil, paprika and salt. Sear in a hot pan for 6 minutes per side.",
        "Rest the chicken for 5 minutes, then slice it thickly.",
        "Stir the garlic and a pinch of salt into the yoghurt.",
        "Bowl the freekeh, chicken, tomatoes and cucumber together, then spoon over the yoghurt and parsley."
      ],
      tip: "Freekeh loves resting in its cooking water with the lid on. Five minutes off the heat makes it tender rather than chewy."
    },
    {
      id: "r05",
      name: "Tahini Roast Cauliflower",
      category: "mains",
      tags: ["vegan", "gluten-free"],
      image: "assets/images/food/meal-02.webp",
      time: 35,
      servings: 3,
      kcal: 340,
      protein: 11,
      carbs: 32,
      fat: 19,
      description: "Cauliflower roasted in spiced tahini sauce with chickpeas, served over spinach with lemon. Crisp edges, creamy centre, no heavy feeling afterwards.",
      ingredients: [
        { qty: "1", item: "cauliflower (about 900 g), cut into florets" },
        { qty: "3 tbsp", item: "tahini" },
        { qty: "1 tbsp", item: "olive oil" },
        { qty: "1 tsp", item: "ground cumin" },
        { qty: "1 tsp", item: "smoked paprika" },
        { qty: "1", item: "lemon, juiced" },
        { qty: "1 tsp", item: "maple syrup" },
        { qty: "200 g", item: "chickpeas, drained" },
        { qty: "100 g", item: "baby spinach" },
        { qty: "2 tbsp", item: "chopped parsley" },
        { qty: "1 pinch", item: "sea salt" }
      ],
      steps: [
        "Heat the oven to 220°C and line a large tray.",
        "Whisk half the tahini with olive oil, cumin, paprika, maple syrup, salt and 2 tablespoons of water.",
        "Toss the cauliflower and chickpeas in the sauce and spread them out in a single layer.",
        "Roast for 22 to 25 minutes, turning once, until deeply golden at the edges.",
        "Whisk the remaining tahini with lemon juice and a little water. Serve the cauliflower over spinach with the sauce and parsley."
      ],
      tip: "Crowded trays steam instead of roast. Use two trays if the florets are touching."
    },
    {
      id: "r06",
      name: "Falafel Power Wraps",
      category: "wraps",
      tags: ["vegan", "dairy-free"],
      image: "assets/images/food/meal-10.webp",
      time: 20,
      servings: 2,
      kcal: 470,
      protein: 19,
      carbs: 56,
      fat: 19,
      description: "Crisp falafel, hummus, crunchy cabbage and pickled onion in a warm wholemeal wrap with tahini lemon sauce. Lunch that travels well.",
      ingredients: [
        { qty: "8", item: "falafel, baked or quickly fried" },
        { qty: "2", item: "large wholemeal wraps" },
        { qty: "150 g", item: "hummus" },
        { qty: "1", item: "tomato, sliced" },
        { qty: "100 g", item: "shredded cabbage" },
        { qty: "1 small", item: "red onion, finely sliced" },
        { qty: "2 tbsp", item: "tahini" },
        { qty: "1", item: "lemon, juiced" },
        { qty: "2 tbsp", item: "chopped mint" }
      ],
      steps: [
        "Warm the falafel in a dry pan or oven until crisp at the edges.",
        "Whisk the tahini, lemon juice, salt and 3 tablespoons of water into a pourable sauce.",
        "Spread hummus over each wrap, then add cabbage, tomato, onion and falafel.",
        "Drizzle with tahini sauce and mint, fold in the sides and roll tightly.",
        "Toast seam side down in a dry pan for 1 minute to seal, then halve diagonally."
      ],
      tip: "Dry the tomato slices on kitchen paper. A drier filling keeps the wrap crisp instead of soggy."
    },
    {
      id: "r07",
      name: "Watermelon & Feta Salad",
      category: "salads",
      tags: ["vegetarian", "gluten-free"],
      image: "assets/images/food/meal-14.webp",
      time: 15,
      servings: 4,
      kcal: 240,
      protein: 8,
      carbs: 22,
      fat: 13,
      description: "Cold watermelon, salty feta, cucumber and mint with lime and olive oil. The kind of salad Cairo summers ask for.",
      ingredients: [
        { qty: "600 g", item: "watermelon, cut into cubes" },
        { qty: "150 g", item: "feta, crumbled" },
        { qty: "1 small", item: "red onion, finely sliced" },
        { qty: "200 g", item: "cucumber, half moons" },
        { qty: "2 tbsp", item: "olive oil" },
        { qty: "1", item: "lime, juiced" },
        { qty: "2 tbsp", item: "torn mint leaves" },
        { qty: "1 tsp", item: "nigella seeds" }
      ],
      steps: [
        "Chill the watermelon cubes for at least 30 minutes.",
        "Soak the onion in cold water for 10 minutes, then drain and pat dry.",
        "Toss the watermelon and cucumber with lime juice, olive oil and a pinch of salt.",
        "Fold in the onion and mint, scatter over the feta and nigella seeds, and serve cold."
      ],
      tip: "Salt the watermelon lightly and rest it for 5 minutes. The flavour comes forward and the juices make their own dressing."
    },
    {
      id: "r08",
      name: "Dark Chocolate Date Bites",
      category: "snacks",
      tags: ["vegan", "gluten-free"],
      image: "assets/images/food/meal-12.webp",
      time: 15,
      servings: 8,
      kcal: 220,
      protein: 5,
      carbs: 26,
      fat: 11,
      description: "No-bake bites of Medjool dates, almonds and cocoa dipped in dark chocolate. Fifteen minutes of mixing, then the fridge does the rest.",
      ingredients: [
        { qty: "200 g", item: "Medjool dates, pitted" },
        { qty: "100 g", item: "almonds" },
        { qty: "30 g", item: "cocoa powder, plus extra for rolling" },
        { qty: "80 g", item: "dark chocolate (70 percent), melted" },
        { qty: "1 tbsp", item: "tahini" },
        { qty: "1 tsp", item: "vanilla extract" },
        { qty: "1 pinch", item: "sea salt" },
        { qty: "1 tbsp", item: "cocoa powder, for rolling" }
      ],
      steps: [
        "Blitz the almonds to a coarse crumb and set aside 2 tablespoons for topping.",
        "Blend the dates, cocoa, tahini, vanilla and salt until the mixture clumps together.",
        "Fold in most of the almonds, roll into 16 small balls and chill for 20 minutes.",
        "Dip each ball in melted dark chocolate, place on a lined tray and sprinkle with the reserved almonds.",
        "Chill for 30 minutes until set. Store in the fridge for up to a week."
      ],
      tip: "If the date mixture feels dry, add a teaspoon of water at a time. It should press together without sticking to your hands."
    },
    {
      id: "r09",
      name: "Labneh & Za'atar Toast",
      category: "breakfast",
      tags: ["vegetarian"],
      image: "assets/images/food/meal-11.webp",
      time: 12,
      servings: 2,
      kcal: 390,
      protein: 16,
      carbs: 40,
      fat: 18,
      description: "Thick toast with tangy labneh, tomato, cucumber and za'atar. A breakfast or light lunch that takes twelve minutes and tastes like a slow morning.",
      ingredients: [
        { qty: "200 g", item: "labneh" },
        { qty: "2 slices", item: "sourdough bread, thickly cut" },
        { qty: "1 tbsp", item: "za'atar" },
        { qty: "1", item: "tomato, sliced" },
        { qty: "1 small", item: "cucumber, sliced" },
        { qty: "1 tbsp", item: "olive oil" },
        { qty: "1 tsp", item: "lemon zest" },
        { qty: "2 tbsp", item: "torn mint leaves" }
      ],
      steps: [
        "Toast the sourdough until deeply golden and crisp at the edges.",
        "Spread each slice generously with labneh.",
        "Layer over the tomato and cucumber, then season with salt and lemon zest.",
        "Finish with za'atar, olive oil and mint, and eat straight away."
      ],
      tip: "Salt the tomato slices and rest them for 5 minutes. They release flavour into the labneh instead of sitting on top."
    },
    {
      id: "r10",
      name: "Green Goddess Dressing",
      category: "snacks",
      tags: ["vegan", "gluten-free"],
      image: "assets/images/food/meal-02.webp",
      time: 10,
      servings: 6,
      kcal: 95,
      protein: 2,
      carbs: 4,
      fat: 8,
      description: "A bright, herby dressing with avocado, tahini and lemon. Spoon it over salads, grains, roasted vegetables or warm falafel.",
      ingredients: [
        { qty: "150 g", item: "plant-based yoghurt" },
        { qty: "1", item: "ripe avocado" },
        { qty: "20 g", item: "parsley leaves" },
        { qty: "10 g", item: "mint leaves" },
        { qty: "1 tbsp", item: "tahini" },
        { qty: "2 tbsp", item: "olive oil" },
        { qty: "1", item: "lemon, juiced" },
        { qty: "1 small clove", item: "garlic" },
        { qty: "1 pinch", item: "sea salt" }
      ],
      steps: [
        "Blend the avocado, herbs, garlic, lemon juice, tahini and salt until smooth.",
        "Whisk in the yoghurt and olive oil, then loosen with water a spoonful at a time.",
        "Taste and adjust lemon and salt. It should be bright first, then creamy.",
        "Chill for 30 minutes before serving. Keep refrigerated and use within 3 days."
      ],
      tip: "Blend the herbs with lemon juice first. The acid helps the colour stay green and stops the avocado browning."
    }
  ],
  articles: [
    {
      id: "a01",
      title: "The plate is a pattern, not a rule",
      category: "Nutrition",
      excerpt: "A balanced plate is less about getting every meal exactly right and more about the pattern across the week. Here is how our kitchen builds meals with room for real life.",
      readTime: 6,
      date: "2026-11-18",
      image: "assets/images/journal/article-01.webp",
      author: "Karim Hassan",
      featured: true,
      body: [
        { type: "p", text: "Most of us do not eat one meal in isolation. We eat across a week of commutes, deadlines, family dinners and the occasional slice of cake at a birthday. Judging a single plate against a perfect standard misses how food actually works in a life." },
        { type: "h", text: "Start with structure, not restriction" },
        { type: "p", text: "At Verdant we build a plate around a few steady anchors. There is a protein source that keeps you satisfied, a generous handful of vegetables or salad, a grain or starchy vegetable for energy, and fats used with intention. The proportions shift with hunger, training and taste." },
        { type: "list", items: ["Choose a protein anchor you genuinely enjoy, from lentils and eggs to chicken or fish.", "Add plants in more than one colour where you can. Variety does quiet nutritional work.", "Include a satisfying base, such as rice, freekeh, bread or potatoes.", "Finish with acid and herbs. Lemon, vinegar and fresh herbs change how a meal tastes and how full it feels."] },
        { type: "quote", text: "We do not ask people to eat perfectly. We ask what the week looks like when it is mostly looked after.", cite: "Nour El-Sayed, founder and head chef" },
        { type: "h", text: "Texture does quiet work" },
        { type: "p", text: "Crunch, creaminess, warmth and something fresh keep a balanced meal from feeling like a compromise. A bowl with roasted vegetables, a soft grain, something pickled and a tahini sauce rarely needs character added afterwards. It already has it." },
        { type: "p", text: "Try looking at the last three days rather than the last meal. If protein, fibre and plants showed up most of the time, the pattern is sound. The next plate can simply be the next good decision." }
      ]
    },
    {
      id: "a02",
      title: "Why seasonal food tastes better",
      category: "Sustainability",
      excerpt: "Tomatoes picked in season, herbs cut the same morning and fruit allowed to ripen properly. Seasonal food is not a trend in our kitchen. It is the shortest route to flavour.",
      readTime: 5,
      date: "2026-10-07",
      image: "assets/images/journal/article-02.webp",
      author: "Salma Fathy",
      body: [
        { type: "p", text: "Walk into a market at the end of tomato season and the difference is obvious before you taste anything. The colour deepens, the smell turns sweet and heavy, and the fruit gives slightly when you press it. Flavour follows ripeness very closely." },
        { type: "h", text: "Ripeness is flavour" },
        { type: "p", text: "Produce picked early and shipped a long way often has to be chosen for travel rather than taste. Seasonal food, grown closer to the kitchen, can stay on the plant longer. Sugars develop, acids settle and delicate aromatics survive the journey." },
        { type: "list", items: ["Peak colour and a strong, natural smell.", "Availability in good quantity at local markets.", "A price that drops when the harvest is plentiful.", "A shorter trip from farm to plate."] },
        { type: "quote", text: "When an ingredient is in season, we need to do less to it. The work moves from fixing flavour to getting out of its way.", cite: "Salma Fathy, head of sourcing" },
        { type: "h", text: "Shorter journeys, fuller plates" },
        { type: "p", text: "Our partner farms sit across the Nile Delta and along the valley roads into Cairo. Buying with the seasons means menus change through the year, which keeps cooking interesting for the kitchen and eating interesting for everyone else." },
        { type: "p", text: "If you cook at home, one simple habit helps. Buy one seasonal ingredient each week and build a meal around it. Let the market decide, and dinner usually gets better, not harder." }
      ]
    },
    {
      id: "a03",
      title: "Protein, without the noise",
      category: "Nutrition",
      excerpt: "Protein matters, and most of us get more of it than the loudest headlines suggest. A calmer look at how much you may need, and the everyday foods that add up.",
      readTime: 6,
      date: "2026-11-02",
      image: "assets/images/journal/article-03.webp",
      author: "Karim Hassan",
      body: [
        { type: "p", text: "Protein powder adverts, giant supplement tubs and meal labels shouting about grams can make a normal diet seem inadequate. For most people eating regular meals, protein arrives quietly and consistently through the day." },
        { type: "h", text: "Aim for a workable range" },
        { type: "p", text: "Needs vary with body size, activity, age and health goals. Many adults fall somewhere around 1.2 to 1.6 grams per kilogram of body weight on active days, while others need less. Treat any number as a starting point for a conversation, not a verdict on a meal." },
        { type: "list", items: ["Lentils, chickpeas and beans for plant-based anchors.", "Eggs, labneh and yoghurt at breakfast.", "Chicken, fish and halloumi in mains.", "Tahini, hummus and edamame tucked into salads and wraps."] },
        { type: "quote", text: "The most reliable protein plan is the one made of foods you will happily eat again next week.", cite: "Karim Hassan, nutrition lead" },
        { type: "h", text: "Spread it through the day" },
        { type: "p", text: "A protein-rich breakfast makes the rest of the day easier to balance. Eggs on sourdough, oats with chia and walnuts, or labneh on toast all do more steady work than most of us expect." },
        { type: "p", text: "Use calculators, including ours on the nutrition page, as guides rather than rules. If you are training hard, recovering from illness or managing a medical condition, personal advice is worth seeking." }
      ]
    },
    {
      id: "a04",
      title: "The 20-minute rule for weeknight cooking",
      category: "Habits",
      excerpt: "Weeknight cooking fails on decision-making more often than on recipes. A simple 20-minute framework keeps dinner calm, repeatable and genuinely good.",
      readTime: 4,
      date: "2026-09-24",
      image: "assets/images/journal/article-04.webp",
      author: "Nour El-Sayed",
      body: [
        { type: "p", text: "By the time most of us start thinking about dinner, we are tired, hungry and negotiating with an empty fridge. Recipes that need twenty ingredients were never going to win that argument." },
        { type: "h", text: "Decide the pattern before you are hungry" },
        { type: "p", text: "The 20-minute rule is a pattern, not a timer. One protein, one fast base, one vegetable and one sauce you can make with your eyes half closed. When those parts are decided in advance, cooking becomes assembly." },
        { type: "list", items: ["Eggs, chicken strips, tinned fish or chickpeas as the protein.", "Microwave rice, quick pasta, freekeh or warm flatbread as the base.", "Frozen peas, cherry tomatoes, spinach or cucumber for freshness.", "Tahini with lemon, yoghurt with herbs, or harissa with olive oil as the sauce."] },
        { type: "quote", text: "A weeknight recipe should respect the evening you are actually having, not the evening you wish you were having.", cite: "Nour El-Sayed, founder and head chef" },
        { type: "h", text: "Keep a short bench" },
        { type: "p", text: "Most weeknight successes come from a small bench of reliable ingredients rather than a large repertoire. Keep six sauces, grains and proteins in rotation, and combine them in different orders through the month." },
        { type: "p", text: "Treat 20 minutes as permission, not a deadline. Some nights dinner takes twelve minutes. Some nights it takes half an hour and a glass of something cold. The rule is still working." }
      ]
    },
    {
      id: "a05",
      title: "What we mean by 'balanced'",
      category: "Nutrition",
      excerpt: "Balanced is one of the most used words in food, so we owe you a definition. At Verdant it means enough protein, fibre, plants and energy, with flavour doing the persuading.",
      readTime: 5,
      date: "2026-08-19",
      image: "assets/images/journal/article-05.webp",
      author: "Karim Hassan",
      body: [
        { type: "p", text: "Balanced gets attached to everything from snack bars to salads, usually without anyone saying what is being balanced against what. We use the word to describe a meal that covers its bases and still feels like food you would choose." },
        { type: "h", text: "Four things we look for" },
        { type: "p", text: "Every main meal in our kitchen is checked for a protein anchor, fibre from plants and whole grains, a meaningful portion of vegetables, and enough total energy to be a meal rather than a snack." },
        { type: "list", items: ["Protein from plants, dairy, eggs, chicken or fish.", "Fibre from lentils, vegetables, fruit, seeds and whole grains.", "Fats that carry flavour and satisfaction, such as olive oil, tahini and avocado.", "Carbohydrates for energy, matched to how active the day is."] },
        { type: "quote", text: "Balance is not a perfect ratio on one plate. It is a pattern you can keep, across a week, without thinking about food all day.", cite: "Karim Hassan, nutrition lead" },
        { type: "h", text: "Balance across the week" },
        { type: "p", text: "That is why the meal planner exists. One lunch can be lighter and another more substantial. Across several days, the matters that count tend to even out when the options are sound." },
        { type: "p", text: "Numbers help, which is why every meal on our menu shows calories and macros openly. Use them as information, not as a grade. If a meal leaves you satisfied and well fuelled, it is doing its job." }
      ]
    },
    {
      id: "a06",
      title: "Inside our zero-waste kitchen",
      category: "Sustainability",
      excerpt: "Stocks from vegetable trimmings, croutons from yesterday's bread and compost for what remains. A look at how our Maadi kitchen turns leftovers into tomorrow's menu.",
      readTime: 6,
      date: "2026-12-01",
      image: "assets/images/journal/article-06.webp",
      author: "Omar Adel",
      body: [
        { type: "p", text: "A professional kitchen produces trimmings every hour. Peelings, herb stems, stale bread and citrus rinds look like waste until someone designs a system for them. Ours starts with measuring, because unmeasured waste is invisible waste." },
        { type: "h", text: "What gets reused first" },
        { type: "p", text: "Vegetable ends go into stock, herb stems into oils and pestos, and bread that is a day old becomes crumbs or croutons for soups. Citrus peel is zested for dressings long before the juice is squeezed." },
        { type: "list", items: ["Vegetable trimmings become stocks and soup bases.", "Day-old bread becomes crumbs, croutons and flatbread toppings.", "Herb stems and soft herbs become oils, pestos and dressings.", "Coffee grounds and peelings go to our compost partners."] },
        { type: "quote", text: "Zero waste is not a claim we make once. It is a set of small decisions the kitchen makes, correctly, many times a day.", cite: "Omar Adel, operations" },
        { type: "h", text: "Packaging and what is left over" },
        { type: "p", text: "Ingredients arrive in reusable kitchen containers where suppliers allow it, and our meals leave in fibre packaging with no single-use plastic. Surplus cooked food is portioned for staff meals first, then shared through local channels where appropriate." },
        { type: "p", text: "We are not perfect at this, and we would rather publish what we measure than perform certainty. Each month the kitchen reviews what was wasted, why, and which menu change would prevent most of it next time." }
      ]
    }
  ],
  testimonials: [
    {
      quote: "The Harvest Bowl is my standing Tuesday lunch. I built it into my planner once and now the week mostly organises itself.",
      name: "Layla Mansour",
      area: "Maadi",
      rating: 5
    },
    {
      quote: "I can see the protein and calories on the Miso Salmon before I order, and it still tastes like something a chef made with care.",
      name: "Karim Nagi",
      area: "Zamalek",
      rating: 5
    },
    {
      quote: "My planner needed a dairy-free week in November. I swapped three meals in minutes, and every replacement still felt like proper food.",
      name: "Nourhan Ali",
      area: "New Cairo",
      rating: 4.5
    },
    {
      quote: "We order the Golden Lentil Soup and falafel wraps for the family on busy nights. Delivery is on time and the kids ask for the wraps by name.",
      name: "Youssef Samir",
      area: "Sheikh Zayed",
      rating: 5
    }
  ],
  team: [
    {
      name: "Nour El-Sayed",
      role: "Founder & Head Chef",
      bio: "Nour founded Verdant in Maadi and still tastes every new menu before it reaches the pass.",
      image: "assets/images/team/nour.webp"
    },
    {
      name: "Karim Hassan",
      role: "Nutrition Lead",
      bio: "Karim checks every recipe for a useful balance of protein, fibre and energy, then cooks it at home to make sure the numbers also work in a real kitchen.",
      image: "assets/images/team/karim.webp"
    },
    {
      name: "Salma Fathy",
      role: "Head of Sourcing",
      bio: "Salma works directly with fourteen local farms to plan menus around the Egyptian seasons.",
      image: "assets/images/team/salma.webp"
    },
    {
      name: "Omar Adel",
      role: "Operations",
      bio: "Omar runs the kitchen schedule, delivery slots and our zero-waste system from morning prep to last order.",
      image: "assets/images/team/omar.webp"
    }
  ],
  faqs: [
    {
      q: "Where do you deliver, and when?",
      a: "We deliver to Maadi, Zamalek, New Cairo and Sheikh Zayed in three daily slots, 12:00 to 15:00, 15:00 to 18:00 and 18:00 to 21:00. Delivery is EGP 35 and free on orders over EGP 500, so a weekly family order usually qualifies on its own."
    },
    {
      q: "Can I change or pause my meal plan?",
      a: "Yes. You can swap individual meals or pause a week from your planner up to 22:00 on the day before delivery. There is no lock-in and no fee for changing your mind, as long as the kitchen has not started cooking."
    },
    {
      q: "How do I order safely with an allergy?",
      a: "Every meal lists its allergens on the menu and in the detail view, including gluten, dairy, eggs, fish, sesame, nuts and soy. Our kitchen handles all of these ingredients, so if you have a severe allergy please contact us before ordering and we will talk through the safest options honestly."
    },
    {
      q: "What packaging do you use?",
      a: "Meals arrive in recyclable fibre packaging with no single-use plastic. Bowls and containers are designed to go into household recycling, and our kitchen receives ingredients in reusable containers wherever suppliers allow it."
    },
    {
      q: "How does a subscription work?",
      a: "Build a week in the planner, choose your delivery days and we cook and deliver on that rhythm. You can pause for a holiday, swap meals for a diet-free week, or cancel entirely from your account without calling anyone."
    },
    {
      q: "How can I pay?",
      a: "We accept cash on delivery and debit and credit cards at checkout. Your order summary always shows the subtotal, delivery fee and any promo discount before you confirm, so there are no surprises at the door."
    },
    {
      q: "Can I gift meals or a meal plan?",
      a: "Yes. Order meals to a friend's address in any of our delivery zones, or contact us about a gifted plan with an agreed number of meals per week. Add a delivery note at checkout and we will include it with the order."
    },
    {
      q: "Do you cater for offices and events?",
      a: "We prepare regular office lunches and small events across our delivery zones. Tell us the headcount, budget per person and any dietary needs at hello@verdant.eg, and we will reply within one working day with menu options."
    }
  ],
  values: [
    {
      icon: "leaf",
      title: "Seasonal first",
      text: "We plan menus around what Egyptian farms are harvesting well, so ingredients arrive ripe, nearby and full of flavour."
    },
    {
      icon: "shield",
      title: "Radical transparency",
      text: "Calories, macros, allergens, sourcing and prices are shown plainly on every meal. No fine print, no hidden extras."
    },
    {
      icon: "heart",
      title: "Fair to farmers",
      text: "We agree seasonal prices in advance and order steadily through the year, giving partner farms income they can plan around."
    },
    {
      icon: "recycle",
      title: "Waste nothing",
      text: "Trimmings become stocks, stale bread becomes croutons and the rest goes to compost. Our packaging contains no single-use plastic."
    }
  ],
  timeline: [
    {
      year: 2019,
      title: "A kitchen table idea",
      text: "Nour starts cooking weekly lunches for neighbours in Maadi from a home kitchen and a borrowed freezer."
    },
    {
      year: 2021,
      title: "Our first kitchen",
      text: "Verdant opens its first professional kitchen on Road 9 in Maadi and serves its first hundred meals a week."
    },
    {
      year: 2023,
      title: "5,000 meals served",
      text: "The planner launches, and regular weekly ordering becomes the heart of how Cairo customers eat with us."
    },
    {
      year: 2025,
      title: "Zero-waste packaging",
      text: "We remove single-use plastic from every order and set up compost partnerships for kitchen scraps."
    },
    {
      year: 2026,
      title: "Four delivery zones",
      text: "Fourteen partner farms now supply the kitchen, delivering daily to Maadi, Zamalek, New Cairo and Sheikh Zayed."
    }
  ],
  stats: [
    { value: "12,000+", label: "meals served" },
    { value: "14", label: "local farms" },
    { value: "92%", label: "plant-forward menu" },
    { value: "0", label: "single-use plastic" }
  ],
  promos: {
    ROOTED20: { type: "percent", value: 20, min: 200, label: "20% off your first order" },
    WEEKLY10: { type: "percent", value: 10, min: 0, label: "10% off weekly orders" },
    FREEDEL: { type: "delivery", value: 100, min: 0, label: "Free delivery" }
  }
});
