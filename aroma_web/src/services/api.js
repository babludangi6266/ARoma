import { DEMO_CATEGORIES, DEMO_DISHES } from '../data/demoDishes';

// ─── Standalone Demo Data API ───────────────────────────────
// Serves curated hardcoded dishes directly so aroma_web runs
// reliably for live restaurant demos with zero backend latency.

export const getDishes = async (category = null) => {
  const available = DEMO_DISHES.filter((dish) => dish.isAvailable);
  if (category && category !== 'All') {
    return available.filter((dish) => dish.category === category);
  }
  return available;
};

export const getDish = async (id) => {
  const dish = DEMO_DISHES.find((item) => item._id === id);
  if (!dish) {
    throw new Error('Dish not found');
  }
  return dish;
};

export const getCategories = async () => {
  const present = new Set(
    DEMO_DISHES.filter((d) => d.isAvailable).map((d) => d.category)
  );
  return DEMO_CATEGORIES.filter((cat) => present.has(cat));
};

export const getFeaturedDishes = async () => {
  return DEMO_DISHES.filter((dish) => dish.isAvailable && dish.isFeatured);
};
