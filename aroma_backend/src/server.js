require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const Admin = require('./models/Admin');
const Dish = require('./models/Dish');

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

// Import routes
const authRoutes = require('./routes/authRoutes');
const dishRoutes = require('./routes/dishRoutes');
const qrRoutes = require('./routes/qrRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ─── Middleware ──────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'https://adminaroma-ar.vercel.app',
  'https://aromaar.vercel.app',
  process.env.FRONTEND_URL,
  process.env.ADMIN_URL,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, curl, Postman)
      if (!origin) return callback(null, true);
      if (
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app') ||
        origin.startsWith('http://localhost:')
      ) {
        return callback(null, true);
      }
      return callback(null, true); // Allow during dev/testing
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Routes ─────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/dishes', dishRoutes);
app.use('/api/qr', qrRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// ─── Start Server ───────────────────────────────────────────
const startServer = async () => {
  try {
    await connectDB();

    // Auto-seed admin user if none exists
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      const email = process.env.ADMIN_EMAIL || 'admin@aroma.com';
      const password = process.env.ADMIN_PASSWORD || 'admin123';
      await Admin.create({ email, password });
      console.log(`✅ Admin auto-seeded: ${email}`);
    }

    // Auto-seed sample dishes with 3D models if none exist
    const dishCount = await Dish.countDocuments();
    if (dishCount === 0) {
      await Dish.insertMany(sampleDishes);
      console.log(`✅ Auto-seeded ${sampleDishes.length} sample dishes with 3D AR models!`);
    }

    app.listen(PORT, () => {
      console.log(`\n🍽️  ARoma Backend running on http://localhost:${PORT}`);
      console.log(`   Health: http://localhost:${PORT}/api/health`);
      console.log(`   Dishes: http://localhost:${PORT}/api/dishes\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
