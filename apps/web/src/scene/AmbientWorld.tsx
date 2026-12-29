"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useSceneAssets } from "@/scene/SceneAssetsContext";
import {
  StylizedHuman,
  applyHumanDistanceLod,
  updateHumanRigAnimation,
  type HumanAnimState,
  type HumanLodState,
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

const KITE_SCENES = [
  { childX: -41, childZ: 18.6, kiteX: -39, kiteZ: 25, color: "#F2B441", visualId: "student" as const },
  { childX: -14, childZ: 18.6, kiteX: -15, kiteZ: 26, color: "#C4512D", visualId: "youth" as const },
] as const;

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

const LEAF_DUMMY = new THREE.Object3D();
const LEAF_COLOR = new THREE.Color();
const AMBIENT_HUMAN_CULL_METERS = 215;

export function AmbientWorld() {
  const { geometries, materials } = useSceneAssets();

  const walkerGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const walkerRigRefs = useRef<Array<HumanRigHandles | null>>([]);
  const walkerAnimRefs = useRef<HumanAnimState[]>(
    WALKER_ROUTES.map(() => ({ walkCycle: 0, walkBlend: 1 })),
  );
  const walkerLodRefs = useRef<HumanLodState[]>(
    WALKER_ROUTES.map(() => ({ detailVisible: true, shadowsEnabled: true })),
  );
  const walkerPrevPosRef = useRef<Array<{ x: number; z: number }>>(
    WALKER_ROUTES.map((r) => ({ x: r.baseX, z: r.baseZ })),
  );

  const spectatorGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const spectatorRigRefs = useRef<Array<HumanRigHandles | null>>([]);
  const spectatorAnimRefs = useRef<HumanAnimState[]>(
    TEMPLE_SPECTATORS.map(() => ({ walkCycle: 0, walkBlend: 0 })),
  );
  const spectatorLodRefs = useRef<HumanLodState[]>(
    TEMPLE_SPECTATORS.map(() => ({ detailVisible: true, shadowsEnabled: true })),
  );

  const kiteKidGroupRefs = useRef<Array<THREE.Group | null>>([]);
  const kiteKidRigRefs = useRef<Array<HumanRigHandles | null>>([]);
  const kiteKidLodRefs = useRef<HumanLodState[]>(
    KITE_SCENES.map(() => ({ detailVisible: true, shadowsEnabled: true })),
  );

  const cycloRefs = useRef<Array<THREE.Group | null>>([]);
  const mopedRefs = useRef<Array<THREE.Group | null>>([]);
  const boatRefs = useRef<Array<THREE.Group | null>>([]);
  const flagRefs = useRef<Array<THREE.Mesh | null>>([]);
  const kiteRefs = useRef<Array<THREE.Group | null>>([]);
  const leafInstancedRef = useRef<THREE.InstancedMesh | null>(null);
  const rippleGroupRef = useRef<THREE.Group | null>(null);
  const rippleRefs = useRef<Array<THREE.Mesh | null>>([]);
  const smokeGroupRef = useRef<THREE.Group | null>(null);
  const smokeRefs = useRef<Array<THREE.Mesh | null>>([]);
  const petRefs = useRef<Array<THREE.Group | null>>([]);

  const boatHullGeom = useMemo(() => buildBoatHullGeometry(), []);

  useEffect(() => {
    return () => {
      boatHullGeom.dispose();
    };
  }, [boatHullGeom]);

  const g = useMemo(
    () => ({
      cycloCab: geometries.box(0.96, 0.52, 1.05),
      cycloSeat: geometries.box(0.8, 0.22, 0.56),
      cycloCanopy: geometries.box(1.02, 0.12, 1.15),
      cycloFrame: geometries.box(0.3, 0.34, 0.96),
      cycloTire: geometries.cylinder(0.3, 0.3, 0.08, 14),
      cycloHub: geometries.cylinder(0.2, 0.2, 0.09, 12),
      riderTorso: geometries.capsule(0.18, 0.38, 4, 8),
      riderHead: geometries.sphere(0.14, 10, 8),
      riderHat: geometries.cone(0.28, 0.16, 12),
      mopedHelmet: geometries.sphere(0.16, 10, 8),
      boatThwart: geometries.box(1.18, 0.07, 0.28),
      boatOar: geometries.cylinder(0.025, 0.025, 2.4, 6),
      boatCanopy: geometries.cylinder(0.72, 0.72, 1.85, 12, 1, false, -Math.PI * 0.5, Math.PI),
      boatLantern: geometries.sphere(0.14, 8, 8),
      flagPole: geometries.cylinder(0.04, 0.05, 1.6, 6),
      flagCloth: geometries.box(0.88, 0.52, 0.04),
      kiteBody: geometries.box(1.35, 1.35, 0.05),
      kiteTail: geometries.box(0.14, 1.4, 0.04),
      smoke: geometries.sphere(0.18, 8, 8),
      leaf: geometries.box(0.12, 0.02, 0.08),
      ripple: geometries.ring(0.7, 0.85, 16),
      dogBody: geometries.capsule(0.12, 0.34, 4, 8),
      dogHead: geometries.sphere(0.13, 10, 8),
      dogEar: geometries.cone(0.04, 0.1, 6),
      dogSnout: geometries.box(0.09, 0.08, 0.1),
      dogTail: geometries.box(0.06, 0.22, 0.06),
      catBody: geometries.capsule(0.09, 0.22, 4, 8),
      catHead: geometries.sphere(0.1, 10, 8),
      catEar: geometries.cone(0.03, 0.07, 5),
    }),
    [geometries],
  );

  const m = useMemo(
    () => ({
      green: materials.getStandard({ color: "#3F7D5A", roughness: 0.65 }),
      redSeat: materials.getStandard({ color: "#C4512D", roughness: 0.8 }),
      creamCanopy: materials.getStandard({ color: "#FFF6E5", roughness: 0.75 }),
      darkWood: materials.getStandard({ color: "#2E2019" }),
      tire: materials.getStandard({ color: "#1F1916" }),
      rim: materials.getStandard({ color: "#C2C8CE", metalness: 0.65, roughness: 0.35 }),
      driverShirt: materials.getStandard({ color: "#2B8C4E" }),
      driverHelmet: materials.getStandard({ color: "#2B8C4E", roughness: 0.35 }),
      skin: materials.getStandard({ color: "#E6B48B" }),
      nonLa: materials.getStandard({ color: "#E7C88B" }),
      boatHull: materials.getStandard({ color: "#6D4127", roughness: 0.84 }),
      boatThwart: materials.getStandard({ color: "#9C6642" }),
      boatOar: materials.getStandard({ color: "#B88456" }),
      boatCanopy: materials.getStandard({
        color: "#C89B62",
        roughness: 0.88,
        side: THREE.DoubleSide,
      }),
      boatLantern: materials.getStandard({
        color: "#F2B441",
        emissive: "#F2B441",
        emissiveIntensity: 1.15,
      }),
      flagRed: materials.getStandard({ color: "#C4512D" }),
      flagYellow: materials.getStandard({ color: "#F2B441" }),
      flagGreen: materials.getStandard({ color: "#3F7D5A" }),
      cream: materials.getStandard({ color: "#FFF6E5" }),
      smoke: materials.getStandard({ color: "#FFF6E5", transparent: true, opacity: 0.28 }),
      leaf: materials.getStandard({ color: "#ffffff" }),
      ripple: materials.getBasic({ color: "#FFF6E5", transparent: true, opacity: 0.32 }),
      dogFur: materials.getStandard({ color: "#D98B43" }),
      dogEar: materials.getStandard({ color: "#8B4D1E" }),
      catHead: materials.getStandard({ color: "#F2B441" }),
    }),
    [materials],
  );

  useLayoutEffect(() => {
    const mesh = leafInstancedRef.current;
    if (!mesh) return;

    for (let i = 0; i < FALLING_LEAVES.length; i += 1) {
      const leaf = FALLING_LEAVES[i];
      if (!leaf) continue;
      LEAF_DUMMY.position.set(leaf.x, 3.2, leaf.z);
      LEAF_DUMMY.rotation.set(0, 0, leaf.phase);
      LEAF_DUMMY.scale.set(1, 1, 1);
      LEAF_DUMMY.updateMatrix();
      mesh.setMatrixAt(i, LEAF_DUMMY.matrix);
      LEAF_COLOR.set(i % 2 === 0 ? "#8BC34A" : "#E5A93B");
      mesh.setColorAt(i, LEAF_COLOR);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const clampedDt = Math.min(delta, 0.1);
    const camX = state.camera.position.x;
    const camZ = state.camera.position.z;

    // 1. Strolling Townsfolk & Street Vendors with distance LOD
    for (let i = 0; i < WALKER_ROUTES.length; i += 1) {
      const route = WALKER_ROUTES[i];
      const group = walkerGroupRefs.current[i];
      const rig = walkerRigRefs.current[i];
      const animState = walkerAnimRefs.current[i];
      const lodState = walkerLodRefs.current[i];
      const prev = walkerPrevPosRef.current[i];
      if (!route || !group || !animState || !lodState || !prev) continue;

      const s = Math.sin(t * route.speed + route.phase);
      const c = Math.cos(t * route.speed + route.phase);
      const px = route.baseX + s * route.rangeX;
      const pz = route.baseZ + s * route.rangeZ;

      const distToCam = Math.hypot(px - camX, pz - camZ);
      const visible = distToCam <= AMBIENT_HUMAN_CULL_METERS;
      if (group.visible !== visible) {
        group.visible = visible;
      }
      if (!visible) continue;

      const dist = Math.hypot(px - prev.x, pz - prev.z);
      const speedMetersPerSec = clampedDt > 0.0005 ? dist / clampedDt : 0;
      prev.x = px;
      prev.z = pz;

      group.position.set(px, 0, pz);
      const dirX = c * route.rangeX;
      const dirZ = c * route.rangeZ;
      if (Math.hypot(dirX, dirZ) > 0.001) {
        group.rotation.y = Math.atan2(-dirX, -dirZ);
      }

      if (rig) {
        applyHumanDistanceLod(rig, lodState, distToCam, 32, 44);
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
      const lodState = spectatorLodRefs.current[i];
      if (!spec || !group || !animState || !lodState) continue;

      const distToCam = Math.hypot(spec.x - camX, spec.z - camZ);
      const visible = distToCam <= AMBIENT_HUMAN_CULL_METERS;
      if (group.visible !== visible) {
        group.visible = visible;
      }
      if (!visible) continue;

      group.position.y = Math.max(0, Math.sin(t * 2.4 + spec.phase)) * 0.06;
      if (rig) {
        applyHumanDistanceLod(rig, lodState, distToCam, 32, 44);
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

    // 2b. Kite-flying kids LOD
    for (let i = 0; i < KITE_SCENES.length; i += 1) {
      const k = KITE_SCENES[i];
      const group = kiteKidGroupRefs.current[i];
      const rig = kiteKidRigRefs.current[i];
      const lodState = kiteKidLodRefs.current[i];
      if (!k || !group || !lodState) continue;

      const distToCam = Math.hypot(k.childX - camX, k.childZ - camZ);
      const visible = distToCam <= AMBIENT_HUMAN_CULL_METERS;
      if (group.visible !== visible) {
        group.visible = visible;
      }
      if (visible && rig) {
        applyHumanDistanceLod(rig, lodState, distToCam, 32, 44);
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

    // 8. Falling golden-green tamarind leaves (1 instanced draw call, hidden when far)
    const leafMesh = leafInstancedRef.current;
    if (leafMesh) {
      const nearLeaves = Math.hypot(camX + 29, camZ + 21) <= 56;
      leafMesh.visible = nearLeaves;
      if (nearLeaves) {
        for (let i = 0; i < FALLING_LEAVES.length; i += 1) {
          const leafSpec = FALLING_LEAVES[i];
          if (!leafSpec) continue;
          const cycle = ((t * leafSpec.speed + leafSpec.phase) % 4.6) / 4.6;
          LEAF_DUMMY.position.set(
            leafSpec.x + Math.sin(t * 2 + leafSpec.phase) * 0.55,
            4.6 - cycle * 4.4,
            leafSpec.z + Math.cos(t * 1.7 + leafSpec.phase) * 0.5,
          );
          LEAF_DUMMY.rotation.set(t * 1.8, t * 1.4, leafSpec.phase);
          LEAF_DUMMY.updateMatrix();
          leafMesh.setMatrixAt(i, LEAF_DUMMY.matrix);
        }
        leafMesh.instanceMatrix.needsUpdate = true;
      }
    }

    // 9. Rippling water rings (hidden when far from waterfront)
    if (rippleGroupRef.current) {
      const nearWater = camZ >= -25;
      rippleGroupRef.current.visible = nearWater;
      if (nearWater) {
        for (let i = 0; i < 4; i += 1) {
          const ripple = rippleRefs.current[i];
          if (!ripple) continue;
          const phase = (t * 0.45 + i * 0.25) % 1;
          const scale = 0.7 + phase * 1.6;
          ripple.scale.set(scale, 1, scale);
        }
      }
    }

    // 10. Subtle incense smoke rising at Temple Cauldron
    if (smokeGroupRef.current) {
      const nearTemple = Math.hypot(camX, camZ + 18.5) <= 55;
      smokeGroupRef.current.visible = nearTemple;
      if (nearTemple) {
        for (let i = 0; i < 3; i += 1) {
          const puff = smokeRefs.current[i];
          if (!puff) continue;
          const cycle = (t * 0.4 + i * 0.33) % 1;
          puff.position.set(
            Math.sin(t * 1.6 + i) * 0.18,
            1.15 + cycle * 1.9,
            -18.5 + Math.cos(t * 1.3 + i) * 0.14,
          );
          const scale = 0.45 + cycle * 0.9;
          puff.scale.set(scale, scale, scale);
        }
      }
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
      {/* Articulated Pedestrians & Street Vendors */}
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

      {/* Detailed Cyclos (Xích lô) */}
      {[0, 1].map((idx) => (
        <group
          key={`cyclo-${idx}`}
          ref={(el) => {
            cycloRefs.current[idx] = el;
          }}
          position={[-30 + idx * 48, 0, 10.1]}
          rotation={[0, -Math.PI / 2, 0]}
        >
          <mesh position={[0, 0.56, -0.45]} geometry={g.cycloCab} material={m.green} castShadow />
          <mesh position={[0, 0.52, -0.58]} geometry={g.cycloSeat} material={m.redSeat} />
          <mesh
            position={[0, 1.42, -0.35]}
            rotation={[0.14, 0, 0]}
            geometry={g.cycloCanopy}
            material={m.creamCanopy}
            castShadow
          />
          <mesh position={[0, 0.48, 0.55]} geometry={g.cycloFrame} material={m.darkWood} castShadow />
          {[-0.5, 0.5].map((wx) => (
            <group key={`cwh-${wx}`} position={[wx, 0.3, -0.45]}>
              <mesh rotation={[0, 0, Math.PI / 2]} geometry={g.cycloTire} material={m.tire} />
              <mesh rotation={[0, 0, Math.PI / 2]} geometry={g.cycloHub} material={m.rim} />
            </group>
          ))}
          <mesh
            position={[0, 0.3, 0.95]}
            rotation={[0, 0, Math.PI / 2]}
            geometry={g.cycloTire}
            material={m.tire}
          />
          <mesh position={[0, 1.12, 0.5]} geometry={g.riderTorso} material={m.driverShirt} castShadow />
          <mesh position={[0, 1.56, 0.46]} geometry={g.riderHead} material={m.skin} castShadow />
          <mesh position={[0, 1.69, 0.46]} geometry={g.riderHat} material={m.nonLa} castShadow />
        </group>
      ))}

      {/* Passing Detailed Motorbikes */}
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
          <mesh position={[0, 1.08, 0.12]} geometry={g.riderTorso} material={m.driverShirt} castShadow />
          <mesh position={[0, 1.5, 0.06]} geometry={g.mopedHelmet} material={m.driverHelmet} castShadow />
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
          <mesh geometry={boatHullGeom} material={m.boatHull} castShadow receiveShadow />
          {[-0.75, 0.75].map((tz) => (
            <mesh
              key={`thw-${tz}`}
              position={[0, 0.36, tz]}
              geometry={g.boatThwart}
              material={m.boatThwart}
              castShadow
            />
          ))}
          <mesh
            position={[0.45, 0.42, 0.2]}
            rotation={[0.12, 0.25, 0]}
            geometry={g.boatOar}
            material={m.boatOar}
            castShadow
          />
          {boat.hasCanopy ? (
            <mesh
              position={[0, 0.65, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              geometry={g.boatCanopy}
              material={m.boatCanopy}
              castShadow
            />
          ) : null}
          <mesh position={[0, 0.78, -1.85]} geometry={g.boatLantern} material={m.boatLantern} />
        </group>
      ))}

      {/* Fluttering Flags at Temple & Pier */}
      {[
        { x: -10.2, y: 4.9, z: -13.0, mat: m.flagRed },
        { x: 10.2, y: 4.9, z: -13.0, mat: m.flagRed },
        { x: -6.5, y: 3.4, z: -20.0, mat: m.flagYellow },
        { x: 6.5, y: 3.4, z: -20.0, mat: m.flagYellow },
        { x: 14.3, y: 2.2, z: 43.8, mat: m.flagGreen },
        { x: 31.7, y: 2.2, z: 43.8, mat: m.flagRed },
      ].map((f, idx) => (
        <group key={`flag-pole-${idx}`} position={[f.x, f.y, f.z]}>
          <mesh position={[0, -0.5, 0]} geometry={g.flagPole} material={m.darkWood} />
          <mesh
            ref={(el) => {
              flagRefs.current[idx] = el;
            }}
            position={[0.45, 0.15, 0]}
            geometry={g.flagCloth}
            material={f.mat}
          />
        </group>
      ))}

      {/* Kids Flying Kites in Lotus Lake Park */}
      {KITE_SCENES.map((k, idx) => (
        <group key={`kite-scene-${idx}`}>
          <group
            ref={(el) => {
              kiteKidGroupRefs.current[idx] = el;
            }}
            position={[k.childX, 0, k.childZ]}
            scale={[0.78, 0.78, 0.78]}
            rotation={[0, Math.PI, 0]}
          >
            <StylizedHuman
              ref={(el) => {
                kiteKidRigRefs.current[idx] = el;
              }}
              visualId={k.visualId}
            />
          </group>
          <group
            ref={(el) => {
              kiteRefs.current[idx] = el;
            }}
            position={[k.kiteX, 9.5 + idx * 1.8, k.kiteZ]}
            rotation={[0.45, 0.3, 0]}
          >
            <mesh
              geometry={g.kiteBody}
              material={idx === 0 ? m.flagYellow : m.flagRed}
              castShadow
            />
            <mesh position={[0, -1.3, 0]} geometry={g.kiteTail} material={m.cream} />
          </group>
        </group>
      ))}

      {/* Temple Incense Smoke Puffs */}
      <group ref={smokeGroupRef}>
        {[0, 1, 2].map((idx) => (
          <mesh
            key={`smoke-${idx}`}
            ref={(el) => {
              smokeRefs.current[idx] = el;
            }}
            position={[0, 1.2 + idx * 0.6, -18.5]}
            geometry={g.smoke}
            material={m.smoke}
          />
        ))}
      </group>

      {/* Falling Tamarind Leaves (Single InstancedMesh) */}
      <instancedMesh
        ref={leafInstancedRef}
        args={[g.leaf, m.leaf, FALLING_LEAVES.length]}
        frustumCulled={false}
      />

      {/* Rippling Water Highlight Rings */}
      <group ref={rippleGroupRef}>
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
            geometry={g.ripple}
            material={m.ripple}
          />
        ))}
      </group>

      {/* Articulated Friendly Dog & Cat in Park & Cafe */}
      <group
        ref={(el) => {
          petRefs.current[0] = el;
        }}
        position={[-33, 0, 17.6]}
      >
        <mesh position={[0, 0.28, 0]} geometry={g.dogBody} material={m.dogFur} castShadow />
        <mesh position={[0, 0.44, 0.26]} geometry={g.dogHead} material={m.dogFur} castShadow />
        <mesh position={[-0.07, 0.56, 0.22]} geometry={g.dogEar} material={m.dogEar} castShadow />
        <mesh position={[0.07, 0.56, 0.22]} geometry={g.dogEar} material={m.dogEar} castShadow />
        <mesh position={[0, 0.42, 0.38]} geometry={g.dogSnout} material={m.cream} />
        <mesh position={[0, 0.4, -0.28]} rotation={[0.6, 0, 0]} geometry={g.dogTail} material={m.cream} />
      </group>

      <group
        ref={(el) => {
          petRefs.current[1] = el;
        }}
        position={[-26.5, 0, -34.2]}
      >
        <mesh position={[0, 0.18, 0]} geometry={g.catBody} material={m.cream} castShadow />
        <mesh position={[0, 0.3, 0.18]} geometry={g.catHead} material={m.catHead} castShadow />
        <mesh position={[-0.06, 0.4, 0.18]} geometry={g.catEar} material={m.flagRed} />
        <mesh position={[0.06, 0.4, 0.18]} geometry={g.catEar} material={m.flagRed} />
      </group>
    </group>
  );
}
