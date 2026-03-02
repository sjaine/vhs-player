"use client";

import { useRef, useLayoutEffect, useEffect, useState, useMemo } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { MTLLoader } from "three/examples/jsm/loaders/MTLLoader.js";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import VHSOverlay from "./VHSOverlay";

export default function Monitor() {
  const groupRef = useRef<THREE.Group>(null);

  const [video] = useState(() => {
    const v = document.createElement("video");
    v.src = "/videos/queer.mp4";
    v.crossOrigin = "anonymous";
    v.loop = true;
    v.muted = true;
    v.playsInline = true;
    return v;
  });

  const videoTexture = useMemo(() => {
    const t = new THREE.VideoTexture(video);
    video.width = 640;
    video.height = 360;

    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = true;
    t.rotation = Math.PI / 2; t.center.set(0.5, 0.5);
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
    return t;
  }, [video]);

  // 2. 외부 커스텀 이벤트 핸들러 (PLAY_TAPE)
  useEffect(() => {
    const handler = (e: Event) => {
      const evt = e as CustomEvent<{ video: string }>;
      if (video.src !== evt.detail.video) {
        video.src = evt.detail.video;
        video.play().catch((err) => console.warn("Event play failed:", err));
      }
    };
    window.addEventListener("PLAY_TAPE", handler);
    return () => window.removeEventListener("PLAY_TAPE", handler);
  }, [video]);

  // 3. 비디오 업데이트 루프 (매 프레임 텍스처 갱신 보장)
  useFrame(() => {
    if (video.readyState >= 2) {
      videoTexture.needsUpdate = true;
    }
  });

  // 텍스처 및 모델 로드
  const frontTextures = useTexture({
    map: "/models/textures/TV_Front_BaseColor.png",
    normalMap: "/models/textures/TV_Front_Normal.png",
    roughnessMap: "/models/textures/TV_Front_Roughness.png",
  });

  const backTextures = useTexture({
    map: "/models/textures/TV_Back_BaseColor.png",
    metalnessMap: "/models/textures/TV_Back_Mettalic.png",
    normalMap: "/models/textures/TV_Back_Normal.png",
    roughnessMap: "/models/textures/TV_Back_Roughness.png",
  });

  const obj = useLoader(OBJLoader, "/models/Old_Computer_Monitor.obj");

  // 4. 모델에 재질 및 비디오 텍스처 적용
  useLayoutEffect(() => {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;

        // 텍스처 컬러 스페이스 보정
        [frontTextures, backTextures].forEach((t) => {
          if (t.map) t.map.colorSpace = THREE.SRGBColorSpace;
        });

        // 🔑 재질 이름 혹은 메쉬 이름을 기반으로 조건부 적용
        // mtl 파일에 정의된 이름이나 blender/maya에서 설정한 이름을 확인해야 합니다.
        const material = mesh.material as THREE.Material;
        const matName = material.name;

        if (matName === "Front" || mesh.name.includes("Front_Cube")) {
          mesh.material = new THREE.MeshStandardMaterial({
            ...frontTextures,
            color: "white",
            normalScale: new THREE.Vector2(1, -1),
          });
        }
        else if (matName === "Back") {
          mesh.material = new THREE.MeshStandardMaterial({
            ...backTextures,
            color: "white",
          });
        }
        else if (matName === "Metal") {
          mesh.material = new THREE.MeshStandardMaterial({
            color: "#666666",
            roughness: 0.4,
            metalness: 0.8,
          });
        }
        else if (matName === "Screen" || mesh.name.toLowerCase().includes("screen")) {
          mesh.material = new THREE.MeshStandardMaterial({
            map: videoTexture,
            emissiveMap: videoTexture,
            emissive: new THREE.Color("white"),
            emissiveIntensity: 1.0,
            toneMapped: false,
          });
          mesh.userData.isScreen = true; // 식별용
        }
        else if (matName === "White") {
          mesh.material = new THREE.MeshStandardMaterial({ color: "#eeeeee", roughness: 0.5 });
        }
        else if (matName === "Yellow") {
          mesh.material = new THREE.MeshStandardMaterial({ color: "#ffcc00", roughness: 0.5 });
        }
      }
    });
  }, [obj, videoTexture, frontTextures, backTextures]);

  // 5. 클릭 시 실행될 함수
  const handleTogglePlay = () => {
    // 브라우저 정책상 사용자 인터랙션 시점에 소리를 켤 수 있음
    if (video.paused) {
      video.muted = false; // 소리 켜기
      video.play().catch((err) => {
        console.warn("Playback failed, trying muted:", err);
        video.muted = true;
        video.play();
      });
    } else {
      video.pause();
    }
  };

  return (
    <group
      ref={groupRef}
      position={[0, -1.2, 0]}
      scale={3.4}
      // 그룹 전체에 이벤트를 걸어 어디를 눌러도 재생되게 함
      onPointerDown={(e) => {
        e.stopPropagation();
        handleTogglePlay();
      }}
    >
      <primitive object={obj} />
      {/* 6. VHS 효과 오버레이 (클릭 방해 금지 설정 권장) */}
      <VHSOverlay />
    </group>
  );
}