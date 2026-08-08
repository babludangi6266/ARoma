import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { TbAugmentedReality } from 'react-icons/tb';
import { IoPhonePortraitOutline } from 'react-icons/io5';

const ARViewer = ({ glbUrl, usdzUrl, dishName, poster }) => {
  const modelRef = useRef(null);

  useEffect(() => {
    // Dynamically import model-viewer (web component)
    import('@google/model-viewer');
  }, []);

  if (!glbUrl) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <TbAugmentedReality className="text-5xl text-muted-dark mb-3" />
        <p className="text-muted text-sm">No 3D model available for this dish</p>
      </div>
    );
  }

  const handleARClick = () => {
    if (modelRef.current?.canActivateAR) {
      modelRef.current.activateAR();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3 }}
      className="space-y-4"
    >
      {/* 3D Model Viewer */}
      <div className="relative aspect-square rounded-2xl overflow-hidden bg-surface border border-white/[0.06]">
        <model-viewer
          ref={modelRef}
          src={glbUrl}
          ios-src={usdzUrl || undefined}
          poster={poster || undefined}
          alt={`3D model of ${dishName}`}
          ar
          ar-modes="webxr scene-viewer quick-look"
          camera-controls
          auto-rotate
          auto-rotate-delay="0"
          rotation-per-second="30deg"
          shadow-intensity="1"
          shadow-softness="0.8"
          exposure="1"
          environment-image="neutral"
          loading="eager"
          style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
        >
          {/* Loading state */}
          <div slot="progress-bar" className="w-full h-1 bg-surface">
            <div className="h-full bg-gold animate-shimmer" />
          </div>
        </model-viewer>

        {/* Instruction overlay (subtle) */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ delay: 3, duration: 1 }}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 
                     px-3 py-1.5 bg-charcoal/70 backdrop-blur-md rounded-full
                     text-muted text-xs flex items-center gap-1.5 pointer-events-none"
        >
          <IoPhonePortraitOutline />
          <span>Drag to rotate • Pinch to zoom</span>
        </motion.div>
      </div>

      {/* AR Button */}
      <motion.button
        onClick={handleARClick}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full relative overflow-hidden group"
      >
        <div className="btn-gold-outline w-full py-4 text-base animate-pulse-gold">
          <TbAugmentedReality className="text-xl" />
          <span>View in AR</span>
        </div>

        {/* Shimmer effect on hover */}
        <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full 
                        transition-transform duration-700 bg-gradient-to-r from-transparent 
                        via-gold/10 to-transparent pointer-events-none" />
      </motion.button>

      <p className="text-center text-muted-dark text-xs">
        Point your camera at a flat surface to place the dish
      </p>
    </motion.div>
  );
};

export default ARViewer;
