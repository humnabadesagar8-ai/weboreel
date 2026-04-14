import React from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, ChevronDown, User } from 'lucide-react';

const reelContent = [
  {
    title: "AGI & Neural Webs",
    description: "Witness the synthetic connections forming intelligence. Nodes spark as data flows through the digital fabric.",
  },
  {
    title: "World Models",
    description: "The AI builds a simulation of reality within its weights. Particles coalesce to form mental representations.",
  },
  {
    title: "Agentic Systems",
    description: "Autonomous agents dynamically interact with the environment, pursuing objectives and self-correcting.",
  },
  {
    title: "The Latent Space",
    description: "Your digital footprint in the void. Input your perspective and shape the final narrative of this intelligent web.",
  }
];

export default function UIOverlay({ activeReel, totalReels, isAudioMuted, setIsAudioMuted }) {
  const content = reelContent[activeReel] || reelContent[0];

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none', // Let clicks pass through to 3D canvas
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '2rem',
      zIndex: 10
    }}>
      
      {/* Header */}
      <div className="overlay-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontWeight: 800, fontSize: '1.5rem', letterSpacing: '0.1em' }} className="title-glow">
          // AI.WEBOREEL
        </h2>
        
        <div style={{ display: 'flex', gap: '1rem', pointerEvents: 'auto' }}>
          {/* User Bar */}
          <button 
            className="glass"
            style={{
              border: 'none',
              borderRadius: '999px',
              padding: '0 1rem',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
              color: 'white',
              fontWeight: 600
            }}
            onClick={() => alert("User profile clicked!")}
          >
            <User size={20} />
            <span style={{ fontSize: '0.9rem' }}>Guest User</span>
          </button>

          {/* Volume Control */}
          <button 
            onClick={() => setIsAudioMuted(!isAudioMuted)}
            className="glass"
            style={{
              border: 'none',
              borderRadius: '50%',
              width: '48px',
              height: '48px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'white'
            }}
          >
            {isAudioMuted ? <VolumeX size={24} /> : <Volume2 size={24} />}
          </button>
        </div>
      </div>

      {/* Main Content (Animated on Reel Change) */}
      <motion.div
        className="overlay-content"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.6 }}
        style={{
          maxWidth: '500px',
          paddingBottom: '4rem'
        }}
      >
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '1rem'
        }}>
          {Array.from({ length: totalReels }).map((_, i) => (
            <div 
              key={i}
              style={{
                height: '4px',
                flex: 1,
                background: i === activeReel ? 'rgba(139, 92, 246, 1)' : 'rgba(255, 255, 255, 0.2)',
                borderRadius: '2px',
                transition: 'background 0.3s ease'
              }}
            />
          ))}
        </div>

        <h1 style={{ 
          fontSize: '3.5rem', 
          fontWeight: 800, 
          lineHeight: 1.1,
          marginBottom: '1rem',
          background: 'linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          {content.title}
        </h1>
        
        <p style={{ 
          fontSize: '1.25rem', 
          color: 'var(--text-secondary)',
          lineHeight: 1.5
        }}>
          {content.description}
        </p>

        {/* Scroll Indicator */}
        {activeReel < totalReels - 1 && (
          <motion.div 
            animate={{ y: [0, 10, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
            style={{ 
              marginTop: '2rem', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              color: 'var(--primary-glow)'
            }}
          >
            <ChevronDown size={24} />
            <span style={{ fontSize: '0.9rem', fontWeight: 600, letterSpacing: '0.05em' }}>
              SCROLL FOR MORE
            </span>
          </motion.div>
        )}
      </motion.div>

    </div>
  );
}
