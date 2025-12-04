import React, { Suspense, useRef, useEffect, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, PointerLockControls, Grid, Environment, ContactShadows, Sky } from '@react-three/drei';
import Model from './Model';
import { FileData, ViewerMode } from '../types';
import * as THREE from 'three';

interface Viewer3DProps {
  file: FileData | null;
  mode: ViewerMode;
  scale: number;
  onTakeSnapshot: (blob: string) => void;
  snapshotTrigger: number; // Increment to trigger
}

// Helper to access Three.js state for snapshotting
const SnapshotHandler = ({ onTakeSnapshot, trigger }: { onTakeSnapshot: (b: string) => void, trigger: number }) => {
  const { gl, scene, camera } = useThree();
  
  useEffect(() => {
    if (trigger > 0) {
      gl.render(scene, camera);
      const dataUrl = gl.domElement.toDataURL('image/png');
      onTakeSnapshot(dataUrl);
    }
  }, [trigger, gl, scene, camera, onTakeSnapshot]);
  
  return null;
};

const Viewer3D: React.FC<Viewer3DProps> = ({ file, mode, scale, onTakeSnapshot, snapshotTrigger }) => {
  return (
    <div className="w-full h-full bg-neutral-900 relative">
      <Canvas
        shadows
        camera={{ position: [5, 2, 5], fov: 60 }}
        gl={{ preserveDrawingBuffer: true }} // Required for snapshot
      >
        <SnapshotHandler onTakeSnapshot={onTakeSnapshot} trigger={snapshotTrigger} />
        
        {/* Lighting Setup for Aluminum rendering */}
        <ambientLight intensity={0.5} />
        <directionalLight 
          position={[10, 10, 5]} 
          intensity={1.5} 
          castShadow 
          shadow-mapSize={[2048, 2048]} 
        />
        <Environment preset="warehouse" />
        <Sky sunPosition={[100, 20, 100]} />

        {/* The Structure */}
        <Suspense fallback={null}>
          <group position={[0, 0, 0]}>
            {file && <Model url={file.url} extension={file.extension} scale={scale} />}
          </group>
        </Suspense>

        {/* Environment Decor */}
        <Grid 
          infiniteGrid 
          fadeDistance={50} 
          cellColor="#444" 
          sectionColor="#666" 
          position={[0, -0.01, 0]}
        />
        <ContactShadows resolution={1024} scale={50} blur={2} opacity={0.5} far={10} color="#000000" />

        {/* Controls */}
        {mode === ViewerMode.ORBIT && <OrbitControls makeDefault />}
        {mode === ViewerMode.FPS && (
          <PointerLockControls 
            selector="#fps-start-btn" // ID of the button that starts the lock
          />
        )}
      </Canvas>

      {/* Loading Overlay handled by Suspense parent usually, but simple text here */}
    </div>
  );
};

export default Viewer3D;