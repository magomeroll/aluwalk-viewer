import React, { useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import * as THREE from 'three';

interface ModelProps {
  url: string;
  extension: string;
  scale: number;
}

const Model: React.FC<ModelProps> = ({ url, extension, scale }) => {
  const geomOrScene = useMemo(() => {
    return { url, extension }; // Dependency key
  }, [url, extension]);

  // We use a switching logic inside the component. 
  // Note: Hooks (useLoader) must be called unconditionally in the same order, 
  // but since we remount this component when file changes, it's acceptable here 
  // or we need to conditionally render sub-components. 
  // To avoid hook rule violations, we'll split into sub-components.
  
  if (extension === 'gltf' || extension === 'glb') {
    return <GltfModel url={url} scale={scale} />;
  }
  if (extension === 'stl') {
    return <StlModel url={url} scale={scale} />;
  }
  if (extension === 'obj') {
    return <ObjModel url={url} scale={scale} />;
  }
  
  return null;
};

const GltfModel = ({ url, scale }: { url: string, scale: number }) => {
  const gltf = useLoader(GLTFLoader, url);
  
  // Auto-traverse to enable shadows and fix metal materials if needed
  useMemo(() => {
    gltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const m = child as THREE.Mesh;
        m.castShadow = true;
        m.receiveShadow = true;
        
        // Optional: Enhance visuals for aluminum if material is basic
        if (m.material instanceof THREE.MeshStandardMaterial) {
           m.material.envMapIntensity = 1;
        }
      }
    });
  }, [gltf]);

  return <primitive object={gltf.scene} scale={[scale, scale, scale]} />;
};

const StlModel = ({ url, scale }: { url: string, scale: number }) => {
  const geometry = useLoader(STLLoader, url);
  
  // Default aluminum material
  const material = new THREE.MeshStandardMaterial({
    color: 0xaaaaaa,
    roughness: 0.2,
    metalness: 0.8,
  });

  return (
    <mesh geometry={geometry} material={material} scale={[scale, scale, scale]} castShadow receiveShadow>
       {/* Center the geometry if needed, but usually kept as is for assembly coordinates */}
    </mesh>
  );
};

const ObjModel = ({ url, scale }: { url: string, scale: number }) => {
    const obj = useLoader(OBJLoader, url);
    return <primitive object={obj} scale={[scale, scale, scale]} />;
}

export default Model;