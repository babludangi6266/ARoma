import { motion } from 'framer-motion';
import { IoRestaurantOutline } from 'react-icons/io5';

const Header = () => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      className="sticky top-0 z-50 backdrop-blur-xl bg-charcoal/80 border-b border-white/[0.06]"
    >
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <motion.div
            whileHover={{ rotate: 15 }}
            transition={{ type: 'spring', stiffness: 300 }}
            className="w-10 h-10 rounded-xl bg-gradient-gold flex items-center justify-center shadow-glow-gold"
          >
            <IoRestaurantOutline className="text-charcoal text-xl" />
          </motion.div>
          <div>
            <h1 className="font-serif text-2xl font-bold tracking-wide">
              <span className="text-gradient-gold">AR</span>
              <span className="text-off-white">oma</span>
            </h1>
            <p className="text-muted text-[10px] uppercase tracking-[0.3em] -mt-0.5">
              Fine Dining Experience
            </p>
          </div>
        </div>

        {/* Subtle accent */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="hidden sm:flex items-center gap-2 text-muted text-xs"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" />
          <span className="uppercase tracking-widest">Menu</span>
        </motion.div>
      </div>

      {/* Gold accent line */}
      <div className="gold-divider" />
    </motion.header>
  );
};

export default Header;
