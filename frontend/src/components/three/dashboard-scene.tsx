
"use client";

import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useReducedMotion } from "motion/react";

import { DashboardObject } from "@/components/three/dashboard-object";

export function DashboardScene() {
  const reducedMotion = useReducedMotion();

  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={reducedMotion ? "demand" : "always"}
      camera={{
        position: [0, 0, 8.5],
        fov: 38,
      }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      }}
      fallback={
        <div className="flex h-full items-center justify-center text-sm text-muted">
          TaskFlow
        </div>
      }
    >
      <ambientLight intensity={1.2} />

      <directionalLight
        position={[4, 5, 6]}
        intensity={3}
        color="#ffffff"
      />

      <pointLight
        position={[-4, 2, 3]}
        intensity={20}
        color="#a99af5"
        distance={12}
        decay={2}
      />

      <pointLight
        position={[3, -2, 2]}
        intensity={12}
        color="#7856e8"
        distance={10}
        decay={2}
      />

      <Environment resolution={128}>
        <Lightformer
          intensity={3}
          position={[0, 5, 3]}
          scale={[5, 3, 1]}
          color="#ffffff"
        />

        <Lightformer
          intensity={2}
          position={[-4, 1, 2]}
          scale={[3, 4, 1]}
          color="#a99af5"
        />

        <Lightformer
          intensity={1.5}
          position={[4, -1, 2]}
          scale={[3, 3, 1]}
          color="#7856e8"
        />
      </Environment>

      <DashboardObject />
    </Canvas>
  );
}
