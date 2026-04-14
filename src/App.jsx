import React, { useState, useEffect, useRef, Suspense } from 'react';
import Experience from './components/Experience';
import UIOverlay from './components/UIOverlay';
import AudioManager from './components/AudioManager';
import { motion, AnimatePresence } from 'framer-motion';
import { Play } from 'lucide-react';
import './index.css';

const REEL_COUNT = 4;

function App() {
  const [activeReel, setActiveReel] = useState(0);
  const [isAudioMuted, setIsAudioMuted] = useState(false); // Unmuted by default, but requires interaction
  const [hasStarted, setHasStarted] = useState(false);
  const isTransitioning = useRef(false);

  const handleNextReel = () => {
    if (activeReel < REEL_COUNT - 1 && !isTransitioning.current) {
      isTransitioning.current = true;
      setActiveReel(prev => prev + 1);
      setTimeout(() => { isTransitioning.current = false; }, 800); // 0.8s cooldown
    }
  };

  const handlePrevReel = () => {
    if (activeReel > 0 && !isTransitioning.current) {
      isTransitioning.current = true;
      setActiveReel(prev => prev - 1);
      setTimeout(() => { isTransitioning.current = false; }, 800);
    }
  };

  useEffect(() => {
    if (!hasStarted) return;

    let touchStartY = 0;
    let touchEndY = 0;

    const onWheel = (e) => {
      // Prevent rapid fire
      if (Math.abs(e.deltaY) < 20) return;
      if (e.deltaY > 0) handleNextReel();
      else handlePrevReel();
    };

    const onTouchStart = (e) => {
      touchStartY = e.changedTouches[0].screenY;
    };

    const onTouchEnd = (e) => {
      touchEndY = e.changedTouches[0].screenY;
      const swipeDist = touchStartY - touchEndY;
      if (swipeDist > 50) handleNextReel(); // swipe up
      if (swipeDist < -50) handlePrevReel(); // swipe down
    };

    const onKeyDown = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') handleNextReel();
      if (e.key === 'ArrowUp' || e.key === 'PageUp') handlePrevReel();
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeReel, hasStarted]);

  return (
    <>
      <AnimatePresence>
        {!hasStarted && (
          <motion.div 
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="start-screen glass"
          >
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <button 
                className="start-button glass"
                onClick={() => {
                  // Unlock AudioContext for iOS
                  const AudioContext = window.AudioContext || window.webkitAudioContext;
                  if (AudioContext) {
                    const ctx = new AudioContext();
                    ctx.resume().then(() => ctx.close());
                  }

                  // Request DeviceOrientation for gyro (iOS 13+)
                  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
                    DeviceOrientationEvent.requestPermission()
                      .then(() => setHasStarted(true))
                      .catch((err) => {
                        console.error(err);
                        setHasStarted(true); // Fallback
                      });
                  } else {
                    setHasStarted(true);
                  }
                }}
              >
                <Play size={32} fill="currentColor" />
                <span>Enter Experience</span>
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {hasStarted && <AudioManager isMuted={isAudioMuted} activeReel={activeReel} />}
      
      <div className="canvas-container">
        <Suspense fallback={
          <div className="loading-screen">
            <span className="loader"></span>
          </div>
        }>
          <Experience activeReel={activeReel} />
        </Suspense>
      </div>

      {hasStarted && (
        <AnimatePresence mode="wait">
          <UIOverlay 
            key={activeReel} 
            activeReel={activeReel} 
            totalReels={REEL_COUNT}
            isAudioMuted={isAudioMuted}
            setIsAudioMuted={setIsAudioMuted}
          />
        </AnimatePresence>
      )}
    </>
  );
}

export default App;
