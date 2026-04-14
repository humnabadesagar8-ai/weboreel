import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function NeuralNetwork() {
  const groupRef = useRef();

  // Create random points for nodes
  const nodeCount = 50;
  const nodes = useMemo(() => {
    return Array.from({ length: nodeCount }, () => {
      return new THREE.Vector3(
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15,
        (Math.random() - 0.5) * 15
      );
    });
  }, []);

  // Create connections
  const lines = useMemo(() => {
    const linesArr = [];
    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 4) {
          linesArr.push(nodes[i], nodes[j]);
        }
      }
    }
    return linesArr;
  }, [nodes]);

  const lineGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(lines);
    return geo;
  }, [lines]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.1;
      groupRef.current.rotation.x = time * 0.05;
      
      // Interactive drift towards pointer
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, state.pointer.x * 2, 0.05);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, state.pointer.y * 2, 0.05);
    }
  });

  return (
    <group ref={groupRef}>
      {/* Nodes */}
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial 
            color="#8b5cf6" 
            emissive="#8b5cf6" 
            emissiveIntensity={2} 
            toneMapped={false} 
          />
        </mesh>
      ))}
      
      {/* Connections pass bloom too */}
      <lineSegments geometry={lineGeometry}>
        <lineBasicMaterial color="#a78bfa" transparent opacity={0.3} toneMapped={false} />
      </lineSegments>
    </group>
  );
}
