
"use client";

import { Canvas } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
} from "@react-three/drei";

import { FlowObject } from "./flow-object";

export default function FlowScene() {
  return (
    <div
      className="relative h-full w-full"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{
          position: [0, 0, 7],
          fov: 42,
        }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "default",
        }}
        fallback={
          <div className="flex h-full items-center justify-center text-sm text-muted">
            Visualização 3D indisponível.
          </div>
        }
      >
        <ambientLight intensity={0.65} />

        <directionalLight
          position={[5, 5, 5]}
          intensity={3}
          color="#ffffff"
        />

        <pointLight
          position={[-4, 2, 2]}
          intensity={25}
          color="#7856e8"
        />

        <pointLight
          position={[3, -2, -2]}
          intensity={18}
          color="#a99af5"
        />

        <Environment resolution={128}>
          <Lightformer
            intensity={3}
            position={[0, 5, -5]}
            scale={[10, 5, 1]}
            color="#ffffff"
          />

          <Lightformer
            intensity={2}
            position={[-5, 0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[5, 5, 1]}
            color="#7856e8"
          />
        </Environment>

        <FlowObject />
      </Canvas>
    </div>
  );
}
