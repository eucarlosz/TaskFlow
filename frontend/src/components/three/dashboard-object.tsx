
"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { useReducedMotion } from "motion/react";

import type { Group } from "three";

type CardKind = "check" | "tasks" | "chart";

interface FloatingCardProps {
  kind: CardKind;
  position: [number, number, number];
  rotation: [number, number, number];
  color: string;
  scale?: number;
  phase?: number;
}

function CardSymbol({ kind }: { kind: CardKind }) {
  const material = (
    <meshStandardMaterial
      color="#ffffff"
      roughness={0.3}
      metalness={0.1}
    />
  );

  if (kind === "check") {
    return (
      <group position={[0, 0, 0.15]}>
        <RoundedBox
          args={[0.42, 0.13, 0.09]}
          radius={0.04}
          position={[-0.18, -0.06, 0]}
          rotation={[0, 0, -Math.PI / 4]}
        >
          {material}
        </RoundedBox>

        <RoundedBox
          args={[0.76, 0.13, 0.09]}
          radius={0.04}
          position={[0.17, 0.08, 0]}
          rotation={[0, 0, Math.PI / 4]}
        >
          {material}
        </RoundedBox>
      </group>
    );
  }

  if (kind === "tasks") {
    return (
      <group position={[0, 0, 0.15]}>
        {[0.28, 0, -0.28].map((y) => (
          <group key={y} position={[0, y, 0]}>
            <RoundedBox
              args={[0.14, 0.14, 0.07]}
              radius={0.04}
              position={[-0.38, 0, 0]}
            >
              {material}
            </RoundedBox>

            <RoundedBox
              args={[0.65, 0.09, 0.07]}
              radius={0.03}
              position={[0.13, 0, 0]}
            >
              {material}
            </RoundedBox>
          </group>
        ))}
      </group>
    );
  }

  return (
    <group position={[0, 0, 0.15]}>
      {[0.35, 0.62, 0.95].map((height, index) => (
        <RoundedBox
          key={index}
          args={[0.19, height, 0.09]}
          radius={0.045}
          position={[
            -0.32 + index * 0.32,
            -0.45 + height / 2,
            0,
          ]}
        >
          {material}
        </RoundedBox>
      ))}
    </group>
  );
}

function FloatingCard({
  kind,
  position,
  rotation,
  color,
  scale = 1,
  phase = 0,
}: FloatingCardProps) {
  const ref = useRef<Group>(null);
  const reducedMotion = useReducedMotion();

  useFrame(({ clock }) => {
    if (!ref.current || reducedMotion) return;

    const time = clock.elapsedTime;

    ref.current.position.y =
      position[1] +
      Math.sin(time * 1.3 + phase) * 0.13;

    ref.current.rotation.y =
      rotation[1] +
      Math.sin(time * 0.7 + phase) * 0.24;

    ref.current.rotation.z =
      rotation[2] +
      Math.sin(time * 0.8 + phase) * 0.06;
  });

  return (
    <group
      ref={ref}
      position={position}
      rotation={rotation}
      scale={scale}
    >
      <RoundedBox
        args={[1.65, 1.65, 0.24]}
        radius={0.2}
        smoothness={5}
      >
        <meshStandardMaterial
          color={color}
          roughness={0.28}
          metalness={0.35}
        />
      </RoundedBox>

      <RoundedBox
        args={[1.48, 1.48, 0.04]}
        radius={0.17}
        position={[0, 0, 0.125]}
      >
        <meshStandardMaterial
          color={color}
          roughness={0.2}
          metalness={0.15}
        />
      </RoundedBox>

      <CardSymbol kind={kind} />
    </group>
  );
}

export function DashboardObject() {
  const orbitRef = useRef<Group>(null);
  const reducedMotion = useReducedMotion();

  useFrame((_, delta) => {
    if (!orbitRef.current || reducedMotion) return;

    orbitRef.current.rotation.z += delta * 0.12;
  });

  return (
    <group rotation={[0.08, -0.12, 0]}>
      <group
        ref={orbitRef}
        rotation={[0.7, 0.2, -0.35]}
      >
        <mesh>
          <torusGeometry args={[2.25, 0.014, 12, 96]} />

          <meshStandardMaterial
            color="#a99af5"
            emissive="#7856e8"
            emissiveIntensity={0.6}
            transparent
            opacity={0.5}
          />
        </mesh>

        <mesh position={[2.25, 0, 0]}>
          <sphereGeometry args={[0.065, 20, 20]} />

          <meshStandardMaterial
            color="#c4b5fd"
            emissive="#7856e8"
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>

      <FloatingCard
        kind="tasks"
        position={[-1.55, -0.22, -0.2]}
        rotation={[0.08, 0.38, -0.2]}
        color="#4f369d"
        scale={0.78}
        phase={1.5}
      />

      <FloatingCard
        kind="chart"
        position={[1.55, 0.18, -0.25]}
        rotation={[-0.1, -0.38, 0.2]}
        color="#6246c7"
        scale={0.82}
        phase={3}
      />

      <FloatingCard
        kind="check"
        position={[0, 0.12, 0.65]}
        rotation={[0.12, -0.15, -0.08]}
        color="#7856e8"
        scale={1.12}
      />

      <mesh position={[-2.2, 0.9, 0.1]}>
        <sphereGeometry args={[0.11, 24, 24]} />

        <meshStandardMaterial
          color="#a99af5"
          roughness={0.2}
          metalness={0.4}
        />
      </mesh>

      <mesh position={[2.05, -0.85, 0.5]}>
        <sphereGeometry args={[0.08, 24, 24]} />

        <meshStandardMaterial
          color="#7856e8"
          emissive="#7856e8"
          emissiveIntensity={0.4}
        />
      </mesh>
    </group>
  );
}
