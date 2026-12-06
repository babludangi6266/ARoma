import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { IoEyeOutline } from 'react-icons/io5';
import { TbAugmentedReality } from 'react-icons/tb';

const DishCard = ({ dish, index }) => {
  const navigate = useNavigate();

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{
        duration: 0.5,
        delay: index * 0.08,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      whileHover={{ y: -4 }}
      onClick={() => navigate(`/dish/${dish._id}`)}
      className="glass-card cursor-pointer group overflow-hidden"
    >
      {/* Image Container */}
      <div className="relative aspect-[4/3] overflow-hidden">
        {dish.imageUrl ? (
          <img
            src={dish.imageUrl}
            alt={dish.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full bg-surface flex items-center justify-center">
            <IoEyeOutline className="text-4xl text-muted-dark" />
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-transparent to-transparent" />

        {/* AR Badge */}
        {dish.modelUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 + index * 0.08 }}
            className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1.5 
                       bg-charcoal/70 backdrop-blur-md rounded-lg border border-gold/30
                       text-gold text-xs font-medium"
          >
            <TbAugmentedReality className="text-sm" />
            <span>AR</span>
          </motion.div>
        )}

        {/* Category Tag & Dietary Indicator */}
        <div className="absolute bottom-3 left-3 flex items-center gap-2">
          {typeof dish.isVeg === 'boolean' && (
            <span
              title={dish.isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
              className={`w-5 h-5 rounded bg-charcoal/85 backdrop-blur-sm border flex items-center justify-center ${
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
          <span className="px-2.5 py-1 bg-maroon/80 backdrop-blur-sm rounded-md text-[11px] 
                          font-medium text-off-white/90 uppercase tracking-wider">
            {dish.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-serif text-lg font-semibold text-off-white group-hover:text-gold 
                       transition-colors duration-300 line-clamp-1">
          {dish.name}
        </h3>

        {dish.description && (
          <p className="mt-1.5 text-muted text-sm line-clamp-2 leading-relaxed">
            {dish.description}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between">
          <span className="font-sans text-xl font-bold text-gold">
            ₹{dish.price.toFixed(0)}
          </span>

          {dish.modelUrl && (
            <motion.span
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="text-[11px] text-gold/70 uppercase tracking-wider font-medium"
            >
              View in AR →
            </motion.span>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export default DishCard;
