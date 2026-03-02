"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export default function VHSOverlay() {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (!materialRef.current) return;

    materialRef.current.opacity =
      0.06 + Math.sin(clock.elapsedTime * 12) * 0.01;
  });

  return (
    <mesh ref={meshRef} position={[-0.05, 0.4, 0.2]} renderOrder={999} raycast={() => null}>
      <planeGeometry args={[0.7, 0.45]} />
      <meshBasicMaterial
        ref={materialRef}
        transparent
        opacity={0.6}
        color="#c9d311"
        toneMapped={false}
        depthTest={false}   // 🔑 깊이 무시
        depthWrite={false}
      />
    </mesh>
  );
}
