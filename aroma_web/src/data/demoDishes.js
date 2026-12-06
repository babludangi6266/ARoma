/**
 * Curated Indian & Non-Veg demo menu with genuine 3D food models.
 * 3D assets via GitUtk/AR-Menu, abdullah880/ar-restaurant-menu, and Code for FUKUI (xrgourmet, CC BY 4.0).
 */
export const DEMO_CATEGORIES = ['Starters', 'Mains', 'Specials', 'Desserts'];

export const DEMO_DISHES = [
  {
    _id: 'demo-butter-chicken',
    name: 'Old Delhi Butter Chicken & Naan',
    description:
      'Tender tandoor-kissed chicken simmered in a velvety tomato-makhan gravy spiced with garam masala and kasuri methi, served with crisp buttered garlic naan.',
    price: 480,
    category: 'Mains',
    imageUrl: '/images/butter-chicken.png',
    modelUrl: '/models/butter-chicken.glb',
    isVeg: false,
    isAvailable: true,
    isFeatured: true,
  },
  {
    _id: 'demo-chicken-curry-rice',
    name: 'Spiced Chicken Curry & Basmati Rice',
    description:
      'Slow-simmered aromatic Indian chicken curry cooked with whole roasted spices, served generously alongside fluffy steamed basmati rice.',
    price: 420,
    category: 'Mains',
    imageUrl: '/images/taishiron-curry.jpg',
    modelUrl: '/models/taishiron-curry.glb',
    usdzUrl: '/models/taishiron-curry.usdz',
    isVeg: false,
    isAvailable: true,
    isFeatured: true,
  },
  {
    _id: 'demo-masala-dosa',
    name: 'Crispy Masala Dosa & Chutney',
    description:
      'Golden fermented rice-and-lentil crepe stuffed with spiced potato masala, paired with fresh coriander-mint chutney.',
    price: 240,
    category: 'Starters',
    imageUrl: '/images/masala-dosa.png',
    modelUrl: '/models/masala-dosa.glb',
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
  },
  {
    _id: 'demo-chicken-momos',
    name: 'Steamed Chicken Momos',
    description:
      'Hand-folded Himalayan-style dumplings filled with spiced minced chicken, ginger, and scallions, steamed fresh in a bamboo basket.',
    price: 260,
    category: 'Starters',
    imageUrl: '/images/steamed-momos.jpg',
    modelUrl: '/models/steamed-momos.glb',
    isVeg: false,
    isAvailable: true,
    isFeatured: false,
  },
  {
    _id: 'demo-tandoori-roast',
    name: 'Tandoori Roast Poultry Platter',
    description:
      'Crispy spice-lacquered roast poultry carved tableside with warm flatbread wraps, crisp julienned greens, and house glaze.',
    price: 690,
    category: 'Specials',
    imageUrl: '/images/roast-platter.jpg',
    modelUrl: '/models/roast-duck.glb',
    isVeg: false,
    isAvailable: true,
    isFeatured: true,
  },
  {
    _id: 'demo-pepper-steak',
    name: 'Charcoal-Grilled Pepper Steak',
    description:
      'Flame-seared tenderloin platter finished with cracked Tellicherry black peppercorn glaze, crispy garlic, and roasted seasonal greens.',
    price: 890,
    category: 'Specials',
    imageUrl: '/images/mutsunohana-steak.jpg',
    modelUrl: '/models/mutsunohana-steak.glb',
    usdzUrl: '/models/mutsunohana-steak.usdz',
    isVeg: false,
    isAvailable: true,
    isFeatured: false,
  },
  {
    _id: 'demo-strawberry-parfait',
    name: 'Strawberry Tiramisu Parfait',
    description:
      'Velvety mascarpone cream layered with sponge, berry coulis, and fresh glazed strawberries in a tall crystal glass.',
    price: 380,
    category: 'Desserts',
    imageUrl: '/images/salice-ichigo-pafrait.jpg',
    modelUrl: '/models/salice-ichigo-pafrait.glb',
    usdzUrl: '/models/salice-ichigo-pafrait.usdz',
    isVeg: true,
    isAvailable: true,
    isFeatured: false,
  },
];
