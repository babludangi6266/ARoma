const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Dish = require('../models/Dish');
require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

const sampleDishes = [
  {
    name: 'Truffle Mushroom Risotto',
    description: 'Creamy Carnaroli rice infused with black truffle paste, wild forest mushrooms, and aged Parmigiano-Reggiano.',
    price: 850,
    category: 'Mains',
    imageUrl: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/Duck/glTF-Binary/Duck.glb',
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: 'Artisan Wagyu Cheeseburger',
    description: 'Aged Wagyu beef patty, melted smoked cheddar, caramelized onions, truffle aioli, served on a toasted brioche bun.',
    price: 1250,
    category: 'Mains',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/Duck/glTF-Binary/Duck.glb',
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: 'Wood-Fired Burrata Pizza',
    description: 'Neapolitan sourdough pizza topped with San Marzano tomato sauce, fresh creamy burrata, basil oil, and toasted pine nuts.',
    price: 950,
    category: 'Mains',
    imageUrl: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/Lantern/glTF-Binary/Lantern.glb',
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: 'Pan-Seared Atlantic Salmon',
    description: 'Crispy skin Atlantic salmon filet served over asparagus spears, lemon butter emulsion, and fresh dill.',
    price: 1100,
    category: 'Mains',
    imageUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/BarramundiFish/glTF-Binary/BarramundiFish.glb',
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: 'Crispy Calamari & Lemon Aioli',
    description: 'Tender squid rings lightly fried in seasoned batter, served with house-made garlic-lemon dip and roasted cherry tomatoes.',
    price: 550,
    category: 'Starters',
    imageUrl: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/BoxTextured/glTF-Binary/BoxTextured.glb',
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: 'Bruschetta al Pomodoro',
    description: 'Grilled sourdough crostini rubbed with garlic, topped with heirloom tomatoes, fresh basil, and extra virgin olive oil.',
    price: 450,
    category: 'Starters',
    imageUrl: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/BoxTextured/glTF-Binary/BoxTextured.glb',
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: 'Valrhona Chocolate Lava Dome',
    description: 'Warm 70% dark Valrhona chocolate cake with a molten lava center, paired with handcrafted Madagascar vanilla bean gelato.',
    price: 650,
    category: 'Desserts',
    imageUrl: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/Lantern/glTF-Binary/Lantern.glb',
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: 'Classic New York Cheesecake',
    description: 'Rich baked cream cheese on a graham cracker crust, topped with fresh raspberry coulis and wild berries.',
    price: 580,
    category: 'Desserts',
    imageUrl: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/BoxTextured/glTF-Binary/BoxTextured.glb',
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: 'Smoked Applewood Old Fashioned',
    description: 'Aged bourbon whiskey, Angostura bitters, organic maple syrup, and orange peel, infused under an applewood smoke dome.',
    price: 750,
    category: 'Drinks',
    imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/WaterBottle/glTF-Binary/WaterBottle.glb',
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: 'Fresh Organic Citrus Lemonade',
    description: 'Freshly squeezed Amalfi lemons, sparkling mineral water, organic agave syrup, and fresh mint leaves.',
    price: 350,
    category: 'Drinks',
    imageUrl: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/WaterBottle/glTF-Binary/WaterBottle.glb',
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: 'Chef 24k Gold Tomahawk Steak',
    description: 'Dry-aged USDA Prime Tomahawk ribeye wrapped in edible 24k gold leaf, served with truffle butter and smoked sea salt.',
    price: 1850,
    category: 'Specials',
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/ToyCar/glTF-Binary/ToyCar.glb',
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: 'Signature Lobster Thermidor',
    description: 'Whole Atlantic lobster baked with rich brandy cream, Gruyère cheese, tarragon, and served with truffle fries.',
    price: 2100,
    category: 'Specials',
    imageUrl: 'https://images.unsplash.com/photo-1553240799-36bbf332a5c3?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/BarramundiFish/glTF-Binary/BarramundiFish.glb',
    isAvailable: true,
    isFeatured: true,
  },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // 1. Seed Admin
    const email = process.env.ADMIN_EMAIL || 'admin@aroma.com';
    const password = process.env.ADMIN_PASSWORD || 'admin123';

    const existingAdmin = await Admin.findOne({ email });
    if (!existingAdmin) {
      await Admin.create({ email, password });
      console.log(`✅ Admin seeded: ${email}`);
    } else {
      console.log(`ℹ️  Admin already exists: ${email}`);
    }

    // 2. Overwrite / Re-seed Dishes with 12 items
    await Dish.deleteMany({});
    await Dish.insertMany(sampleDishes);
    console.log(`✅ Successfully seeded ${sampleDishes.length} items with 3D AR models across all categories!`);

    await mongoose.disconnect();
    console.log('✅ Done. Disconnected from MongoDB.');
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedDB();
