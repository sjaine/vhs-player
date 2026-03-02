"use client";

import { Canvas } from "@react-three/fiber";
import { Environment, OrbitControls } from "@react-three/drei";
import Monitor from "./Monitor";
import VHSStack from "./VHSStack";

export default function Scene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 35 }}
      shadows
    >
      <color attach="background" args={["#0f0f0f"]} />

      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} />

      <Monitor />
      <VHSStack />

      <Environment preset="park" background />
    </Canvas>
  );
}
