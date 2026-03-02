"use client";

import Scene from "@/components/Scene";
import FullScreenVHS from "@/components/FullScreenVHS";

export default function Home() {
  return (
    <main className="w-screen h-screen bg-neutral-900">
      <Scene />
      <FullScreenVHS />
    </main>
  );
}
