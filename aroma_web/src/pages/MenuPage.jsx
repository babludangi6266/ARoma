import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import CategoryFilter from '../components/CategoryFilter';
import DishGrid from '../components/DishGrid';
import { getDishes, getCategories } from '../services/api';

const MenuPage = () => {
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryTick, setRetryTick] = useState(0);

  // Fetch categories on mount
  useEffect(() => {
    let active = true;
    const fetchCategories = async () => {
      try {
        const data = await getCategories();
        if (active) setCategories(data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
    return () => {
      active = false;
    };
  }, []);

  // Fetch dishes when category changes or retry is triggered
  useEffect(() => {
    let active = true;
    const fetchDishes = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getDishes(activeCategory);
        if (active) setDishes(data);
      } catch (err) {
        console.error('Error fetching dishes:', err);
        if (active) setError('Unable to load menu. Please try again.');
      } finally {
        if (active) setIsLoading(false);
      }
    };
    fetchDishes();
    return () => {
      active = false;
    };
  }, [activeCategory, retryTick]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-charcoal"
    >
      <Header />

      <main className="max-w-6xl mx-auto pb-12">
        {/* Hero Section */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="text-center py-8 px-4"
        >
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-off-white">
            Our <span className="text-gradient-gold">Menu</span>
          </h2>
          <p className="mt-2 text-muted text-sm max-w-md mx-auto">
            Explore our curated selection of dishes. Tap any item to inspect it in
            interactive 360° VR or place it on your table in augmented reality.
          </p>
        </motion.section>

        {/* Category Filter */}
        <CategoryFilter
          categories={categories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
        />

        <div className="gold-divider mx-4 my-2" />

        {/* Error State */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-4 mt-4 p-4 rounded-xl bg-maroon/20 border border-maroon/40 text-center"
          >
            <p className="text-off-white text-sm">{error}</p>
            <button
              onClick={() => setRetryTick((t) => t + 1)}
              className="mt-2 text-gold text-sm underline hover:no-underline"
            >
              Try Again
            </button>
          </motion.div>
        )}

        {/* Dish Grid */}
        <section className="mt-6">
          <DishGrid dishes={dishes} isLoading={isLoading} />
        </section>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-16 text-center px-4 space-y-1"
        >
          <div className="gold-divider mx-4 mb-6" />
          <p className="text-muted-dark text-xs uppercase tracking-widest">
            ARoma — Dine with vision
          </p>
          <p className="text-muted-dark/70 text-[11px]">
            3D food scans courtesy of Code for FUKUI (xrgourmet, CC BY 4.0)
          </p>
        </motion.footer>
      </main>
    </motion.div>
  );
};

export default MenuPage;
