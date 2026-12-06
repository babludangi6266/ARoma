import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { IoArrowBack, IoRestaurantOutline } from 'react-icons/io5';
import { TbAugmentedReality } from 'react-icons/tb';
import ARViewer from '../components/ARViewer';
import LoadingSpinner from '../components/LoadingSpinner';
import { getDish } from '../services/api';

const DishDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dish, setDish] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAR, setShowAR] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchDish = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getDish(id);
        if (active) setDish(data);
      } catch (err) {
        console.error('Error fetching dish:', err);
        if (active) {
          setDish(null);
          setError(err.message === 'Dish not found' ? 'not-found' : 'fetch-error');
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };
    fetchDish();
    return () => {
      active = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-charcoal flex items-center justify-center">
        <LoadingSpinner text="Loading dish details..." />
      </div>
    );
  }

  if (!dish) {
    return (
      <div className="min-h-screen bg-charcoal flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-muted text-lg">
          {error === 'fetch-error'
            ? 'Unable to load dish details. Please try again.'
            : 'Dish not found'}
        </p>
        <button onClick={() => navigate('/')} className="btn-gold-outline">
          Back to Menu
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-charcoal"
    >
      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        onClick={() => navigate('/')}
        aria-label="Back to Menu"
        className="fixed top-4 left-4 z-40 w-10 h-10 flex items-center justify-center
                   bg-charcoal/70 backdrop-blur-md rounded-full border border-white/[0.1]
                   text-off-white hover:border-gold/30 hover:text-gold transition-colors"
      >
        <IoArrowBack className="text-lg" />
      </motion.button>

      {/* Hero Image */}
      <div className="relative h-[45vh] sm:h-[50vh] overflow-hidden">
        {dish.imageUrl ? (
          <motion.img
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.8 }}
            src={dish.imageUrl}
            alt={dish.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-surface flex items-center justify-center">
            <IoRestaurantOutline className="text-6xl text-muted-dark" />
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />

        {/* Featured badge */}
        {dish.isFeatured && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="absolute top-4 right-4 px-3 py-1.5 bg-gradient-gold rounded-full
                       text-charcoal text-xs font-bold uppercase tracking-wider"
          >
            ★ Chef&apos;s Special
          </motion.div>
        )}
      </div>

      {/* Content */}
      <div className="relative -mt-16 max-w-2xl mx-auto px-4 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="glass-card p-6 space-y-5"
        >
          {/* Category & Price Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {typeof dish.isVeg === 'boolean' && (
                <span
                  title={dish.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
                  className={`w-5 h-5 rounded bg-surface border flex items-center justify-center ${
                    dish.isVeg ? 'border-emerald-500' : 'border-red-500'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      dish.isVeg ? 'bg-emerald-400' : 'bg-red-500'
                    }`}
                  />
                </span>
              )}
              <span className="px-3 py-1 bg-maroon/30 border border-maroon/40 rounded-lg 
                             text-xs font-medium text-off-white/80 uppercase tracking-wider">
                {dish.category}
              </span>
            </div>
            <span className="font-sans text-3xl font-bold text-gold">
              ₹{dish.price.toFixed(0)}
            </span>
          </div>

          {/* Dish Name */}
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-off-white leading-tight">
            {dish.name}
          </h1>

          {/* Description */}
          {dish.description && (
            <p className="text-muted leading-relaxed text-base">
              {dish.description}
            </p>
          )}

          <div className="gold-divider" />

          {/* AR / VR Section */}
          {dish.modelUrl && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <TbAugmentedReality className="text-2xl text-gold" />
                <div>
                  <h3 className="font-serif text-lg font-semibold text-off-white">
                    3D, VR &amp; Augmented Reality
                  </h3>
                  <p className="text-muted text-xs">
                    Rotate, zoom, inspect in 360° VR, or place on your table in AR
                  </p>
                </div>
              </div>

              {!showAR ? (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowAR(true)}
                  className="w-full relative overflow-hidden group"
                >
                  <div className="btn-gold-outline w-full py-4 text-base animate-pulse-gold">
                    <TbAugmentedReality className="text-xl" />
                    <span>Load 3D Model &amp; AR</span>
                  </div>
                </motion.button>
              ) : (
                <ARViewer
                  glbUrl={dish.modelUrl}
                  usdzUrl={dish.usdzUrl}
                  dishName={dish.name}
                  poster={dish.imageUrl}
                  price={dish.price}
                  category={dish.category}
                />
              )}
            </div>
          )}

          {!dish.modelUrl && (
            <div className="flex items-center gap-3 p-4 bg-surface/50 rounded-xl border border-white/[0.04]">
              <TbAugmentedReality className="text-2xl text-muted-dark" />
              <div>
                <p className="text-muted text-sm">AR preview coming soon</p>
                <p className="text-muted-dark text-xs">3D model not yet available for this dish</p>
              </div>
            </div>
          )}
        </motion.div>

        {/* Back to Menu */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 text-center"
        >
          <button
            onClick={() => navigate('/')}
            className="text-muted hover:text-gold text-sm transition-colors"
          >
            ← Back to Menu
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default DishDetailPage;
