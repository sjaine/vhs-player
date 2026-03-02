"use client";

import { useState, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import { Text } from "@react-three/drei";
import * as THREE from "three";

type VHSTapeProps = {
  tape: any;
  position: [number, number, number];
};

export default function VHSTape({ tape, position }: VHSTapeProps) {
  const ref = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  // Load materials
  const materials = useLoader(
    MTLLoader,
    "/models/VHS_Cassette.mtl"
  );

  // Load model + apply materials
  const obj = useLoader(
    OBJLoader,
    "/models/VHS_Cassette.obj",
    (loader) => {
      materials.preload();
      loader.setMaterials(materials);
    }
  );

  // Hover animation (smooth pull-out)
  useFrame((_, delta) => {
    if (!ref.current) return;

    const targetX = hovered ? 0.5 : 0;
    ref.current.position.x +=
      (targetX - ref.current.position.x) * delta * 6;
  });

  return (
    <group
      ref={ref}
      position={position}
      scale={0.12}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
        setHovered(true);
      }}
      onPointerOut={() => {
        document.body.style.cursor = "auto";
        setHovered(false);
      }}
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent("PLAY_TAPE", { detail: tape })
        )
      }
    >
      <primitive object={obj} scale={0.9} />

      {/* Label */}
      <Text
        position={[0, 0, 0.4]}
        rotation={[0, 0, 0]}
        fontSize={0.25}
        color="white"
        anchorX="left"
        anchorY="middle"
        maxWidth={2}
      >
        {tape.title}
      </Text>
    </group>
  );
}
