
"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Float } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";

export function FlowObject() {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);

  const reducedMotion = useReducedMotion();

  useFrame((state, delta) => {
    if (reducedMotion) return;

    const elapsed = state.clock.elapsedTime;

    // Interação suave com o mouse

    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        state.pointer.x * 0.45,
        4,
        delta
      );

      groupRef.current.rotation.x = THREE.MathUtils.damp(
        groupRef.current.rotation.x,
        -state.pointer.y * 0.3,
        4,
        delta
      );
    }

    // Rotação contínua do objeto central

    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.45;

      coreRef.current.rotation.x =
        0.15 + Math.sin(elapsed * 0.6) * 0.12;

      coreRef.current.rotation.z =
        -0.12 + Math.sin(elapsed * 0.4) * 0.08;
    }

    // Rotação independente dos anéis orbitais

    if (ringRef.current) {
      ringRef.current.rotation.y += delta * 0.22;
      ringRef.current.rotation.z += delta * 0.12;
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.6}
      rotationIntensity={reducedMotion ? 0 : 0.15}
      floatIntensity={reducedMotion ? 0 : 0.65}
    >
      <group ref={groupRef}>

        {/* Bloco central com rotação automática */}

        <group
          ref={coreRef}
          rotation={[0.15, -0.25, -0.12]}
        >
          <RoundedBox
            args={[1.65, 1.65, 0.48]}
            radius={0.23}
            smoothness={6}
          >
            <meshStandardMaterial
              color="#252333"
              metalness={0.75}
              roughness={0.24}
            />
          </RoundedBox>

          {/* Superfície frontal */}

          <RoundedBox
            args={[1.48, 1.48, 0.08]}
            radius={0.2}
            smoothness={6}
            position={[0, 0, 0.26]}
          >
            <meshStandardMaterial
              color="#7856e8"
              metalness={0.45}
              roughness={0.3}
            />
          </RoundedBox>

          {/* Símbolo de conclusão frontal */}

          <RoundedBox
            args={[0.44, 0.15, 0.12]}
            radius={0.05}
            smoothness={4}
            position={[-0.19, -0.08, 0.35]}
            rotation={[0, 0, -Math.PI / 4]}
          >
            <meshStandardMaterial
              color="#f4f4f5"
              metalness={0.2}
              roughness={0.25}
              emissive="#a99af5"
              emissiveIntensity={0.15}
            />
          </RoundedBox>

          <RoundedBox
            args={[0.83, 0.15, 0.12]}
            radius={0.05}
            smoothness={4}
            position={[0.19, 0.05, 0.35]}
            rotation={[0, 0, Math.PI / 4]}
          >
            <meshStandardMaterial
              color="#f4f4f5"
              metalness={0.2}
              roughness={0.25}
              emissive="#a99af5"
              emissiveIntensity={0.15}
            />
          </RoundedBox>

          {/* Superfície traseira */}

          <group rotation={[0, Math.PI, 0]}>

            <RoundedBox
              args={[1.48, 1.48, 0.08]}
              radius={0.2}
              smoothness={6}
              position={[0, 0, 0.26]}
            >
              <meshStandardMaterial
                color="#7856e8"
                metalness={0.45}
                roughness={0.3}
              />
            </RoundedBox>

            {/* Símbolo de conclusão traseiro */}

            <RoundedBox
              args={[0.44, 0.15, 0.12]}
              radius={0.05}
              smoothness={4}
              position={[-0.19, -0.08, 0.35]}
              rotation={[0, 0, -Math.PI / 4]}
            >
              <meshStandardMaterial
                color="#f4f4f5"
                metalness={0.2}
                roughness={0.25}
                emissive="#a99af5"
                emissiveIntensity={0.15}
              />
            </RoundedBox>

            <RoundedBox
              args={[0.83, 0.15, 0.12]}
              radius={0.05}
              smoothness={4}
              position={[0.19, 0.05, 0.35]}
              rotation={[0, 0, Math.PI / 4]}
            >
              <meshStandardMaterial
                color="#f4f4f5"
                metalness={0.2}
                roughness={0.25}
                emissive="#a99af5"
                emissiveIntensity={0.15}
              />
            </RoundedBox>

          </group>
        </group>

        {/* Anéis orbitais */}

        <group ref={ringRef}>

          <mesh rotation={[1.05, 0.3, 0.4]}>
            <torusGeometry
              args={[1.65, 0.085, 24, 96]}
            />

            <meshStandardMaterial
              color="#7856e8"
              metalness={0.85}
              roughness={0.2}
            />
          </mesh>

          <mesh rotation={[0.45, 1.15, -0.35]}>
            <torusGeometry
              args={[1.95, 0.025, 16, 96]}
            />

            <meshStandardMaterial
              color="#a99af5"
              metalness={0.65}
              roughness={0.25}
              emissive="#7856e8"
              emissiveIntensity={0.2}
            />
          </mesh>

        </group>

        {/* Elementos flutuantes */}

        <mesh position={[-1.85, 1.1, 0.2]}>
          <sphereGeometry args={[0.13, 24, 24]} />

          <meshStandardMaterial
            color="#a99af5"
            metalness={0.65}
            roughness={0.2}
          />
        </mesh>

        <mesh position={[1.8, -0.95, 0.6]}>
          <icosahedronGeometry args={[0.19, 0]} />

          <meshStandardMaterial
            color="#7856e8"
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>

        <mesh position={[1.35, 1.5, -0.4]}>
          <sphereGeometry args={[0.07, 16, 16]} />

          <meshStandardMaterial
            color="#f4f4f5"
            emissive="#a99af5"
            emissiveIntensity={0.4}
          />
        </mesh>

      </group>
    </Float>
  );
}
