import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';
import { TbAugmentedReality, TbCube3dSphere } from 'react-icons/tb';
import {
  IoPhonePortraitOutline,
  IoAddOutline,
  IoRemoveOutline,
  IoRefreshOutline,
  IoExpandOutline,
  IoCloseOutline,
  IoPauseOutline,
  IoPlayOutline,
  IoQrCodeOutline,
} from 'react-icons/io5';

const DEFAULT_ORBIT = '0deg 58deg 115%';
const DEFAULT_FOV = '30deg';

const ARViewer = ({ glbUrl, usdzUrl, dishName, poster, price, category }) => {
  const inlineModelRef = useRef(null);
  const vrModelRef = useRef(null);

  const [isViewerReady, setIsViewerReady] = useState(false);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [canAR, setCanAR] = useState(false);
  const [arStatus, setArStatus] = useState('not-presenting');
  const [arTracking, setArTracking] = useState('tracking');
  const [isAutoRotate, setIsAutoRotate] = useState(true);
  const [isVRMode, setIsVRMode] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Prefer native Google ARCore Scene Viewer on HTTPS deployments for stable
  // plane anchoring on tables; on localhost/HTTP fallback directly to WebXR/Quick Look.
  const isPublicHttps =
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    !['localhost', '127.0.0.1'].includes(window.location.hostname);
  const arModes = isPublicHttps
    ? 'scene-viewer webxr quick-look'
    : 'webxr quick-look';

  useEffect(() => {
    let mounted = true;
    import('@google/model-viewer').then(() => {
      if (mounted) setIsViewerReady(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  // Reset states when dish model changes
  useEffect(() => {
    setIsModelLoaded(false);
    setLoadError(false);
    setCanAR(false);
    setArStatus('not-presenting');
    setArTracking('tracking');
  }, [glbUrl]);

  // Attach load/error/ar-status/ar-tracking listeners to active model-viewer
  const bindModelEvents = useCallback((el) => {
    if (!el) return () => {};

    const handleLoad = () => {
      setIsModelLoaded(true);
      setLoadError(false);
      setCanAR(Boolean(el.canActivateAR));
    };

    const handleError = () => {
      setLoadError(true);
      setIsModelLoaded(false);
    };

    const handleARStatus = (event) => {
      setCanAR(Boolean(el.canActivateAR));
      if (event?.detail?.status) {
        setArStatus(event.detail.status);
      }
    };

    const handleARTracking = (event) => {
      if (event?.detail?.status) {
        setArTracking(event.detail.status);
      }
    };

    el.addEventListener('load', handleLoad);
    el.addEventListener('error', handleError);
    el.addEventListener('ar-status', handleARStatus);
    el.addEventListener('ar-tracking', handleARTracking);

    if (el.loaded) {
      handleLoad();
    }

    return () => {
      el.removeEventListener('load', handleLoad);
      el.removeEventListener('error', handleError);
      el.removeEventListener('ar-status', handleARStatus);
      el.removeEventListener('ar-tracking', handleARTracking);
    };
  }, []);

  useEffect(() => {
    if (!isViewerReady) return;
    return bindModelEvents(inlineModelRef.current);
  }, [isViewerReady, glbUrl, bindModelEvents]);

  useEffect(() => {
    if (!isViewerReady || !isVRMode) return;
    return bindModelEvents(vrModelRef.current);
  }, [isViewerReady, isVRMode, glbUrl, bindModelEvents]);

  // Sync autoRotate property cleanly on custom element
  useEffect(() => {
    [inlineModelRef.current, vrModelRef.current].forEach((el) => {
      if (el) {
        el.autoRotate = isAutoRotate;
      }
    });
  }, [isAutoRotate, isVRMode]);

  // Close VR or QR modal with Escape key
  useEffect(() => {
    if (!isVRMode && !showQRModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsVRMode(false);
        setShowQRModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isVRMode, showQRModal]);

  if (!glbUrl) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <TbAugmentedReality className="text-5xl text-muted-dark mb-3" />
        <p className="text-muted text-sm">No 3D model available for this dish</p>
      </div>
    );
  }

  const getActiveViewer = () => (isVRMode ? vrModelRef.current : inlineModelRef.current);

  // Positive keyPresses zooms IN, negative keyPresses zooms OUT in model-viewer
  const handleZoomIn = () => {
    getActiveViewer()?.zoom?.(3);
  };

  const handleZoomOut = () => {
    getActiveViewer()?.zoom?.(-3);
  };

  const handleResetView = () => {
    const el = getActiveViewer();
    if (!el) return;
    el.cameraTarget = 'auto auto auto';
    el.cameraOrbit = DEFAULT_ORBIT;
    el.fieldOfView = DEFAULT_FOV;
    el.jumpCameraToGoal?.();
  };

  const handleARClick = async () => {
    const el = getActiveViewer() || inlineModelRef.current;
    if (el?.canActivateAR) {
      try {
        await el.activateAR();
        return;
      } catch (err) {
        console.error('AR activation error:', err);
      }
    }

    // On desktop or non-AR browsers, show a scannable QR code for mobile AR
    try {
      const dataUrl = await QRCode.toDataURL(window.location.href, {
        width: 360,
        margin: 2,
        color: {
          dark: '#C9A24B',
          light: '#1A1A1E',
        },
        errorCorrectionLevel: 'M',
      });
      setQrDataUrl(dataUrl);
    } catch (err) {
      console.error('QR generation error:', err);
    }
    setShowQRModal(true);
  };

  const isInWebXRSession =
    arStatus === 'session-started' || arStatus === 'object-placed';

  const sharedModelProps = {
    src: glbUrl,
    'ios-src': usdzUrl || undefined,
    poster: poster || undefined,
    alt: `3D model of ${dishName}`,
    ar: true,
    'ar-modes': arModes,
    'ar-scale': 'auto',
    'ar-placement': 'floor',
    'xr-environment': true,
    'camera-controls': true,
    'disable-pan': true,
    'disable-tap': true,
    bounds: 'tight',
    'camera-target': 'auto auto auto',
    'camera-orbit': DEFAULT_ORBIT,
    'min-camera-orbit': 'auto 12deg 88%',
    'max-camera-orbit': 'auto 88deg 185%',
    'field-of-view': DEFAULT_FOV,
    'min-field-of-view': '18deg',
    'max-field-of-view': '45deg',
    'interpolation-decay': '100',
    'interaction-prompt': 'none',
    'auto-rotate': isAutoRotate || undefined,
    'auto-rotate-delay': '0',
    'rotation-per-second': '24deg',
    'shadow-intensity': '1.2',
    'shadow-softness': '0.85',
    exposure: '1.05',
    'environment-image': 'neutral',
    'touch-action': 'none',
    loading: 'eager',
  };

  const renderARSessionOverlay = () => (
    <>
      {isInWebXRSession && (
        <div className="pointer-events-none fixed inset-x-0 bottom-8 flex justify-center px-4 z-50">
          <div className="px-4 py-2.5 rounded-2xl bg-charcoal/85 backdrop-blur-md border border-gold/30 text-center shadow-lg max-w-xs">
            <p className="text-xs font-medium text-gold">
              {arTracking === 'not-tracking'
                ? 'Slowly scan a well-lit textured table surface'
                : arStatus === 'object-placed'
                ? 'Dish locked to table • Drag to reposition, pinch to resize'
                : 'Point camera down at a flat table to lock dish...'}
            </p>
          </div>
        </div>
      )}
      <button
        slot="exit-webxr-ar-button"
        type="button"
        aria-label="Exit AR"
        className="mt-4 mr-4 w-10 h-10 rounded-full bg-charcoal/85 border border-white/20 text-off-white flex items-center justify-center shadow-lg"
      >
        <IoCloseOutline className="text-2xl" />
      </button>
    </>
  );

  const renderControlBar = (compact = false) => (
    <div
      className={`flex items-center gap-1.5 p-1.5 rounded-xl bg-charcoal/80 backdrop-blur-md border border-white/10 shadow-lg ${
        compact ? '' : 'px-2 py-2'
      }`}
    >
      <button
        type="button"
        onClick={handleZoomIn}
        title="Zoom In"
        aria-label="Zoom In"
        className="w-8 h-8 rounded-lg flex items-center justify-center text-off-white hover:text-gold hover:bg-white/5 transition-colors"
      >
        <IoAddOutline className="text-lg" />
      </button>
      <button
        type="button"
        onClick={handleZoomOut}
        title="Zoom Out"
        aria-label="Zoom Out"
        className="w-8 h-8 rounded-lg flex items-center justify-center text-off-white hover:text-gold hover:bg-white/5 transition-colors"
      >
        <IoRemoveOutline className="text-lg" />
      </button>
      <div className="w-px h-5 bg-white/10" />
      <button
        type="button"
        onClick={() => setIsAutoRotate((prev) => !prev)}
        title={isAutoRotate ? 'Pause Rotation' : 'Auto Rotate'}
        aria-label={isAutoRotate ? 'Pause Rotation' : 'Auto Rotate'}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-off-white hover:text-gold hover:bg-white/5 transition-colors"
      >
        {isAutoRotate ? (
          <IoPauseOutline className="text-base" />
        ) : (
          <IoPlayOutline className="text-base" />
        )}
      </button>
      <button
        type="button"
        onClick={handleResetView}
        title="Reset View"
        aria-label="Reset View"
        className="w-8 h-8 rounded-lg flex items-center justify-center text-off-white hover:text-gold hover:bg-white/5 transition-colors"
      >
        <IoRefreshOutline className="text-base" />
      </button>
    </div>
  );

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="space-y-4"
      >
        {/* 3D Model Viewer Stage */}
        <div className="relative aspect-square rounded-2xl overflow-hidden bg-gradient-to-b from-surface via-charcoal/90 to-surface border border-white/[0.08]">
          {isViewerReady && !loadError ? (
            <model-viewer
              ref={inlineModelRef}
              {...sharedModelProps}
              style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
            >
              <div slot="progress-bar" className="w-full h-1 bg-surface">
                <div className="h-full bg-gold animate-shimmer" />
              </div>
              {renderARSessionOverlay()}
            </model-viewer>
          ) : loadError ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3">
              <TbCube3dSphere className="text-4xl text-muted-dark" />
              <p className="text-sm text-muted">Unable to render 3D model</p>
              <button
                type="button"
                onClick={() => setLoadError(false)}
                className="btn-gold-outline py-2 px-4 text-xs"
              >
                Retry 3D View
              </button>
            </div>
          ) : null}

          {/* Top-left Status Badge */}
          <div className="absolute top-3 left-3 pointer-events-none">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-charcoal/75 backdrop-blur-md border border-gold/25 text-[11px] font-medium text-gold">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isModelLoaded ? 'bg-emerald-400' : 'bg-gold animate-pulse'
                }`}
              />
              {isModelLoaded ? '3D Ready' : 'Loading 3D...'}
            </span>
          </div>

          {/* Top-right Expand to Fullscreen VR View */}
          <button
            type="button"
            onClick={() => setIsVRMode(true)}
            title="Open Fullscreen 360° VR View"
            aria-label="Open Fullscreen 360° VR View"
            className="absolute top-3 right-3 px-2.5 py-1.5 rounded-xl bg-charcoal/80 backdrop-blur-md border border-white/10 text-xs font-medium text-off-white hover:text-gold hover:border-gold/40 transition-colors flex items-center gap-1.5"
          >
            <IoExpandOutline className="text-sm" />
            <span>360° VR</span>
          </button>

          {/* Bottom-center Interactive Controls */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
            {renderControlBar(true)}
          </div>

          {/* Subtle Gesture Hint */}
          <motion.div
            initial={{ opacity: 0.95 }}
            animate={{ opacity: 0 }}
            transition={{ delay: 3.5, duration: 0.8 }}
            className="absolute top-12 left-1/2 -translate-x-1/2 whitespace-nowrap
                       px-3 py-1 bg-charcoal/75 backdrop-blur-md rounded-full
                       text-muted text-[11px] flex items-center gap-1.5 pointer-events-none"
          >
            <IoPhonePortraitOutline />
            <span>Drag to rotate • Pinch or scroll to zoom</span>
          </motion.div>
        </div>

        {/* Action Buttons: Fullscreen VR Studio + Native Tabletop AR */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <motion.button
            type="button"
            onClick={() => setIsVRMode(true)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-gold w-full py-3.5 text-sm"
          >
            <TbCube3dSphere className="text-xl" />
            <span>Interactive VR / 360°</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={handleARClick}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="btn-gold-outline w-full py-3.5 text-sm"
          >
            <TbAugmentedReality className="text-xl" />
            <span>{canAR ? 'View on Table (AR)' : 'AR on Phone'}</span>
          </motion.button>
        </div>

        <p className="text-center text-muted-dark text-xs">
          {canAR
            ? 'Tap "View on Table (AR)" and point your camera at a flat, well-lit table'
            : 'Use Interactive VR / 360° on any screen, or scan with a phone for camera AR'}
        </p>
      </motion.div>

      {/* Fullscreen Interactive VR / 360° Studio Modal */}
      <AnimatePresence>
        {isVRMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-charcoal flex flex-col"
          >
            {/* Studio Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-white/[0.08] bg-surface/60 backdrop-blur-md">
              <div>
                <div className="flex items-center gap-2">
                  {category && (
                    <span className="px-2 py-0.5 bg-maroon/30 border border-maroon/40 rounded text-[10px] uppercase tracking-wider text-off-white/80">
                      {category}
                    </span>
                  )}
                  <span className="text-gold text-xs font-medium uppercase tracking-wider">
                    360° Interactive VR Stage
                  </span>
                </div>
                <h2 className="font-serif text-lg sm:text-xl font-bold text-off-white mt-0.5">
                  {dishName}
                  {price !== undefined && (
                    <span className="text-gold font-sans text-base ml-3">
                      ₹{Number(price).toFixed(0)}
                    </span>
                  )}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setIsVRMode(false)}
                aria-label="Close 360° VR View"
                className="w-10 h-10 rounded-full bg-surface border border-white/10 flex items-center justify-center text-off-white hover:text-gold hover:border-gold/40 transition-colors"
              >
                <IoCloseOutline className="text-2xl" />
              </button>
            </div>

            {/* Fullscreen 3D Canvas */}
            <div className="relative flex-1 bg-gradient-dark overflow-hidden">
              {isViewerReady && (
                <model-viewer
                  ref={vrModelRef}
                  {...sharedModelProps}
                  style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
                >
                  <div slot="progress-bar" className="w-full h-1 bg-surface">
                    <div className="h-full bg-gold animate-shimmer" />
                  </div>
                  {renderARSessionOverlay()}
                </model-viewer>
              )}

              {/* Bottom Controls & Optional AR Trigger */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-wrap items-center justify-center gap-3 px-4 w-full">
                {renderControlBar()}
                {canAR && (
                  <button
                    type="button"
                    onClick={handleARClick}
                    className="btn-gold py-2.5 px-5 text-sm"
                  >
                    <TbAugmentedReality className="text-lg" />
                    <span>Launch Camera AR</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile AR QR Modal for Desktop / Non-AR Devices */}
      <AnimatePresence>
        {showQRModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowQRModal(false)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card max-w-sm w-full p-6 text-center space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-gold font-serif font-semibold">
                  <IoQrCodeOutline className="text-xl" />
                  <span>Place on Your Table (AR)</span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQRModal(false)}
                  className="p-1 text-muted hover:text-off-white"
                  aria-label="Close modal"
                >
                  <IoCloseOutline className="text-xl" />
                </button>
              </div>

              <p className="text-xs text-muted leading-relaxed">
                Camera AR runs on mobile phones (iPhone Safari / Android Chrome). Scan this QR code
                on a phone to view <strong className="text-off-white">{dishName}</strong> on your table:
              </p>

              {qrDataUrl && (
                <div className="flex justify-center">
                  <img
                    src={qrDataUrl}
                    alt={`QR code for ${dishName}`}
                    className="w-48 h-48 rounded-xl border border-gold/30 p-2 bg-surface"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowQRModal(false);
                  setIsVRMode(true);
                }}
                className="btn-gold w-full py-3 text-sm"
              >
                <TbCube3dSphere className="text-lg" />
                <span>Open Fullscreen 360° VR Here</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ARViewer;
