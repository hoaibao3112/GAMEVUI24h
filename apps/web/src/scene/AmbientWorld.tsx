"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  StylizedHuman,
  updateHumanRigAnimation,
  type HumanAnimState,
  type HumanRigHandles,
} from "@/scene/humanoid/StylizedHuman";
import type { HumanVisualId } from "@/scene/humanoid/humanoidConfigs";
import { DetailedMotorbike } from "@/scene/zones/OldTownSharedProps";

interface WalkerRoute {
  readonly baseX: number;
  readonly baseZ: number;
  readonly rangeX: number;
  readonly rangeZ: number;
  readonly speed: number;
  readonly phase: number;
  readonly visualId: HumanVisualId;
  readonly carryShoulderPole?: boolean;
}

const WALKER_ROUTES: readonly WalkerRoute[] = [
  { baseX: -29, baseZ: -22, rangeX: 9, rangeZ: 0, speed: 0.36, phase: 0.2, visualId: "office" },
  { baseX: -36, baseZ: -12, rangeX: 0, rangeZ: 7, speed: 0.34, phase: 1.7, visualId: "girl" },
  {
    baseX: 34,
    baseZ: -26,
    rangeX: 13,
    rangeZ: 0,
    speed: 0.38,
    phase: 0.4,
    visualId: "grandma",
    carryShoulderPole: true,
  },
  { baseX: 30, baseZ: -12, rangeX: 11, rangeZ: 0, speed: 0.35, phase: 2.3, visualId: "owner" },
  { baseX: 41, baseZ: -24, rangeX: 0, rangeZ: 9, speed: 0.32, phase: 3.1, visualId: "student" },
  { baseX: 0, baseZ: 0, rangeX: 8, rangeZ: 0, speed: 0.32, phase: 1.1, visualId: "youth" },
  { baseX: 23, baseZ: 28, rangeX: 9, rangeZ: 0, speed: 0.34, phase: 0.8, visualId: "girl" },
  { baseX: -28, baseZ: 18.2, rangeX: 10, rangeZ: 0, speed: 0.3, phase: 2.6, visualId: "elder" },
];

// Positioned around Giant Chessboard (0, -25.5); yaw uses -Z forward pointing toward board center
const TEMPLE_SPECTATORS: ReadonlyArray<{
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
  readonly visualId: HumanVisualId;
  readonly phase: number;
}> = [
  { x: -5.4, z: -23.5, yaw: -Math.PI / 2, visualId: "elder", phase: 0.1 },
  { x: -5.3, z: -26.2, yaw: -Math.PI / 1.85, visualId: "student", phase: 1.3 },
  { x: -5.2, z: -28.0, yaw: -Math.PI / 1.65, visualId: "girl", phase: 2.1 },
  { x: 5.4, z: -24.0, yaw: Math.PI / 2, visualId: "office", phase: 0.7 },
  { x: 5.3, z: -27.2, yaw: Math.PI / 1.75, visualId: "grandma", phase: 2.8 },
  { x: -1.8, z: -20.2, yaw: 0, visualId: "youth", phase: 1.7 },
  { x: 1.6, z: -20.3, yaw: 0, visualId: "owner", phase: 3.4 },
];

const FALLING_LEAVES: ReadonlyArray<{
  readonly x: number;
  readonly z: number;
  readonly phase: number;
  readonly speed: number;
}> = Array.from({ length: 18 }, (_, i) => ({
  x: (i % 2 === 0 ? -45.5 : -12.2) + ((i * 1.9) % 5) - 2.5,
  z: (i % 3 === 0 ? -8 : i % 2 === 0 ? -23.5 : -33.5) + ((i * 1.4) % 4) - 2,
  phase: i * 0.55,
  speed: 0.65 + (i % 4) * 0.14,
}));

function buildBoatHullGeometry(): THREE.BufferGeometry {
  // Elongated pointed sampan top profile extruded into curved hollow boat hull
  const shape = new THREE.Shape();
  shape.moveTo(0, -2.35);
  shape.quadraticCurveTo(0.82, -1.1, 0.78, 0);
  shape.quadraticCurveTo(0.82, 1.1, 0, 2.35);
  shape.quadraticCurveTo(-0.82, 1.1, -0.78, 0);
  shape.quadraticCurveTo(-0.82, -1.1, 0, -2.35);

  const hull = new THREE.ExtrudeGeometry(shape, {
    depth: 0.42,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  hull.rotateX(Math.PI / 2);
  hull.translate(0, 0.3, 0);
  hull.computeVertexNormals();
  return hull;
}

export function AmbientWorld() {
  const walkerGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const walkerRigRefs = useRef<Array<HumanRigHandles | null>>([]);
  const walkerAnimRefs = useRef<HumanAnimState[]>(
    WALKER_ROUTES.map(() => ({ walkCycle: 0, walkBlend: 1 })),
  );
  const walkerPrevPosRef = useRef<Array<{ x: number; z: number }>>(
    WALKER_ROUTES.map((r) => ({ x: r.baseX, z: r.baseZ })),
  );

  const spectatorGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const spectatorRigRefs = useRef<Array<HumanRigHandles | null>>([]);
  const spectatorAnimRefs = useRef<HumanAnimState[]>(
    TEMPLE_SPECTATORS.map(() => ({ walkCycle: 0, walkBlend: 0 })),
  );

  const cycloRefs = useRef<Array<THREE.Group | null>>([]);
  const mopedRefs = useRef<Array<THREE.Group | null>>([]);
  const boatRefs = useRef<Array<THREE.Group | null>>([]);
  const flagRefs = useRef<Array<THREE.Mesh | null>>([]);
  const kiteRefs = useRef<Array<THREE.Group | null>>([]);
  const leafRefs = useRef<Array<THREE.Mesh | null>>([]);
  const rippleRefs = useRef<Array<THREE.Mesh | null>>([]);
  const smokeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const petRefs = useRef<Array<THREE.Group | null>>([]);

  const boatHullGeom = useMemo(() => buildBoatHullGeometry(), []);

  useEffect(() => {
    return () => {
      boatHullGeom.dispose();
    };
  }, [boatHullGeom]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const clampedDt = Math.min(delta, 0.1);

    // 1. Strolling Townsfolk & Street Vendors with full articulated gait & face-forward yaw
    for (let i = 0; i < WALKER_ROUTES.length; i += 1) {
      const route = WALKER_ROUTES[i];
      const group = walkerGroupRefs.current[i];
      const rig = walkerRigRefs.current[i];
      const animState = walkerAnimRefs.current[i];
      const prev = walkerPrevPosRef.current[i];
      if (!route || !group || !animState || !prev) continue;

      const s = Math.sin(t * route.speed + route.phase);
      const c = Math.cos(t * route.speed + route.phase);
      const px = route.baseX + s * route.rangeX;
      const pz = route.baseZ + s * route.rangeZ;

      const dist = Math.hypot(px - prev.x, pz - prev.z);
      const speedMetersPerSec = clampedDt > 0.0005 ? dist / clampedDt : 0;
      prev.x = px;
      prev.z = pz;

      group.position.set(px, 0, pz);
      const dirX = c * route.rangeX;
      const dirZ = c * route.rangeZ;
      if (Math.hypot(dirX, dirZ) > 0.001) {
        // Faces -Z locally -> yaw = atan2(-dirX, -dirZ)
        group.rotation.y = Math.atan2(-dirX, -dirZ);
      }

      if (rig) {
        updateHumanRigAnimation(
          rig,
          animState,
          speedMetersPerSec,
          clampedDt,
          t,
          i * 1.15,
          Boolean(route.carryShoulderPole || route.visualId === "elder" || route.visualId === "owner"),
        );
      }
    }

    // 2. Temple Giant Chess Spectators cheering & blinking
    for (let i = 0; i < TEMPLE_SPECTATORS.length; i += 1) {
      const spec = TEMPLE_SPECTATORS[i];
      const group = spectatorGroupRefs.current[i];
      const rig = spectatorRigRefs.current[i];
      const animState = spectatorAnimRefs.current[i];
      if (!spec || !group || !animState) continue;

      group.position.y = Math.max(0, Math.sin(t * 2.4 + spec.phase)) * 0.06;
      if (rig) {
        updateHumanRigAnimation(
          rig,
          animState,
          0,
          clampedDt,
          t,
          spec.phase + 2.5,
          spec.visualId === "elder" || spec.visualId === "owner",
        );
      }
    }

    // 3. Passing Cyclos along Eastbound boulevard lane (z = 10.1, facing +X)
    for (let i = 0; i < 2; i += 1) {
      const cyclo = cycloRefs.current[i];
      if (!cyclo) continue;
      const span = 104;
      const rawX = ((t * 5.2 + i * 52) % span) - 52;
      cyclo.position.set(rawX, Math.sin(t * 14 + i) * 0.015, 10.1);
    }

    // 4. Passing Motorbikes along Westbound boulevard lane (z = 13.8, facing -X)
    for (let i = 0; i < 2; i += 1) {
      const moped = mopedRefs.current[i];
      if (!moped) continue;
      const span = 104;
      const rawX = 52 - ((t * 8.4 + i * 52) % span);
      moped.position.set(rawX, Math.sin(t * 18 + i) * 0.012, 13.8);
    }

    // 5. Bobbing Sculpted Wooden Boats beside Bến Tàu Gỗ
    for (let i = 0; i < 4; i += 1) {
      const boat = boatRefs.current[i];
      if (!boat) continue;
      boat.position.y = -0.45 + Math.sin(t * 1.4 + i * 1.6) * 0.08;
      boat.rotation.z = Math.sin(t * 1.1 + i) * 0.045;
      boat.rotation.x = Math.cos(t * 0.9 + i * 0.8) * 0.03;
    }

    // 6. Fluttering temple & pier festival flags
    for (let i = 0; i < 6; i += 1) {
      const flag = flagRefs.current[i];
      if (!flag) continue;
      flag.rotation.y = Math.sin(t * 3.8 + i * 0.9) * 0.35;
      flag.rotation.z = Math.cos(t * 2.9 + i) * 0.1;
    }

    // 7. Soaring colorful kites above Lotus Lake Park
    for (let i = 0; i < 2; i += 1) {
      const kite = kiteRefs.current[i];
      if (!kite) continue;
      kite.position.y = 9.5 + i * 1.8 + Math.sin(t * 1.6 + i * 2) * 0.7;
      kite.position.x = (i === 0 ? -39 : -15) + Math.cos(t * 0.8 + i) * 1.1;
      kite.rotation.z = Math.sin(t * 2.2 + i) * 0.18;
    }

    // 8. Falling golden-green tamarind leaves
    for (let i = 0; i < FALLING_LEAVES.length; i += 1) {
      const leafSpec = FALLING_LEAVES[i];
      const leaf = leafRefs.current[i];
      if (!leafSpec || !leaf) continue;
      const cycle = ((t * leafSpec.speed + leafSpec.phase) % 4.6) / 4.6;
      leaf.position.set(
        leafSpec.x + Math.sin(t * 2 + leafSpec.phase) * 0.55,
        4.6 - cycle * 4.4,
        leafSpec.z + Math.cos(t * 1.7 + leafSpec.phase) * 0.5,
      );
      leaf.rotation.set(t * 1.8, t * 1.4, leafSpec.phase);
    }

    // 9. Rippling water rings
    for (let i = 0; i < 4; i += 1) {
      const ripple = rippleRefs.current[i];
      if (!ripple) continue;
      const phase = (t * 0.45 + i * 0.25) % 1;
      const scale = 0.7 + phase * 1.6;
      ripple.scale.set(scale, 1, scale);
    }

    // 10. Subtle incense smoke rising at Temple Cauldron
    for (let i = 0; i < 3; i += 1) {
      const puff = smokeRefs.current[i];
      if (!puff) continue;
      const cycle = ((t * 0.4 + i * 0.33) % 1);
      puff.position.set(
        Math.sin(t * 1.6 + i) * 0.18,
        1.15 + cycle * 1.9,
        -18.5 + Math.cos(t * 1.3 + i) * 0.14,
      );
      const scale = 0.45 + cycle * 0.9;
      puff.scale.set(scale, scale, scale);
    }

    // 11. Friendly Park Dog & Cafe Cat
    const dog = petRefs.current[0];
    if (dog) {
      dog.position.x = -33 + Math.sin(t * 0.55) * 3.8;
      dog.rotation.y = Math.cos(t * 0.55) > 0 ? Math.PI / 2 : -Math.PI / 2;
      dog.position.y = Math.abs(Math.sin(t * 7)) * 0.04;
    }
    const cat = petRefs.current[1];
    if (cat) {
      cat.rotation.y = Math.sin(t * 0.8) * 0.35 + 0.6;
    }
  });

  return (
    <group>
      {/* Articulated Pedestrians & Street Vendors (All 8 Vietnamese Personas) */}
      {WALKER_ROUTES.map((route, idx) => (
        <group
          key={`walker-${idx}`}
          ref={(el) => {
            walkerGroupRefs.current[idx] = el;
          }}
          position={[route.baseX, 0, route.baseZ]}
        >
          <StylizedHuman
            ref={(el) => {
              walkerRigRefs.current[idx] = el;
            }}
            visualId={route.visualId}
            carryShoulderPole={route.carryShoulderPole}
          />
        </group>
      ))}

      {/* Crowd watching Giant Chess Match in Temple Courtyard */}
      {TEMPLE_SPECTATORS.map((spec, idx) => (
        <group
          key={`spec-${idx}`}
          ref={(el) => {
            spectatorGroupRefs.current[idx] = el;
          }}
          position={[spec.x, 0, spec.z]}
          rotation={[0, spec.yaw, 0]}
        >
          <StylizedHuman
            ref={(el) => {
              spectatorRigRefs.current[idx] = el;
            }}
            visualId={spec.visualId}
          />
        </group>
      ))}

      {/* Detailed Cyclos (Xích lô) oriented along -Z locally, rotated -PI/2 to move East +X */}
      {[0, 1].map((idx) => (
        <group
          key={`cyclo-${idx}`}
          ref={(el) => {
            cycloRefs.current[idx] = el;
          }}
          position={[-30 + idx * 48, 0, 10.1]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          {/* Front Passenger Cab */}
          <mesh position={[0, 0.56, -0.45]} castShadow>
            <boxGeometry args={[0.96, 0.52, 1.05]} />
            <meshStandardMaterial color="#3F7D5A" roughness={0.65} />
          </mesh>
          <mesh position={[0, 0.52, -0.58]}>
            <boxGeometry args={[0.8, 0.22, 0.56]} />
            <meshStandardMaterial color="#C4512D" roughness={0.8} />
          </mesh>
          {/* Folded Canvas Canopy */}
          <mesh position={[0, 1.42, -0.35]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[1.02, 0.12, 1.15]} />
            <meshStandardMaterial color="#FFF6E5" roughness={0.75} />
          </mesh>
          {/* Rear Driver Frame & Saddle */}
          <mesh position={[0, 0.48, 0.55]} castShadow>
            <boxGeometry args={[0.3, 0.34, 0.96]} />
            <meshStandardMaterial color="#2E2019" />
          </mesh>
          {/* Spoked Front Wheels & Rear Wheel */}
          {[-0.5, 0.5].map((wx) => (
            <group key={`cwh-${wx}`} position={[wx, 0.3, -0.45]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.3, 0.3, 0.08, 14]} />
                <meshStandardMaterial color="#1F1916" />
              </mesh>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.2, 0.2, 0.09, 12]} />
                <meshStandardMaterial color="#C2C8CE" metalness={0.65} roughness={0.35} />
              </mesh>
            </group>
          ))}
          <mesh position={[0, 0.3, 0.95]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.3, 0.08, 14]} />
            <meshStandardMaterial color="#1F1916" />
          </mesh>
          {/* Cyclo Pedaler wearing Nón Lá / Driver cap */}
          <mesh position={[0, 1.12, 0.5]} castShadow>
            <capsuleGeometry args={[0.18, 0.38, 4, 8]} />
            <meshStandardMaterial color="#2B8C4E" />
          </mesh>
          <mesh position={[0, 1.56, 0.46]} castShadow>
            <sphereGeometry args={[0.14, 10, 8]} />
            <meshStandardMaterial color="#E6B48B" />
          </mesh>
          <mesh position={[0, 1.69, 0.46]} castShadow>
            <coneGeometry args={[0.28, 0.16, 12]} />
            <meshStandardMaterial color="#E7C88B" />
          </mesh>
        </group>
      ))}

      {/* Passing Detailed Motorbikes moving West (-X -> rotY = +PI/2) */}
      {[0, 1].map((idx) => (
        <group
          key={`moped-${idx}`}
          ref={(el) => {
            mopedRefs.current[idx] = el;
          }}
          position={[25 - idx * 45, 0, 13.8]}
          rotation={[0, Math.PI / 2, 0]}
        >
          <DetailedMotorbike
            position={[0, 0, 0]}
            rotationY={0}
            bodyColor={idx === 0 ? "#C4512D" : "#FFF6E5"}
          />
          <mesh position={[0, 1.08, 0.12]} castShadow>
            <capsuleGeometry args={[0.18, 0.38, 4, 8]} />
            <meshStandardMaterial color="#2B8C4E" />
          </mesh>
          <mesh position={[0, 1.5, 0.06]} castShadow>
            <sphereGeometry args={[0.16, 10, 8]} />
            <meshStandardMaterial color="#2B8C4E" roughness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Sculpted Curved Wooden Boats moored beside Pier */}
      {[
        { x: 10.2, z: 36.2, rotY: 0.12, hasCanopy: true },
        { x: 9.8, z: 42.0, rotY: -0.08, hasCanopy: false },
        { x: 35.8, z: 36.5, rotY: -0.15, hasCanopy: true },
        { x: 36.2, z: 42.4, rotY: 0.1, hasCanopy: false },
      ].map((boat, idx) => (
        <group
          key={`boat-${idx}`}
          ref={(el) => {
            boatRefs.current[idx] = el;
          }}
          position={[boat.x, -0.45, boat.z]}
          rotation={[0, boat.rotY, 0]}
        >
          {/* Tapered Pointed Timber Hull */}
          <mesh geometry={boatHullGeom} castShadow receiveShadow>
            <meshStandardMaterial color="#6D4127" roughness={0.84} />
          </mesh>
          {/* Wooden Cross Thwart Seats */}
          {[-0.75, 0.75].map((tz) => (
            <mesh key={`thw-${tz}`} position={[0, 0.36, tz]} castShadow>
              <boxGeometry args={[1.18, 0.07, 0.28]} />
              <meshStandardMaterial color="#9C6642" />
            </mesh>
          ))}
          {/* Resting Wooden Oar across gunwale */}
          <mesh position={[0.45, 0.42, 0.2]} rotation={[0.12, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 2.4, 6]} />
            <meshStandardMaterial color="#B88456" />
          </mesh>
          {/* Woven Bamboo Boat Cabin (Mui thuyền) */}
          {boat.hasCanopy ? (
            <mesh position={[0, 0.65, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry
                args={[0.72, 0.72, 1.85, 12, 1, false, -Math.PI * 0.5, Math.PI]}
              />
              <meshStandardMaterial color="#C89B62" roughness={0.88} side={THREE.DoubleSide} />
            </mesh>
          ) : null}
          {/* Glowing Storm Lantern at Boat Prow */}
          <mesh position={[0, 0.78, -1.85]}>
            <sphereGeometry args={[0.14, 8, 8]} />
            <meshStandardMaterial color="#F2B441" emissive="#F2B441" emissiveIntensity={1.15} />
          </mesh>
        </group>
      ))}

      {/* Fluttering Flags at Temple & Pier */}
      {[
        { x: -10.2, y: 4.9, z: -13.0, color: "#C4512D" },
        { x: 10.2, y: 4.9, z: -13.0, color: "#C4512D" },
        { x: -6.5, y: 3.4, z: -20.0, color: "#F2B441" },
        { x: 6.5, y: 3.4, z: -20.0, color: "#F2B441" },
        { x: 14.3, y: 2.2, z: 43.8, color: "#3F7D5A" },
        { x: 31.7, y: 2.2, z: 43.8, color: "#C4512D" },
      ].map((f, idx) => (
        <group key={`flag-pole-${idx}`} position={[f.x, f.y, f.z]}>
          <mesh position={[0, -0.5, 0]}>
            <cylinderGeometry args={[0.04, 0.05, 1.6, 6]} />
            <meshStandardMaterial color="#2E2019" />
          </mesh>
          <mesh
            ref={(el) => {
              flagRefs.current[idx] = el;
            }}
            position={[0.45, 0.15, 0]}
          >
            <boxGeometry args={[0.88, 0.52, 0.04]} />
            <meshStandardMaterial color={f.color} />
          </mesh>
        </group>
      ))}

      {/* Kids Flying Kites in Lotus Lake Park */}
      {[
        { childX: -41, childZ: 18.6, kiteX: -39, kiteZ: 25, color: "#F2B441", visualId: "student" as const },
        { childX: -14, childZ: 18.6, kiteX: -15, kiteZ: 26, color: "#C4512D", visualId: "youth" as const },
      ].map((k, idx) => (
        <group key={`kite-scene-${idx}`}>
          <group position={[k.childX, 0, k.childZ]} scale={[0.78, 0.78, 0.78]} rotation={[0, Math.PI, 0]}>
            <StylizedHuman visualId={k.visualId} />
          </group>
          <group
            ref={(el) => {
              kiteRefs.current[idx] = el;
            }}
            position={[k.kiteX, 9.5 + idx * 1.8, k.kiteZ]}
            rotation={[0.45, 0.3, 0]}
          >
            <mesh castShadow>
              <boxGeometry args={[1.35, 1.35, 0.05]} />
              <meshStandardMaterial color={k.color} />
            </mesh>
            <mesh position={[0, -1.3, 0]}>
              <boxGeometry args={[0.14, 1.4, 0.04]} />
              <meshStandardMaterial color="#FFF6E5" />
            </mesh>
          </group>
        </group>
      ))}

      {/* Temple Incense Smoke Puffs */}
      {[0, 1, 2].map((idx) => (
        <mesh
          key={`smoke-${idx}`}
          ref={(el) => {
            smokeRefs.current[idx] = el;
          }}
          position={[0, 1.2 + idx * 0.6, -18.5]}
        >
          <sphereGeometry args={[0.18, 8, 8]} />
          <meshStandardMaterial color="#FFF6E5" transparent opacity={0.28} />
        </mesh>
      ))}

      {/* Falling Tamarind Leaves */}
      {FALLING_LEAVES.map((leaf, idx) => (
        <mesh
          key={`leaf-${idx}`}
          ref={(el) => {
            leafRefs.current[idx] = el;
          }}
          position={[leaf.x, 3.2, leaf.z]}
        >
          <boxGeometry args={[0.12, 0.02, 0.08]} />
          <meshStandardMaterial color={idx % 2 === 0 ? "#8BC34A" : "#E5A93B"} />
        </mesh>
      ))}

      {/* Rippling Water Highlight Rings */}
      {[
        { x: -33, y: 0.11, z: 24.5 },
        { x: -20, y: 0.11, z: 25.0 },
        { x: 11, y: -0.52, z: 39.0 },
        { x: 35, y: -0.52, z: 40.5 },
      ].map((r, idx) => (
        <mesh
          key={`ripple-${idx}`}
          ref={(el) => {
            rippleRefs.current[idx] = el;
          }}
          position={[r.x, r.y, r.z]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.7, 0.85, 16]} />
          <meshBasicMaterial color="#FFF6E5" transparent opacity={0.32} />
        </mesh>
      ))}

      {/* Articulated Friendly Dog & Cat in Park & Cafe */}
      <group
        ref={(el) => {
          petRefs.current[0] = el;
        }}
        position={[-33, 0, 17.6]}
      >
        <mesh position={[0, 0.28, 0]} castShadow>
          <capsuleGeometry args={[0.12, 0.34, 4, 8]} />
          <meshStandardMaterial color="#D98B43" />
        </mesh>
        <mesh position={[0, 0.44, 0.26]} castShadow>
          <sphereGeometry args={[0.13, 10, 8]} />
          <meshStandardMaterial color="#D98B43" />
        </mesh>
        {/* Pointed dog ears + snout */}
        <mesh position={[-0.07, 0.56, 0.22]} castShadow>
          <coneGeometry args={[0.04, 0.1, 6]} />
          <meshStandardMaterial color="#8B4D1E" />
        </mesh>
        <mesh position={[0.07, 0.56, 0.22]} castShadow>
          <coneGeometry args={[0.04, 0.1, 6]} />
          <meshStandardMaterial color="#8B4D1E" />
        </mesh>
        <mesh position={[0, 0.42, 0.38]}>
          <boxGeometry args={[0.09, 0.08, 0.1]} />
          <meshStandardMaterial color="#FFF6E5" />
        </mesh>
        <mesh position={[0, 0.4, -0.28]} rotation={[0.6, 0, 0]}>
          <boxGeometry args={[0.06, 0.22, 0.06]} />
          <meshStandardMaterial color="#FFF6E5" />
        </mesh>
      </group>

      <group
        ref={(el) => {
          petRefs.current[1] = el;
        }}
        position={[-26.5, 0, -34.2]}
      >
        <mesh position={[0, 0.18, 0]} castShadow>
          <capsuleGeometry args={[0.09, 0.22, 4, 8]} />
          <meshStandardMaterial color="#FFF6E5" />
        </mesh>
        <mesh position={[0, 0.3, 0.18]} castShadow>
          <sphereGeometry args={[0.1, 10, 8]} />
          <meshStandardMaterial color="#F2B441" />
        </mesh>
        <mesh position={[-0.06, 0.4, 0.18]}>
          <coneGeometry args={[0.03, 0.07, 5]} />
          <meshStandardMaterial color="#C4512D" />
        </mesh>
        <mesh position={[0.06, 0.4, 0.18]}>
          <coneGeometry args={[0.03, 0.07, 5]} />
          <meshStandardMaterial color="#C4512D" />
        </mesh>
      </group>
    </group>
  );
}
