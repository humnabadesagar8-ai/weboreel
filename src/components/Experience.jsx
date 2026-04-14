import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, PerspectiveCamera, OrbitControls } from '@react-three/drei';
import NeuralNetwork from './scenes/NeuralNetwork';
import WorldModel from './scenes/WorldModel';
import AgenticAI from './scenes/AgenticAI';
import UserStoryReel from './scenes/UserStoryReel';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function CameraRig() {
  useFrame((state) => {
    // Subtle parallax effect using pointer
    // We use lerp for smoothness
    state.camera.position.lerp(
      new THREE.Vector3(state.pointer.x * 0.5, state.pointer.y * 0.5, 10),
      0.05
    );
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function Experience({ activeReel }) {
  // We use postprocessing Bloom to make things glow for that premium aesthetic
  return (
    <Canvas dpr={[1, 2]} style={{ touchAction: 'none' }}>
      <color attach="background" args={['#020617']} />
      
      <Suspense fallback={null}>
        <PerspectiveCamera makeDefault position={[0, 0, 5]} fov={50} />
        {/* We only enable orbit controls for debugging or slight interactivity */}
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={true} autoRotateSpeed={0.5} maxPolarAngle={Math.PI / 1.5} minPolarAngle={Math.PI / 3} />

        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <Environment preset="city" />

        {/* Render only the active scene */}
        {activeReel === 0 && <NeuralNetwork />}
        {activeReel === 1 && <WorldModel />}
        {activeReel === 2 && <AgenticAI />}
        {activeReel === 3 && <UserStoryReel />}
        
        <CameraRig />
      </Suspense>

      <EffectComposer disableNormalPass>
        <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} opacity={1.5} />
      </EffectComposer>
    </Canvas>
  );
}
