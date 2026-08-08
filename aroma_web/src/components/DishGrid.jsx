import { AnimatePresence, motion } from 'framer-motion';
import DishCard from './DishCard';

const DishGrid = ({ dishes, isLoading }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 px-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="glass-card overflow-hidden">
            <div className="aspect-[4/3] shimmer-bg" />
            <div className="p-4 space-y-3">
              <div className="h-5 w-3/4 shimmer-bg rounded" />
              <div className="h-4 w-full shimmer-bg rounded" />
              <div className="h-4 w-1/2 shimmer-bg rounded" />
              <div className="h-6 w-1/4 shimmer-bg rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!dishes || dishes.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-20 px-4"
      >
        <p className="text-muted text-lg font-serif">No dishes found</p>
        <p className="text-muted-dark text-sm mt-2">
          Try selecting a different category
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 px-4"
    >
      <AnimatePresence mode="popLayout">
        {dishes.map((dish, index) => (
          <DishCard key={dish._id} dish={dish} index={index} />
        ))}
      </AnimatePresence>
    </motion.div>
  );
};

export default DishGrid;
