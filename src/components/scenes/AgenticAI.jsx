import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float, Icosahedron, Torus } from '@react-three/drei';

export default function AgenticAI() {
  const coreRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = time * 0.5;
      coreRef.current.rotation.x = time * 0.3;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.x = time * 0.8;
      ring1Ref.current.rotation.y = time * 0.2;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.y = -time * 0.6;
      ring2Ref.current.rotation.z = time * 0.4;
    }
  });

  return (
    <group>
      <Float speed={2} rotationIntensity={1} floatIntensity={2}>
        {/* Central Core */}
        <Icosahedron ref={coreRef} args={[1.5, 1]} position={[0, 0, 0]}>
          <meshPhysicalMaterial 
            color="#ec4899" 
            metalness={0.9} 
            roughness={0.1} 
            clearcoat={1}
            emissive="#be185d"
            emissiveIntensity={0.5}
            wireframe={true}
          />
        </Icosahedron>

        {/* Orbiting Ring 1 */}
        <Torus ref={ring1Ref} args={[3, 0.05, 16, 100]}>
          <meshStandardMaterial 
            color="#38bdf8" 
            emissive="#0ea5e9" 
            emissiveIntensity={1.5} 
            toneMapped={false}
          />
        </Torus>

        {/* Orbiting Ring 2 */}
        <Torus ref={ring2Ref} args={[4, 0.02, 16, 100]} rotation={[Math.PI / 2, 0, 0]}>
          <meshStandardMaterial 
            color="#f43f5e" 
            emissive="#e11d48" 
            emissiveIntensity={2} 
            toneMapped={false}
          />
        </Torus>
        
        {/* Agent Satellites */}
        {[...Array(5)].map((_, i) => {
          const angle = (i / 5) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(angle) * 5, Math.sin(angle) * 2, Math.sin(angle) * 5]}>
              <octahedronGeometry args={[0.3]} />
              <meshStandardMaterial color="#fbbf24" emissive="#d97706" emissiveIntensity={1} toneMapped={false} />
            </mesh>
          )
        })}
      </Float>
    </group>
  );
}
