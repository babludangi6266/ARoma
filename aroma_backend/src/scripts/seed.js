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
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/Avocado/glTF-Binary/Avocado.glb',
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: 'Artisan Wagyu Cheeseburger',
    description: 'Aged Wagyu beef patty, melted smoked cheddar, caramelized onions, truffle aioli, served on a toasted brioche bun.',
    price: 1250,
    category: 'Mains',
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Cake/glTF-Binary/Cake.glb',
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: 'Wood-Fired Burrata Pizza',
    description: 'Neapolitan sourdough pizza topped with San Marzano tomato sauce, fresh creamy burrata, basil oil, and toasted pine nuts.',
    price: 950,
    category: 'Mains',
    imageUrl: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/Avocado/glTF-Binary/Avocado.glb',
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: 'Valrhona Chocolate Lava Dome',
    description: 'Warm 70% dark Valrhona chocolate cake with a molten lava center, paired with handcrafted Madagascar vanilla bean gelato.',
    price: 650,
    category: 'Desserts',
    imageUrl: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Cake/glTF-Binary/Cake.glb',
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: 'Smoked Applewood Old Fashioned',
    description: 'Aged bourbon whiskey, Angostura bitters, organic maple syrup, and orange peel, infused under an applewood smoke dome.',
    price: 750,
    category: 'Drinks',
    imageUrl: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&auto=format&fit=crop',
    modelUrl: 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/main/2.0/Avocado/glTF-Binary/Avocado.glb',
    isAvailable: true,
    isFeatured: false,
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

    // 2. Seed Dishes
    const dishCount = await Dish.countDocuments();
    if (dishCount === 0) {
      await Dish.insertMany(sampleDishes);
      console.log(`✅ Seeded ${sampleDishes.length} sample dishes with 3D AR models!`);
    } else {
      console.log(`ℹ️  Database already contains ${dishCount} dishes.`);
    }

    await mongoose.disconnect();
    console.log('✅ Done. Disconnected from MongoDB.');
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedDB();
