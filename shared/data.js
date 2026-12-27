/* =========================================================================
   GoAura v3 — Shared Canonical Data & Defaults
   Used by Customer Portal (/), B2B Portal (/b2b), and Dual Admin (/admin)
   ========================================================================= */
(function (global) {
  'use strict';

  const BASE = (typeof window !== 'undefined' && window.GOAURA_BASE_PATH) ? window.GOAURA_BASE_PATH : '.';

  function resolveAsset(path) {
    if (!path) return '';
    if (/^(https?:|data:|blob:|\/)/.test(path)) return path;
    const clean = path.replace(/^\.\//, '');
    return `${BASE}/${clean}`;
  }

  const DEFAULT_CUSTOMER_SETTINGS = {
    brandName: 'GoAura',
    tagline: 'Fuel Your Aura',
    logoMode: 'emblem',
    logoUrl: 'aura_greens/logo.jpg.jpeg',
    showAnnouncement: true,
    announcement: 'FRESH MORNING HARVEST: Same-day Bangalore delivery — 100% chemical-free living microgreens.',
    announcementLinkText: 'Explore Pantry →',
    whatsapp: '919380252292',
    phoneDisplay: '+91 93802 52292',
    instagram: '@goaura.greens',
    instagramUrl: 'https://instagram.com/goaura.greens',
    email: 'care@goaura.in',
    address: 'HSR Layout, Sector 2, Bangalore 560102, India',
    deliveryRadius: 'Bangalore Metro (South, Central, East & North)',
    operatingHours: 'Mon – Sun • Harvest 5:30 AM • Dispatch 7:00 AM – 11:00 AM',
    licenseNote: 'Hygienic Urban Micro-Farm • Recyclable Food-Grade Clamshells • Non-GMO Heirloom Seeds',
    heroEyebrow: 'HSR Layout, Bangalore • Glassy Botanical Wellness',
    heroLine1: 'Small greens.',
    heroAccent: 'Massive',
    heroLine2: 'Vitality.',
    heroSubtitle: 'Living microgreens harvested hours before reaching your table — up to 40× more nutrient-dense, grown sustainably without pesticides or synthetic inputs.',
    heroImage: 'booklet_pages/page_1.png',
    heroCtaPrimary: 'Take the Green Quiz',
    heroCtaSecondary: 'Browse Living Pantry',
    glassIntensity: 'frosted', // frosted | airy | crystal
    aboutTitle: 'Rooted in Bangalore. Grown for radiant everyday living.',
    aboutMission: 'GoAura exists to replace wilted, travel-worn produce with vibrant living microgreens harvested the very morning they arrive in your kitchen.',
    aboutStory: 'Founded in HSR Layout, Sector 2, our controlled urban micro-farm pairs non-GMO heirloom seeds with triple-filtered water, sterile coco-mineral trays, and disciplined cold-chain handling so families and wellness seekers experience unmistakable crunch and cellular nutrition.',
    aboutFounderNote: '“Every tray we sow carries a simple promise: zero chemicals, honest harvest dates, and freshness you can taste on the very first leaf.”',
    aboutFounderName: 'The GoAura Cultivation Team',
    aboutFounderRole: 'HSR Layout Urban Micro-Farm, Bangalore',
    impactStats: [
      { value: '100%', label: 'Pesticide & Chemical Free' },
      { value: '90%', label: 'Less Water vs Field Farming' },
      { value: '< 6 hrs', label: 'Harvest to Doorstep' },
      { value: '17+', label: 'Active Living Cultivars' }
    ],
    copyrightText: '© 2026 GoAura Greens. All rights reserved.',
    sections: {
      trustStrip: true,
      categories: true,
      science: true,
      story: true,
      quizTeaser: true,
      personas: true,
      notebook: true,
      buildBox: true,
      subscriptions: true,
      recipes: true,
      journal: true,
      aboutUs: true
    },
    visibility: {
      showPricing: true,
      showQuiz: true,
      showChatbot: true,
      showBoxes: true,
      showSubscriptions: true,
      showNotebook: true,
      showB2bLink: true
    }
  };

  const DEFAULT_B2B_SETTINGS = {
    brandName: 'GoAura Hospitality',
    tagline: 'Commercial Microgreens Supply',
    showAnnouncement: true,
    announcement: 'HOSPITALITY SUPPLY DESK: Request a complimentary chef tasting flight & custom commission slab for your Bangalore kitchen.',
    heroEyebrow: 'Bangalore B2B & HoReCa Pitch • Living Urban Micro-Farm',
    heroLine1: 'Consistent trays.',
    heroAccent: 'Plating-grade',
    heroLine2: 'precision.',
    heroSubtitle: 'Everything your kitchen needs to know about living microgreens — cultivars, flavor profiles, culinary applications, shelf life, and cold-chain reliability. Request a custom wholesale commission slab tailored to your weekly volume.',
    heroImage: 'greens_photos/luxury_plating.jpg',
    whatsapp: '919380252292',
    phoneDisplay: '+91 93802 52292',
    email: 'b2b@goaura.in',
    address: 'HSR Layout, Sector 2, Bangalore 560102, India',
    deliveryCutoff: '5:00 PM daily for next-morning 6:30–9:30 AM kitchen drop',
    minOrderValue: 1200,
    minOrderTrays: 3,
    showPublicWholesalePrices: false,
    showCommissionSlabs: false,
    showGeneralRetailRef: true,
    showPitchDeck: true,
    showUseCases: true,
    generalPriceNote: 'General retail reference packs range around ₹110–₹160 (40g) and ₹200–₹290 (80g). Exact wholesale tray pricing and volume commission slabs are shared by your GoAura account manager after approving your kitchen profile.',
    pitchUseCases: [
      { id: 'uc_fine', title: 'Fine Dining & Tasting Menus', subtitle: 'Color contrast & delicate aromatic finishes', dishes: 'Crudo, carpaccio, seared scallops, espuma plates, herb-crusted mains & amuse-bouche', picks: ['Red Amaranth', 'Basil', 'Radish', 'Beetroot'], edge: 'Uniform stem height, ruby/magenta contrast, zero wilting under pass lights.' },
      { id: 'uc_cafe', title: 'Boutique Cafés & All-Day Brunch', subtitle: 'Instagram-ready plates with real nutrition', dishes: 'Sourdough avocado toast, eggs benedict, smoothie bowls, burrata tartines & wraps', picks: ['Broccoli', 'Sunflower', 'Pea Shoot', 'Kale'], edge: 'Crisp bite & mild sweetness loved by everyday brunch guests — 7–10 day chilled life.' },
      { id: 'uc_asian', title: 'Asian, Ramen & Poke Kitchens', subtitle: 'Sharp peppery lift & vivid visual garnish', dishes: 'Poke bowls, bao buns, ramen, sushi platters, Thai curries & crispy tofu bowls', picks: ['Radish', 'Mustard', 'Coriander', 'Cabbage'], edge: 'Concentrated wasabi-pepper heat & citrus aroma using just 2–4g per plate.' },
      { id: 'uc_indian', title: 'Modern Indian & Cloud Kitchens', subtitle: 'Heirloom intensity on hot finishing plates', dishes: 'Dal makhani bowls, chaat plating, tandoor platters, millet khichdi & gourmet thalis', picks: ['Fenugreek', 'Coriander', 'Mustard', 'Spinach'], edge: 'Familiar Ayurvedic flavors elevated into fresh living garnishes with traceable seed lots.' },
      { id: 'uc_wellness', title: 'Hotels, Wellness Bars & Catering', subtitle: 'High-volume functional greens & live rituals', dishes: 'Cold-pressed shots, buffet salad bars, detox flights, corporate dining & banquet plating', picks: ['Wheatgrass', 'Broccoli', 'Chia', 'Mung Bean'], edge: 'Tamper-evident food-grade trays, batch-dated labels & morning Bangalore cold-chain drop.' }
    ],
    volumeDiscounts: [
      { minQty: 5, pct: 5, label: 'Café Starter (5+ trays/wk)' },
      { minQty: 12, pct: 10, label: 'Kitchen Partner (12+ trays/wk)' },
      { minQty: 25, pct: 15, label: 'Executive Contract (25+ trays/wk)' }
    ],
    paymentTerms: 'Weekly Consolidated Invoice • UPI / Bank Transfer • Net-7 for Approved Contract Partners',
    samplePolicy: 'Complimentary tasting flight (3 × 80g chef sample boxes) for verified Bangalore hospitality kitchens.',
    complianceNote: 'Traceable Seed Lot • Filtered Water Hydro-Clean Cultivation • Food-Grade Tamper-Evident Trays',
    copyrightText: '© 2026 GoAura Hospitality Supply. All rights reserved.'
  };

  const DEFAULT_CATEGORIES = [
    { id: 'everyday', name: 'Everyday', description: 'Balanced, approachable greens ideal for daily toast, eggs, salads, and family meals.', icon: 'leaf', accent: '#1F6B3A', visible: true, featured: true, order: 1 },
    { id: 'premium', name: 'Premium', description: 'Chef-grade gourmet aromatics, jewel-toned stems, and rare bioactive superfoods.', icon: 'award', accent: '#B79B58', visible: true, featured: true, order: 2 },
    { id: 'bold', name: 'Bold', description: 'Peppery, wasabi-piquant, and Ayurvedic heirloom flavors that awaken any dish.', icon: 'flame', accent: '#9B2C2C', visible: true, featured: true, order: 3 },
    { id: 'herbs', name: 'Aromatic Herbs', description: 'Concentrated micro-herbs bursting with citrus, clove, and essential culinary oils.', icon: 'spark', accent: '#2D6A4F', visible: true, featured: true, order: 4 },
    { id: 'shoots', name: 'Power Shoots', description: 'Crunchy, protein- and chlorophyll-rich shoots built for smoothies and recovery bowls.', icon: 'zap', accent: '#4D7C0F', visible: true, featured: true, order: 5 }
  ];

  const DEFAULT_PRODUCTS = [
    {
      id: 'broccoli', sku: 'GA-001', name: 'Broccoli', tagline: 'The Detox King', category: 'Everyday',
      taste: 'Mild • Fresh', texture: 'Tender', intensity: 1, badge: 'Bestseller', featured: true, order: 1,
      price40: 120, price80: 220, price150: 380, mrp40: 145, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 310, b2bPrice500: 920, b2bPrice1kg: 1720, b2bLeadDays: 8, b2bPlatingColor: 'Emerald Green',
      harvestDays: '7–10 days', shelfLife: '8–10 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/broccoli_tray.png', cardImage: 'greens_photos/broccoli_card.png',
      sulforaphane: '50–100× vs mature', vitaminC: '89 mg (111% DV)',
      keyBenefit: 'Cellular detoxification & sulforaphane enzyme activation',
      bodySystems: ['Immune', 'Heart', 'Liver Detox', 'Brain'],
      uses: ['Salads', 'Smoothies', 'Omelets', 'Grain Bowls'],
      pairingTip: 'Squeeze fresh lemon or mustard seed drizzle to unlock maximum sulforaphane bioavailability.',
      storageNote: 'Keep sealed in breathable clamshell at 2–4°C. Rinse right before serving.',
      tags: ['detox', 'mild', 'fresh', 'everyday', 'salad', 'breakfast', 'immunity', 'sulforaphane', 'kids'],
      description: 'Harvested at peak cotyledon potency. Exceptionally rich in sulforaphane to activate natural detox enzymes, with a crisp, gentle flavor suited for every daily meal.'
    },
    {
      id: 'radish', sku: 'GA-002', name: 'Radish', tagline: 'The Peppery Spark', category: 'Bold',
      taste: 'Sharp • Peppery', texture: 'Crisp', intensity: 4, badge: 'Popular', featured: true, order: 2,
      price40: 100, price80: 180, price150: 320, mrp40: 120, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 260, b2bPrice500: 760, b2bPrice1kg: 1420, b2bLeadDays: 7, b2bPlatingColor: 'Violet-Ruby Stem',
      harvestDays: '6–8 days', shelfLife: '9–12 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/radish_tray.png', cardImage: 'greens_photos/radish_card.png',
      sulforaphane: 'High Anthocyanins', vitaminC: '65 mg (80% DV)',
      keyBenefit: 'Stimulates digestion, clears sinuses & protects liver health',
      bodySystems: ['Digestive', 'Immune', 'Liver', 'Skin'],
      uses: ['Salads', 'Wraps', 'Sandwiches', 'Tacos'],
      pairingTip: 'Balances rich avocados, cream cheese sourdough, grilled paneer, and charred fish.',
      storageNote: 'Store dry at 2–4°C with original absorbent liner intact.',
      tags: ['peppery', 'bold', 'crisp', 'salad', 'digestion', 'spicy', 'chef', 'tacos', 'fine-dining'],
      description: 'Vibrant violet-ruby stems delivering a clean, peppery punch. Elevates savory wraps, tacos, and gourmet salads with crisp texture and anthocyanin richness.'
    },
    {
      id: 'sunflower', sku: 'GA-003', name: 'Sunflower', tagline: 'The Nutty Crunch', category: 'Power Shoots',
      taste: 'Buttery • Nutty', texture: 'Crunchy & Substantial', intensity: 1, badge: 'Bestseller', featured: true, order: 3,
      price40: 130, price80: 240, price150: 410, mrp40: 155, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 340, b2bPrice500: 1020, b2bPrice1kg: 1890, b2bLeadDays: 9, b2bPlatingColor: 'Bright Forest Leaf',
      harvestDays: '8–10 days', shelfLife: '7–9 days chilled', medium: 'Organic Coco-Mineral',
      image: 'greens_photos/sunflower_tray.png', cardImage: 'greens_photos/sunflower_card.png',
      sulforaphane: 'Zinc & B-Complex', vitaminC: '48 mg (60% DV)',
      keyBenefit: 'Complete plant-based protein & sustained cellular energy',
      bodySystems: ['Bones & Joints', 'Muscle/Fitness', 'Heart', 'Skin'],
      uses: ['Power Bowls', 'Sandwiches', 'Stir-Fries', 'Snacks'],
      pairingTip: 'Toss with toasted sesame oil, flaky sea salt, and hummus for a crunch-forward lunch bowl.',
      storageNote: 'Keep refrigerated at 2–4°C; avoid crushing the plump cotyledon leaves.',
      tags: ['nutty', 'crunchy', 'mild', 'breakfast', 'fitness', 'protein', 'everyday', 'cafe', 'kids'],
      description: 'Plump, succulent green leaves with a comforting roasted-nut flavor. Loaded with essential amino acids, zinc, and energizing B-vitamins.'
    },
    {
      id: 'wheatgrass', sku: 'GA-004', name: 'Wheatgrass', tagline: 'The Green Ritual', category: 'Power Shoots',
      taste: 'Grassy • Sweet Fresh', texture: 'Juicy', intensity: 2, badge: 'Signature', featured: true, order: 4,
      price40: 110, price80: 200, price150: 340, mrp40: 130, inStock: true,
      b2bEnabled: true, b2bMoq: 3, b2bPrice150: 270, b2bPrice500: 800, b2bPrice1kg: 1480, b2bLeadDays: 10, b2bPlatingColor: 'Electric Grass Green',
      harvestDays: '8–12 days', shelfLife: '6–8 days chilled', medium: 'Organic Coco-Mineral',
      image: 'greens_photos/wheatgrass_tray.png', cardImage: 'greens_photos/wheatgrass_tray.png',
      sulforaphane: '70% Living Chlorophyll', vitaminC: '72 mg (90% DV)',
      keyBenefit: 'Deep cellular rejuvenation & oxygen-rich blood wellness',
      bodySystems: ['Liver Detox', 'Immune', 'Blood Health', 'Metabolism'],
      uses: ['Cold-Pressed Shots', 'Morning Smoothies', 'Wellness Juices'],
      pairingTip: 'Blend with coconut water, green apple, and ginger for a clean morning vitality shot.',
      storageNote: 'Keep slightly wrapped at 3°C. Best juiced within 6 days of harvest.',
      tags: ['fresh', 'premium', 'smoothie', 'fitness', 'detox', 'chlorophyll', 'wellness-bar'],
      description: 'The quintessential morning elixir. Supercharged with living chlorophyll, enzymes, and bioavailable iron for daily cleansing rituals.'
    },
    {
      id: 'beetroot', sku: 'GA-005', name: 'Beetroot', tagline: 'The Ruby Powerhouse', category: 'Premium',
      taste: 'Earthy • Subtly Sweet', texture: 'Tender & Velvety', intensity: 2, badge: "Chef's Choice", featured: true, order: 5,
      price40: 120, price80: 220, price150: 390, mrp40: 145, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 320, b2bPrice500: 960, b2bPrice1kg: 1790, b2bLeadDays: 12, b2bPlatingColor: 'Vivid Magenta',
      harvestDays: '10–14 days', shelfLife: '7–10 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/beetroot_tray.png', cardImage: 'greens_photos/beetroot_card.png',
      sulforaphane: 'Nitrates & Betalains', vitaminC: '54 mg (68% DV)',
      keyBenefit: 'Boosts stamina, nitric oxide flow & healthy circulation',
      bodySystems: ['Heart & Circulation', 'Fitness Stamina', 'Skin', 'Liver'],
      uses: ['Gourmet Salads', 'Cheese Boards', 'Grain Bowls', 'Plating Garnish'],
      pairingTip: 'Stunning contrast over whipped feta, burrata, roasted pumpkin, or citrus dressings.',
      storageNote: 'Store gently at 2–4°C; delicate stems retain vivid color best unwashed until plating.',
      tags: ['earthy', 'sweet', 'premium', 'salad', 'chef', 'stamina', 'heart', 'fitness', 'fine-dining'],
      description: 'Striking ruby-magenta stems prized by fine-dining kitchens. Delivers natural dietary nitrates supporting cardiovascular stamina and radiant skin.'
    },
    {
      id: 'pea', sku: 'GA-006', name: 'Pea Shoot', tagline: 'The Fresh Tender Green', category: 'Everyday',
      taste: 'Fresh • Naturally Sweet', texture: 'Tender • Crisp Tendrils', intensity: 1, badge: 'Family Favorite', featured: true, order: 6,
      price40: 110, price80: 200, price150: 350, mrp40: 130, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 280, b2bPrice500: 840, b2bPrice1kg: 1580, b2bLeadDays: 10, b2bPlatingColor: 'Architectural Tendrils',
      harvestDays: '10–12 days', shelfLife: '8–10 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/pea_tray.png', cardImage: 'greens_photos/pea_card.png',
      sulforaphane: 'High Folate & Vit A', vitaminC: '78 mg (97% DV)',
      keyBenefit: 'Eye health, collagen synthesis & gentle prebiotic fiber',
      bodySystems: ['Immune', 'Digestive', 'Skin & Hair', 'Vision'],
      uses: ['Salads', 'Pasta Toppings', 'Sandwiches', 'Soup Garnish'],
      pairingTip: 'Finish lemon-butter pasta, risotto, or soft-scrambled eggs just before serving.',
      storageNote: 'Keep chilled at 2–4°C in original box with breathable airflow.',
      tags: ['fresh', 'sweet', 'mild', 'family', 'salad', 'everyday', 'kids', 'cafe', 'fine-dining'],
      description: 'Sweet, leafy shoots with curling garden tendrils. An effortless favorite for families and chefs seeking sweet snap and vibrant height on the plate.'
    },
    {
      id: 'fenugreek', sku: 'GA-007', name: 'Fenugreek (Methi)', tagline: 'The Aromatic Classic', category: 'Bold',
      taste: 'Herbaceous • Bittersweet', texture: 'Tender', intensity: 3, badge: 'Ayurvedic', featured: false, order: 7,
      price40: 100, price80: 180, price150: 310, mrp40: 120, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 250, b2bPrice500: 740, b2bPrice1kg: 1380, b2bLeadDays: 7, b2bPlatingColor: 'Warm Meadow Green',
      harvestDays: '6–8 days', shelfLife: '7–9 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/fenugreek_tray.png', cardImage: 'greens_photos/fenugreek_card.png',
      sulforaphane: 'Trigonelline & Saponins', vitaminC: '42 mg (52% DV)',
      keyBenefit: 'Supports glucose balance, digestion & metabolic harmony',
      bodySystems: ['Metabolism', 'Digestive', 'Hormonal Balance', 'Heart'],
      uses: ['Indian Curries', 'Parathas', 'Dal Garnishes', 'Herbal Salads'],
      pairingTip: 'Crown hot yellow dal, khichdi, or ghee-roasted dosa just off the flame.',
      storageNote: 'Refrigerate dry at 2–4°C; keep lid securely closed to preserve aroma.',
      tags: ['herbaceous', 'bold', 'indian', 'chef', 'diabetes', 'metabolism'],
      description: 'A modern micro-expression of India’s revered Ayurvedic herb. Warm aroma with gentle bittersweet depth that complements home-style dal and curries.'
    },
    {
      id: 'mustard', sku: 'GA-008', name: 'Mustard', tagline: 'The Bright Pepper', category: 'Bold',
      taste: 'Peppery • Wasabi Piquant', texture: 'Crisp', intensity: 5, badge: 'Hot Pick', featured: false, order: 8,
      price40: 100, price80: 180, price150: 310, mrp40: 120, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 250, b2bPrice500: 750, b2bPrice1kg: 1390, b2bLeadDays: 7, b2bPlatingColor: 'Deep Jade',
      harvestDays: '6–9 days', shelfLife: '8–11 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/mustard_tray.png', cardImage: 'greens_photos/mustard_card.png',
      sulforaphane: 'Glucosinolates (Sinigrin)', vitaminC: '70 mg (88% DV)',
      keyBenefit: 'Supports respiratory clarity & activates metabolic fire',
      bodySystems: ['Respiratory', 'Immune', 'Digestive', 'Circulation'],
      uses: ['Sandwiches', 'Burger Toppings', 'Asian Bowls', 'Salads'],
      pairingTip: 'Electric over poke bowls, sourdough cheese melts, and cold-noodle sesame salads.',
      storageNote: 'Store chilled at 2–4°C. Avoid soaking before storage.',
      tags: ['peppery', 'bold', 'crisp', 'indian', 'chef', 'spicy', 'asian'],
      description: 'Clean, exhilarating wasabi-like heat with lush emerald leaves. Packed with sinigrin and phytonutrients that wake up any savory meal.'
    },
    {
      id: 'cabbage', sku: 'GA-009', name: 'Cabbage', tagline: 'The Crisp Everyday', category: 'Everyday',
      taste: 'Mild • Sweetly Fresh', texture: 'Crisp & Juicy', intensity: 1, badge: '', featured: false, order: 9,
      price40: 100, price80: 180, price150: 320, mrp40: 120, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 260, b2bPrice500: 760, b2bPrice1kg: 1420, b2bLeadDays: 8, b2bPlatingColor: 'Crisp Celadon',
      harvestDays: '7–10 days', shelfLife: '10–12 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/cabbage_tray.png', cardImage: 'greens_photos/cabbage_card.png',
      sulforaphane: 'L-Glutamine & Vitamin U', vitaminC: '80 mg (100% DV)',
      keyBenefit: 'Soothes gut lining, aids recovery & boosts daily immunity',
      bodySystems: ['Digestive / Gut', 'Immune', 'Skin', 'Joints'],
      uses: ['Slaws', 'Wraps', 'Salads', 'Rolls'],
      pairingTip: 'Ideal crunch base inside kathi rolls, summer rice-paper rolls, and crisp slaws.',
      storageNote: 'Very resilient — holds crisp snap up to 12 days at 2–4°C.',
      tags: ['mild', 'fresh', 'crisp', 'family', 'everyday', 'gut-health', 'kids'],
      description: 'Gentle, juicy microgreen rich in gut-soothing L-glutamine and vitamin C. A reliable everyday staple with remarkably long fridge crispness.'
    },
    {
      id: 'carrot', sku: 'GA-010', name: 'Carrot', tagline: 'The Feathery Sweet Garnish', category: 'Premium',
      taste: 'Earthy • Sweet Citrus', texture: 'Delicate & Feathery', intensity: 2, badge: "Chef's Choice", featured: false, order: 10,
      price40: 120, price80: 220, price150: 390, mrp40: 140, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 330, b2bPrice500: 990, b2bPrice1kg: 1850, b2bLeadDays: 14, b2bPlatingColor: 'Lacy Fern Green',
      harvestDays: '12–16 days', shelfLife: '7–9 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/carrot_tray.png', cardImage: 'greens_photos/carrot_card.png',
      sulforaphane: 'High Beta-Carotene', vitaminC: '60 mg (75% DV)',
      keyBenefit: 'Vision protection, skin elasticity & antioxidant wellness',
      bodySystems: ['Vision / Eyes', 'Skin & Hair', 'Immune', 'Liver'],
      uses: ['Gourmet Plating', 'Herb Butters', 'Salads', 'Soups'],
      pairingTip: 'Fold into compound herb butter or crown roasted root-vegetable velouté.',
      storageNote: 'Delicate feathery foliage — keep dry at 2–4°C.',
      tags: ['earthy', 'fresh', 'premium', 'chef', 'salad', 'vision', 'skin', 'fine-dining'],
      description: 'Lacy, architectural fronds offering bright sweet-citrus carrot aroma. High in beta-carotene for luminous skin and sharp vision.'
    },
    {
      id: 'spinach', sku: 'GA-011', name: 'Spinach', tagline: 'The Gentle Vitality Green', category: 'Everyday',
      taste: 'Mild • Earthy Tender', texture: 'Tender', intensity: 1, badge: '', featured: false, order: 11,
      price40: 110, price80: 200, price150: 350, mrp40: 130, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 290, b2bPrice500: 870, b2bPrice1kg: 1620, b2bLeadDays: 11, b2bPlatingColor: 'Velvet Spinach',
      harvestDays: '10–14 days', shelfLife: '7–9 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/spinach_tray.png', cardImage: 'greens_photos/spinach_card.png',
      sulforaphane: 'Bioavailable Iron & Folate', vitaminC: '68 mg (85% DV)',
      keyBenefit: 'Red blood cell oxygenation, stamina & bone strength',
      bodySystems: ['Blood / Iron', 'Muscles', 'Brain', 'Bones'],
      uses: ['Morning Eggs', 'Green Smoothies', 'Pastas', 'Salads'],
      pairingTip: 'Pair with vitamin-C-rich citrus or tomatoes to maximize iron absorption.',
      storageNote: 'Keep chilled at 2–4°C; avoid freezing.',
      tags: ['mild', 'earthy', 'everyday', 'breakfast', 'family', 'iron', 'smoothie', 'kids'],
      description: 'Silky, tender baby greens without mature bitterness. Exceptionally rich in plant iron, folate, and calcium for steady everyday energy.'
    },
    {
      id: 'coriander', sku: 'GA-012', name: 'Coriander', tagline: 'The Citrusy Fresh Herb', category: 'Aromatic Herbs',
      taste: 'Fresh • Citrusy Aromatic', texture: 'Delicate', intensity: 3, badge: 'Indian Kitchen', featured: false, order: 12,
      price40: 110, price80: 200, price150: 350, mrp40: 130, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 290, b2bPrice500: 860, b2bPrice1kg: 1600, b2bLeadDays: 14, b2bPlatingColor: 'Bright Citrus Green',
      harvestDays: '12–16 days', shelfLife: '7–9 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/coriander_tray.png', cardImage: 'greens_photos/coriander_card.png',
      sulforaphane: 'Coriandrol & Linalool', vitaminC: '58 mg (72% DV)',
      keyBenefit: 'Natural heavy-metal chelation, kidney detox & digestion',
      bodySystems: ['Kidney / Detox', 'Digestive', 'Heart', 'Skin'],
      uses: ['Indian Curries', 'Chutneys', 'Mexican Salsas', 'Rice Bowls'],
      pairingTip: 'Finish chaats, rasam, coconut curries, or guacamole for intense fresh citrus lift.',
      storageNote: 'Store chilled at 2–4°C in its original sealed box.',
      tags: ['fresh', 'aromatic', 'indian', 'chef', 'premium', 'detox', 'asian'],
      description: 'Brighter, cleaner, and far more concentrated than mature cilantro. An essential finishing micro-herb for Indian and Latin kitchens.'
    },
    {
      id: 'basil', sku: 'GA-013', name: 'Basil', tagline: 'The Fragrant Gourmet', category: 'Aromatic Herbs',
      taste: 'Sweet • Clove Anise', texture: 'Delicate & Velvety', intensity: 3, badge: "Chef's Choice", featured: true, order: 13,
      price40: 130, price80: 240, price150: 420, mrp40: 160, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 360, b2bPrice500: 1090, b2bPrice1kg: 2050, b2bLeadDays: 14, b2bPlatingColor: 'Glossy Basil Green',
      harvestDays: '12–18 days', shelfLife: '5–7 days cool', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/basil_tray.png', cardImage: 'greens_photos/basil_card.png',
      sulforaphane: 'Eugenol & Rosmarinic Acid', vitaminC: '52 mg (65% DV)',
      keyBenefit: 'Natural adaptogenic calm & anti-inflammatory support',
      bodySystems: ['Brain / Stress', 'Digestive', 'Heart', 'Immune'],
      uses: ['Italian Pasta', 'Caprese Salads', 'Pizzas', 'Gourmet Drizzles'],
      pairingTip: 'Crown margherita pizza, heirloom tomato caprese, or strawberry-balsamic plates.',
      storageNote: 'Keep cool (8–12°C); avoid very cold spots in the fridge to prevent darkening.',
      tags: ['sweet', 'aromatic', 'chef', 'premium', 'italian', 'calm', 'fine-dining', 'cafe'],
      description: 'Intensely fragrant velvety micro-leaves bursting with clove and anise notes. Enriched with eugenol for natural calm and gourmet brilliance.'
    },
    {
      id: 'amaranth', sku: 'GA-014', name: 'Red Amaranth', tagline: 'The Ruby Velvet Shield', category: 'Premium',
      taste: 'Mild • Sweet Earthy', texture: 'Tender & Silk', intensity: 1, badge: 'Fine Dining', featured: true, order: 14,
      price40: 130, price80: 240, price150: 420, mrp40: 155, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 360, b2bPrice500: 1080, b2bPrice1kg: 2020, b2bLeadDays: 10, b2bPlatingColor: 'Fuchsia Ruby Red',
      harvestDays: '8–12 days', shelfLife: '7–9 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/amaranth_tray.png', cardImage: 'greens_photos/amaranth_tray.png',
      sulforaphane: 'Betacyanins & Lysine', vitaminC: '82 mg (102% DV)',
      keyBenefit: 'Cellular anti-aging, collagen tone & cardiovascular strength',
      bodySystems: ['Heart & Vessels', 'Bones & Teeth', 'Skin Elasticity', 'Immune'],
      uses: ['Fine Dining Plating', 'Salads', 'Smoothies', 'Artisanal Bowls'],
      pairingTip: 'Jewel-like finishing accent over ceviche, poached eggs, or pale cauliflower purées.',
      storageNote: 'Refrigerate gently at 2–4°C; rinse with light mist only before serving.',
      tags: ['earthy', 'sweet', 'premium', 'chef', 'ruby', 'antioxidant', 'fine-dining'],
      description: 'Dazzling fuchsia-ruby microgreens prized for visual drama and rare betacyanin antioxidants supporting skin elasticity and heart health.'
    },
    {
      id: 'kale', sku: 'GA-015', name: 'Kale', tagline: 'The Longevity Leaf', category: 'Everyday',
      taste: 'Crisp • Mildly Sweet', texture: 'Crisp', intensity: 2, badge: '', featured: false, order: 15,
      price40: 120, price80: 220, price150: 380, mrp40: 145, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 310, b2bPrice500: 930, b2bPrice1kg: 1740, b2bLeadDays: 9, b2bPlatingColor: 'Teal Emerald',
      harvestDays: '7–10 days', shelfLife: '9–11 days chilled', medium: 'Sterile Coco-Peat',
      image: 'greens_photos/kale_tray.png', cardImage: 'greens_photos/kale_tray.png',
      sulforaphane: 'Lutein & Zeaxanthin', vitaminC: '92 mg (115% DV)',
      keyBenefit: 'Vision macula defense, bone density & cellular resilience',
      bodySystems: ['Eyes / Vision', 'Bones & Joints', 'Immune', 'Heart'],
      uses: ['Green Smoothies', 'Breakfast Scrambles', 'Caesar Salads'],
      pairingTip: 'Blends invisibly into berry smoothies and adds crisp body to warm grain salads.',
      storageNote: 'Stays remarkably crisp at 2–4°C for up to 11 days.',
      tags: ['mild', 'everyday', 'fitness', 'calcium', 'vision', 'antioxidant', 'wellness-bar'],
      description: 'All the celebrated longevity nutrients of kale without tough stems or bitterness. A foundational daily green for bone density and vision defense.'
    },
    {
      id: 'mungbean', sku: 'GA-016', name: 'Mung Bean', tagline: 'The Crisp Enzyme Sprout', category: 'Power Shoots',
      taste: 'Juicy • Refreshingly Sweet', texture: 'Super Crunchy', intensity: 1, badge: 'High Protein', featured: false, order: 16,
      price40: 90, price80: 160, price150: 280, mrp40: 110, inStock: true,
      b2bEnabled: true, b2bMoq: 3, b2bPrice150: 230, b2bPrice500: 680, b2bPrice1kg: 1260, b2bLeadDays: 6, b2bPlatingColor: 'Ivory & Fresh Tip',
      harvestDays: '5–7 days', shelfLife: '6–8 days chilled', medium: 'Pure Mist Culture',
      image: 'greens_photos/mungbean_tray.png', cardImage: 'greens_photos/mungbean_tray.png',
      sulforaphane: 'Active Plant Enzymes', vitaminC: '45 mg (56% DV)',
      keyBenefit: 'Cooling digestion, light bioavailable protein & fiber',
      bodySystems: ['Digestive', 'Metabolism', 'Liver', 'Energy'],
      uses: ['Stir-Fries', 'Pad Thai', 'Crunchy Salads', 'Asian Soups'],
      pairingTip: 'Toss at the very end into miso ramen, Pad Thai, or lime-peanut crunch salads.',
      storageNote: 'Keep chilled at 2–4°C with minimal moisture buildup.',
      tags: ['crunchy', 'fresh', 'everyday', 'protein', 'digestive', 'fitness', 'asian'],
      description: 'Hydrating, crisp, and lightly sweet. Brimming with live digestive enzymes and clean plant protein for effortless weekday nourishment.'
    },
    {
      id: 'chia', sku: 'GA-017', name: 'Chia', tagline: 'The Omega-3 Superboost', category: 'Premium',
      taste: 'Mild • Herbaceous Fresh', texture: 'Delicate', intensity: 1, badge: 'Omega-3', featured: false, order: 17,
      price40: 140, price80: 260, price150: 460, mrp40: 170, inStock: true,
      b2bEnabled: true, b2bMoq: 2, b2bPrice150: 380, b2bPrice500: 1140, b2bPrice1kg: 2150, b2bLeadDays: 8, b2bPlatingColor: 'Soft Sage Leaf',
      harvestDays: '6–9 days', shelfLife: '6–8 days chilled', medium: 'Natural Clay / Coco',
      image: 'greens_photos/chia_tray.png', cardImage: 'greens_photos/chia_tray.png',
      sulforaphane: 'ALA Omega-3 Fatty Acids', vitaminC: '50 mg (62% DV)',
      keyBenefit: 'Cognitive focus, joint lubrication & skin barrier care',
      bodySystems: ['Brain & Nerves', 'Joints & Cartilage', 'Heart', 'Skin'],
      uses: ['Yogurt Bowls', 'Smoothie Bowls', 'Puddings', 'Avocado Toast'],
      pairingTip: 'Top Greek yogurt, sourdough avocado toast, or chilled mango-chia parfaits.',
      storageNote: 'Keep cold and dry at 2–4°C; consume within 7 days.',
      tags: ['mild', 'premium', 'smoothie', 'breakfast', 'fitness', 'omega-3', 'detox', 'wellness-bar'],
      description: 'Micro-sprouted chia shoots rich in plant omega-3 ALA fatty acids, soluble fiber, and minerals for calm focus and supple skin.'
    }
  ];

  const DEFAULT_FAQS = [
    { id: 'faq1', q: 'How fresh are GoAura microgreens when delivered?', a: 'Every order is harvested on the morning of dispatch (typically under 6 hours before doorstep delivery in Bangalore). We never stockpile weeks-old clamshells.' },
    { id: 'faq2', q: 'How long do microgreens stay crisp in the refrigerator?', a: 'Most varieties stay vibrant for 7–12 days when kept sealed in their original breathable clamshell at 2–4°C. Basil prefers a slightly cooler shelf (8–12°C) away from the back wall.' },
    { id: 'faq3', q: 'Should I wash microgreens before eating?', a: 'Yes, give them a gentle cool-water rinse right before plating and pat dry. Wait until serving time to rinse so they remain maximally crisp in the fridge.' },
    { id: 'faq4', q: 'Do you supply restaurants, cafés, and private chefs?', a: 'Yes! Visit our dedicated Hospitality & Wholesale B2B portal (/b2b) for 150g, 500g, and 1kg Chef Tray pricing, sample flights, and standing orders.' },
    { id: 'faq5', q: 'Can I pause or swap varieties in my subscription?', a: 'Absolutely. Message us on WhatsApp 48 hours before your next harvest day to pause, skip, or swap any microgreen in your weekly box at zero penalty.' }
  ];

  const DEFAULT_PLANS = [
    { id: 'weekly', name: 'Weekly', subtitle: 'Fresh every 7 days', discountPct: 12, packs: '4 × 40g or 2 × 80g', description: 'The gold standard for daily vitality. Automatic morning harvest and doorstep delivery every week.', perks: ['Priority harvest slot', 'Free Bangalore delivery', 'Swap varieties anytime'], popular: true },
    { id: 'fortnightly', name: 'Fortnightly', subtitle: 'Every 14 days', discountPct: 7, packs: '4 × 40g curated', description: 'Balanced cadence for smaller households and culinary explorers wanting steady freshness.', perks: ['Flexible pause/skip', 'Seasonal chef pick included', 'WhatsApp harvest alert'], popular: false },
    { id: 'monthly', name: 'Monthly', subtitle: 'Once every month', discountPct: 5, packs: '5 × 40g Tasting Box', description: 'Ideal for monthly wellness resets, hosting dinners, and discovering new cultivars.', perks: ['Full flavor variety card', 'Recipe pairing guide', 'No lock-in commitment'], popular: false }
  ];

  const BOOKLET_PAGES = [
    { page: 1, title: 'Cover: Fuel Your Aura', sub: 'Fresh Microgreens • Better Nutrition • Bangalore Local Delivery' },
    { page: 2, title: 'The GoAura Story', sub: 'From Seed to Your Table — Clean Cultivation & Philosophy' },
    { page: 3, title: 'The Power of Microgreens', sub: 'Nutritional Powerhouse, Health Comparison & Ways to Enjoy' },
    { page: 4, title: 'Nourish Your Life', sub: 'Health Benefits & Microgreens for Every Meal' },
    { page: 5, title: 'Types of Microgreens We Offer', sub: 'Visual Showcase, Storage & Shelf Life Secrets' },
    { page: 6, title: 'Broccoli Microgreens', sub: 'Sulforaphane Champion & Cellular Detoxification' },
    { page: 7, title: 'Radish Microgreens', sub: 'The Peppery Spark — Anthocyanins & Liver Stimulant' },
    { page: 8, title: 'Red Amaranth Microgreens', sub: 'Ruby Velvet — Antioxidant Shield & Cardiovascular Health' },
    { page: 9, title: 'Basil Microgreens', sub: 'The Fragrant Gourmet — Anti-Stress Adaptogen' },
    { page: 10, title: 'Mustard Microgreens', sub: 'The Bright Pepper — Sinigrin & Respiratory Health' },
    { page: 11, title: 'Sunflower Microgreens', sub: 'The Nutty Crunch — Complete Plant Protein' },
    { page: 12, title: 'Fenugreek Microgreens', sub: 'The Aromatic Classic — Blood Sugar & Digestion' },
    { page: 13, title: 'Coriander Microgreens', sub: 'The Fresh Citrus Herb — Heavy Metal Detox' },
    { page: 14, title: 'Wheatgrass Microgreens', sub: 'The Green Ritual — Pure Living Chlorophyll' },
    { page: 15, title: 'Cabbage Microgreens', sub: 'The Crisp Everyday — Gut Healing L-Glutamine' },
    { page: 16, title: 'Kale Microgreens', sub: 'The Longevity Leaf — Lutein & Bone Density' },
    { page: 17, title: 'Carrot Microgreens', sub: 'The Bright Feathery Garnish — Vision & Skin Beta-Carotene' },
    { page: 18, title: 'Mung Bean Microgreens', sub: 'The Crisp Enzyme Sprout — Light Plant Protein' },
    { page: 19, title: 'Spinach Microgreens', sub: 'The Gentle Vitality Green — Dietary Iron & Folate' }
  ];

  const RECIPES = [
    { name: 'Herb-Crusted Fillet & Micros', time: '15 min', level: 'Gourmet', greens: ['Radish', 'Red Amaranth', 'Basil'], desc: 'Pan-seared fillet over silky potato-fennel purée, crowned with ruby amaranth, peppery radish, and fragrant basil microgreens.', image: 'greens_photos/luxury_plating.jpg' },
    { name: 'Green Breakfast Toast', time: '8 min', level: 'Easy', greens: ['Broccoli', 'Sunflower'], desc: 'Toasted sourdough with smashed avocado, poached egg, and a crisp mound of Broccoli & Sunflower shoots.', image: 'https://images.unsplash.com/photo-1541519227354-08fa5d50c44d?auto=format&fit=crop&w=900&q=80' },
    { name: 'Fresh Harvest Power Bowl', time: '12 min', level: 'Easy', greens: ['Radish', 'Pea Shoot', 'Coriander'], desc: 'Warm quinoa, roasted chickpeas, cucumber ribbons, lemon tahini, topped with sweet Pea Shoots and citrusy Coriander.', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80' },
    { name: 'Morning Chlorophyll Ritual', time: '5 min', level: 'Easy', greens: ['Wheatgrass', 'Chia', 'Spinach'], desc: 'Chilled coconut water, green apple, cucumber, and lime blended with living Wheatgrass, Chia shoots, and tender Spinach.', image: 'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=900&q=80' }
  ];

  const IMAGE_PRESETS = [
    { label: 'Broccoli Tray', url: 'greens_photos/broccoli_tray.png' },
    { label: 'Radish Tray', url: 'greens_photos/radish_tray.png' },
    { label: 'Sunflower Tray', url: 'greens_photos/sunflower_tray.png' },
    { label: 'Wheatgrass Tray', url: 'greens_photos/wheatgrass_tray.png' },
    { label: 'Beetroot Tray', url: 'greens_photos/beetroot_tray.png' },
    { label: 'Pea Shoot Tray', url: 'greens_photos/pea_tray.png' },
    { label: 'Fenugreek Tray', url: 'greens_photos/fenugreek_tray.png' },
    { label: 'Mustard Tray', url: 'greens_photos/mustard_tray.png' },
    { label: 'Cabbage Tray', url: 'greens_photos/cabbage_tray.png' },
    { label: 'Carrot Tray', url: 'greens_photos/carrot_tray.png' },
    { label: 'Spinach Tray', url: 'greens_photos/spinach_tray.png' },
    { label: 'Coriander Tray', url: 'greens_photos/coriander_tray.png' },
    { label: 'Basil Tray', url: 'greens_photos/basil_tray.png' },
    { label: 'Red Amaranth Tray', url: 'greens_photos/amaranth_tray.png' },
    { label: 'Kale Tray', url: 'greens_photos/kale_tray.png' },
    { label: 'Mung Bean Tray', url: 'greens_photos/mungbean_tray.png' },
    { label: 'Chia Tray', url: 'greens_photos/chia_tray.png' },
    { label: 'Luxury Plating', url: 'greens_photos/luxury_plating.jpg' }
  ];

  const BADGE_OPTIONS = ['', 'Bestseller', "Chef's Choice", 'Popular', 'Signature', 'New Harvest', 'Limited Batch', 'Ayurvedic', 'Family Favorite', 'Fine Dining', 'High Protein', 'Omega-3', 'Hot Pick', 'Indian Kitchen'];

  const DEFAULT_B2B_QUOTES = [
    {
      id: 'b2b_sample_1',
      businessName: 'Indiranagar Bistro Demo',
      contactName: 'Chef Meera',
      phone: '9845001122',
      email: 'kitchen@indiranagar-bistro.example',
      cuisine: 'Café & Brunch',
      schedule: 'Mon / Thu',
      items: [
        { name: 'Red Amaranth', pack: '150g', qty: 4, unitPrice: 360 },
        { name: 'Radish', pack: '150g', qty: 4, unitPrice: 260 }
      ],
      estimatedTotal: 2356,
      discountPct: 5,
      type: 'Standing Order Quote',
      status: 'New',
      notes: 'Sample request before committing to weekly brunch supply.',
      createdAt: new Date().toLocaleDateString('en-IN')
    }
  ];

  global.GOAURA_DATA = {
    resolveAsset,
    DEFAULT_CUSTOMER_SETTINGS,
    DEFAULT_B2B_SETTINGS,
    DEFAULT_CATEGORIES,
    DEFAULT_PRODUCTS,
    DEFAULT_FAQS,
    DEFAULT_PLANS,
    DEFAULT_B2B_QUOTES,
    BOOKLET_PAGES,
    RECIPES,
    IMAGE_PRESETS,
    BADGE_OPTIONS
  };
})(window);
