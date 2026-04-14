import React, { useEffect, useRef } from 'react';

// Frequencies for our 4 reels
const PROFILES = {
  0: { freq: 1200, lfoFreq: 0.5, lfoDepth: 100, filterFreq: 1500, filterType: 'lowpass', type: 'sine' }, // Neural
  1: { freq: 65,  lfoFreq: 0.1, lfoDepth: 20, filterFreq: 200, filterType: 'lowpass', type: 'sine' },  // World
  2: { freq: 220, lfoFreq: 4.0, lfoDepth: 300, filterFreq: 800, filterType: 'lowpass', type: 'square' }, // Agentic
  3: { freq: 329.63, lfoFreq: 0.2, lfoDepth: 50, filterFreq: 2000, filterType: 'lowpass', type: 'triangle' } // User
};

export default function AudioManager({ isMuted, activeReel }) {
  const audioCtxRef = useRef(null);
  const coreOscRef = useRef(null);
  const lfoRef = useRef(null);
  const lfoDepthRef = useRef(null);
  const filterRef = useRef(null);
  const mainGainRef = useRef(null);

  // Synth 2 (for chords on User Reel)
  const minorOscRef = useRef(null);
  const minorGainRef = useRef(null);

  useEffect(() => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    
    // Initialize standard context
    const ctx = new AudioContext();
    audioCtxRef.current = ctx;
    
    const now = ctx.currentTime;

    // Filters and Gains
    const filter = ctx.createBiquadFilter();
    filterRef.current = filter;

    const mainGain = ctx.createGain();
    mainGainRef.current = mainGain;
    mainGain.gain.setValueAtTime(0.15, now);

    // Core Oscillator
    const coreOsc = ctx.createOscillator();
    coreOscRef.current = coreOsc;

    // LFO to modulate filter and frequency slightly
    const lfo = ctx.createOscillator();
    lfoRef.current = lfo;
    
    const lfoDepth = ctx.createGain();
    lfoDepthRef.current = lfoDepth;

    // Additional oscillators for chords (Reel 4)
    const minorOsc = ctx.createOscillator();
    minorOscRef.current = minorOsc;
    minorOsc.type = 'triangle';
    minorOsc.frequency.setValueAtTime(415.30, now); // G#4 (Major 3rd of E)
    
    const minorGain = ctx.createGain();
    minorGainRef.current = minorGain;
    minorGain.gain.setValueAtTime(0, now); // Muted initially

    // Routing
    lfo.connect(lfoDepth);
    lfoDepth.connect(filter.frequency); // Modulates filter cutoff

    coreOsc.connect(filter);
    minorOsc.connect(minorGain);
    minorGain.connect(filter);
    
    // Master volume leveling to prevent clipping
    const finalGain = ctx.createGain();
    finalGain.gain.setValueAtTime(0.4, now);
    
    filter.connect(mainGain);
    mainGain.connect(finalGain);
    finalGain.connect(ctx.destination);

    // Initial config based on activeReel
    const profile = PROFILES[activeReel] || PROFILES[0];
    coreOsc.type = profile.type;
    coreOsc.frequency.setValueAtTime(profile.freq, now);
    filter.type = profile.filterType;
    filter.frequency.setValueAtTime(profile.filterFreq, now);
    lfo.frequency.setValueAtTime(profile.lfoFreq, now);
    lfoDepth.gain.setValueAtTime(profile.lfoDepth, now);

    // Start all
    coreOsc.start();
    lfo.start();
    minorOsc.start();

    return () => {
      coreOsc.stop();
      minorOsc.stop();
      lfo.stop();
      ctx.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once for initialization

  // Handle Reel changes dynamically
  useEffect(() => {
    if (!audioCtxRef.current || !coreOscRef.current) return;
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended' && !isMuted) {
      // Don't modify audio params if completely suspended by browser
      // Wait for it to resume
    }

    const now = ctx.currentTime;
    const profile = PROFILES[activeReel] || PROFILES[0];

    // Smooth Lerp using exponentialRampToValueAtTime to prevent clicking/popping
    const timeToRamp = 1.5; // 1.5 second smooth transition

    const coreOsc = coreOscRef.current;
    // For type we just switch (osc types can't be ramped) but we do it gracefully
    if (coreOsc.type !== profile.type) {
        coreOsc.type = profile.type;
    }

    coreOsc.frequency.setTargetAtTime(profile.freq, now, timeToRamp / 3);
    
    filterRef.current.type = profile.filterType;
    filterRef.current.frequency.setTargetAtTime(profile.filterFreq, now, timeToRamp / 3);
    
    lfoRef.current.frequency.setTargetAtTime(profile.lfoFreq, now, timeToRamp / 3);
    lfoDepthRef.current.gain.setTargetAtTime(profile.lfoDepth, now, timeToRamp / 3);

    // Add polyphony/chord for User Story Reel (activeReel === 3)
    if (activeReel === 3) {
      minorGainRef.current.gain.setTargetAtTime(0.1, now, timeToRamp / 3);
      mainGainRef.current.gain.setTargetAtTime(0.1, now, timeToRamp / 3); // Slightly lower main to compensate
    } else {
      minorGainRef.current.gain.setTargetAtTime(0, now, timeToRamp / 3);
      mainGainRef.current.gain.setTargetAtTime(0.15, now, timeToRamp / 3);
    }
  }, [activeReel]);

  // Handle Mute/Unmute
  useEffect(() => {
    if (audioCtxRef.current) {
      if (isMuted) {
        audioCtxRef.current.suspend();
      } else {
        audioCtxRef.current.resume();
      }
    }
  }, [isMuted]);

  return null; // Headless component
}
