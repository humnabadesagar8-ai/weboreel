import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, Text } from '@react-three/drei';
import * as THREE from 'three';

// A single floating text representation
function FloatingText({ text, initialPosition }) {
  const textRef = useRef();
  
  // Randomize the parameters for this instance
  const params = useMemo(() => ({
    speed: Math.random() * 0.5 + 0.2,
    amplitude: Math.random() * 2 + 1,
    frequency: Math.random() * 1 + 0.5,
    hue: Math.random() * 0.2 + 0.6 // Blue/purple-ish
  }), []);

  useFrame((state) => {
    if (!textRef.current) return;
    const time = state.clock.getElapsedTime();
    // Float upwards and drift horizontally like a bubble
    textRef.current.position.y += params.speed * 0.01;
    textRef.current.position.x = initialPosition[0] + Math.sin(time * params.frequency) * params.amplitude * 0.01;
    
    // Reset if it goes too high
    if (textRef.current.position.y > 10) {
      textRef.current.position.y = -5;
    }
  });

  return (
    <Text
      ref={textRef}
      position={initialPosition}
      fontSize={0.4}
      color={`hsl(${params.hue * 360}, 80%, 70%)`}
      anchorX="center"
      anchorY="middle"
      outlineWidth={0.02}
      outlineColor="#000000"
    >
      {text}
    </Text>
  );
}

export default function UserStoryReel() {
  const { size } = useThree();
  const isMobile = size.width < 768;
  const [stories, setStories] = useState([]);
  const [inputText, setInputText] = useState("");

  // Load initial stories from localStorage
  useEffect(() => {
    const savedStories = localStorage.getItem("weboreel_user_stories");
    if (savedStories) {
      try {
        setStories(JSON.parse(savedStories));
      } catch (e) {
        console.error("Failed to parse stories", e);
      }
    } else {
      // Default initial story
      setStories([
        { id: 1, text: "I witnessed the AGI dawn.", pos: [(Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 2 - 1] }
      ]);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newStory = {
      id: Date.now(),
      text: inputText,
      pos: [
        (Math.random() - 0.5) * 8, // Random X spread
        -3, // Start a bit lower
        (Math.random() - 0.5) * 2 - 2 // push back a bit
      ]
    };

    const updatedStories = [...stories, newStory];
    setStories(updatedStories);
    setInputText("");
    
    // Persist to local storage to create a sense of digital footprint
    localStorage.setItem("weboreel_user_stories", JSON.stringify(updatedStories));
  };

  return (
    <group>
      {/* Render the legacy and new floating text */}
      {stories.map(story => (
        <FloatingText key={story.id} text={story.text} initialPosition={story.pos} />
      ))}

      {/* Glassmorphic HTML Form */}
      <Html position={[1.5, 0, 0]} distanceFactor={10} center zIndexRange={[100, 0]}>
        <div style={{
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)', // For Safari
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
          padding: '24px',
          width: '300px',
          pointerEvents: 'auto',
          boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <h3 style={{ 
             margin: 0, 
             color: '#fff', 
             fontFamily: 'sans-serif', 
             fontSize: '1.2rem',
             fontWeight: 600,
             textAlign: 'center'
          }}>Tell Your Story</h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <textarea 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="What did you experience in the latent space?"
              style={{
                width: '100%',
                background: 'rgba(0, 0, 0, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                borderRadius: '8px',
                color: '#fff',
                padding: '12px',
                fontFamily: 'inherit',
                resize: 'none',
                outline: 'none',
                minHeight: '80px'
              }}
            />
            <button 
              type="submit"
              className="glass"
              style={{
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.5) 0%, rgba(56, 189, 248, 0.5) 100%)',
                border: 'none',
                borderRadius: '8px',
                padding: '12px',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'transform 0.2s',
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              Submit to the Void
            </button>
          </form>
        </div>
      </Html>
    </group>
  );
}
