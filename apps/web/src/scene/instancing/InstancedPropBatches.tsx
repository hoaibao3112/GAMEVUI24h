"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useSceneAssets } from "@/scene/SceneAssetsContext";
import type { MarketStallSpec, TableClusterSpec } from "@/scene/cafeLayout";
import { mergeNormalizedParts } from "@/scene/humanoid/humanoidGeometry";
import type { CafeTextureSet } from "@/scene/proceduralTextures";

export interface InstancePlacement {
  readonly position: readonly [number, number, number];
  readonly rotation?: readonly [number, number, number];
  readonly scale?: readonly [number, number, number];
  readonly color?: string;
}

export interface StaticInstanceLayerProps {
  readonly geometry: THREE.BufferGeometry;
  readonly material: THREE.Material;
  readonly instances: readonly InstancePlacement[];
  readonly castShadow?: boolean;
  readonly receiveShadow?: boolean;
  readonly frustumCulled?: boolean;
}

const SCRATCH_PARENT = new THREE.Object3D();
const SCRATCH_CHILD = new THREE.Object3D();
const SCRATCH_MATRIX = new THREE.Matrix4();
const SCRATCH_COLOR = new THREE.Color();

function composeWorldPlacement(
  parentPos: readonly [number, number, number],
  parentRotY: number,
  localPos: readonly [number, number, number],
  localRot: readonly [number, number, number] = [0, 0, 0],
  localScale: readonly [number, number, number] = [1, 1, 1],
  color?: string,
): InstancePlacement {
  SCRATCH_PARENT.position.set(parentPos[0], parentPos[1], parentPos[2]);
  SCRATCH_PARENT.rotation.set(0, parentRotY, 0);
  SCRATCH_PARENT.scale.set(1, 1, 1);
  SCRATCH_PARENT.updateMatrix();

  SCRATCH_CHILD.position.set(localPos[0], localPos[1], localPos[2]);
  SCRATCH_CHILD.rotation.set(localRot[0], localRot[1], localRot[2]);
  SCRATCH_CHILD.scale.set(localScale[0], localScale[1], localScale[2]);
  SCRATCH_CHILD.updateMatrix();

  SCRATCH_MATRIX.multiplyMatrices(SCRATCH_PARENT.matrix, SCRATCH_CHILD.matrix);
  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  SCRATCH_MATRIX.decompose(pos, quat, scl);
  const euler = new THREE.Euler().setFromQuaternion(quat, "XYZ");

  return {
    position: [pos.x, pos.y, pos.z],
    rotation: [euler.x, euler.y, euler.z],
    scale: [scl.x, scl.y, scl.z],
    color,
  };
}

export function StaticInstanceLayer({
  geometry,
  material,
  instances,
  castShadow = false,
  receiveShadow = false,
  frustumCulled = true,
}: StaticInstanceLayerProps) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || instances.length === 0) {
      return;
    }

    const dummy = new THREE.Object3D();
    let hasColor = false;

    for (let i = 0; i < instances.length; i += 1) {
      const item = instances[i];
      if (!item) continue;

      dummy.position.set(item.position[0], item.position[1], item.position[2]);
      if (item.rotation) {
        dummy.rotation.set(item.rotation[0], item.rotation[1], item.rotation[2]);
      } else {
        dummy.rotation.set(0, 0, 0);
      }
      if (item.scale) {
        dummy.scale.set(item.scale[0], item.scale[1], item.scale[2]);
      } else {
        dummy.scale.set(1, 1, 1);
      }
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      if (item.color) {
        hasColor = true;
        SCRATCH_COLOR.set(item.color);
        mesh.setColorAt(i, SCRATCH_COLOR);
      }
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (hasColor && mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();
  }, [instances]);

  if (instances.length === 0) {
    return null;
  }

  return (
    <instancedMesh
      key={instances.length}
      ref={meshRef}
      args={[geometry, material, instances.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
      frustumCulled={frustumCulled}
    />
  );
}

export interface LanternPlacement {
  readonly position: readonly [number, number, number];
  readonly color: string;
}

export function LanternBatch({
  lanterns,
  includeTassel = true,
}: {
  readonly lanterns: readonly LanternPlacement[];
  readonly includeTassel?: boolean;
}) {
  const { geometries, materials } = useSceneAssets();

  const trimGeom = useMemo(
    () =>
      geometries.getOrCreate("prop:lanternTrim", () => {
        const cord = new THREE.CylinderGeometry(0.012, 0.012, 0.34, 6);
        cord.translate(0, 0.26, 0);
        const topCap = new THREE.CylinderGeometry(0.09, 0.09, 0.045, 10);
        topCap.translate(0, 0.19, 0);
        const botCap = new THREE.CylinderGeometry(0.09, 0.09, 0.045, 10);
        botCap.translate(0, -0.19, 0);
        return mergeNormalizedParts([cord, topCap, botCap]);
      }),
    [geometries],
  );

  const globeGeom = useMemo(() => geometries.sphere(0.21, 12, 10), [geometries]);
  const tasselGeom = useMemo(() => geometries.cone(0.035, 0.16, 6), [geometries]);

  const trimMat = useMemo(() => materials.getStandard({ color: "#2E2019" }), [materials]);
  const tasselMat = useMemo(() => materials.getStandard({ color: "#C4512D" }), [materials]);

  const trimInstances = useMemo<InstancePlacement[]>(
    () => lanterns.map((l) => ({ position: l.position })),
    [lanterns],
  );

  const tasselInstances = useMemo<InstancePlacement[]>(
    () =>
      lanterns.map((l) => ({
        position: [l.position[0], l.position[1] - 0.3, l.position[2]],
      })),
    [lanterns],
  );

  const globeGroups = useMemo(() => {
    const byColor = new Map<string, InstancePlacement[]>();
    for (const lantern of lanterns) {
      const list = byColor.get(lantern.color) ?? [];
      list.push({ position: lantern.position });
      byColor.set(lantern.color, list);
    }
    return Array.from(byColor.entries()).map(([color, instances]) => ({
      color,
      instances,
      material: materials.getStandard({
        color,
        emissive: color,
        emissiveIntensity: 0.95,
        roughness: 0.38,
      }),
    }));
  }, [lanterns, materials]);

  return (
    <group>
      <StaticInstanceLayer geometry={trimGeom} material={trimMat} instances={trimInstances} />
      {includeTassel ? (
        <StaticInstanceLayer
          geometry={tasselGeom}
          material={tasselMat}
          instances={tasselInstances}
        />
      ) : null}
      {globeGroups.map((group) => (
        <StaticInstanceLayer
          key={`lantern-globe-${group.color}`}
          geometry={globeGeom}
          material={group.material}
          instances={group.instances}
          castShadow
        />
      ))}
    </group>
  );
}

export function StreetLampBatch({
  positions,
}: {
  readonly positions: readonly (readonly [number, number, number])[];
}) {
  const { geometries, materials } = useSceneAssets();

  const baseGeom = useMemo(() => geometries.cylinder(0.16, 0.22, 0.44, 10), [geometries]);
  const poleGeom = useMemo(() => geometries.cylinder(0.065, 0.1, 4.1, 8), [geometries]);
  const armGeom = useMemo(() => geometries.cylinder(0.04, 0.05, 0.65, 8), [geometries]);
  const shadeGeom = useMemo(() => geometries.cone(0.24, 0.14, 10), [geometries]);
  const bulbGeom = useMemo(() => geometries.sphere(0.14, 10, 8), [geometries]);

  const baseMat = useMemo(
    () => materials.getStandard({ color: "#25201D", roughness: 0.65, metalness: 0.35 }),
    [materials],
  );
  const poleMat = useMemo(
    () => materials.getStandard({ color: "#2B2522", roughness: 0.65, metalness: 0.35 }),
    [materials],
  );
  const armMat = useMemo(
    () => materials.getStandard({ color: "#2B2522", metalness: 0.35 }),
    [materials],
  );
  const shadeMat = useMemo(
    () => materials.getStandard({ color: "#2E2019", metalness: 0.3 }),
    [materials],
  );
  const bulbMat = useMemo(
    () =>
      materials.getStandard({
        color: "#FFF6E5",
        emissive: "#F2B441",
        emissiveIntensity: 1.35,
      }),
    [materials],
  );

  const batches = useMemo(
    () => ({
      bases: positions.map((p) => ({ position: [p[0], p[1] + 0.22, p[2]] as const })),
      poles: positions.map((p) => ({ position: [p[0], p[1] + 2.15, p[2]] as const })),
      arms: positions.map((p) => ({
        position: [p[0], p[1] + 4.15, p[2] + 0.26] as const,
        rotation: [0.55, 0, 0] as const,
      })),
      shades: positions.map((p) => ({ position: [p[0], p[1] + 4.35, p[2] + 0.5] as const })),
      bulbs: positions.map((p) => ({ position: [p[0], p[1] + 4.24, p[2] + 0.5] as const })),
    }),
    [positions],
  );

  return (
    <group>
      <StaticInstanceLayer geometry={baseGeom} material={baseMat} instances={batches.bases} castShadow />
      <StaticInstanceLayer geometry={poleGeom} material={poleMat} instances={batches.poles} castShadow />
      <StaticInstanceLayer geometry={armGeom} material={armMat} instances={batches.arms} castShadow />
      <StaticInstanceLayer geometry={shadeGeom} material={shadeMat} instances={batches.shades} />
      <StaticInstanceLayer geometry={bulbGeom} material={bulbMat} instances={batches.bulbs} />
    </group>
  );
}

export interface TreePlacement {
  readonly position: readonly [number, number, number];
  readonly scale?: number;
}

export function TreeBatch({
  trees,
}: {
  readonly trees: readonly TreePlacement[];
}) {
  const { geometries, materials } = useSceneAssets();

  const planterGeom = useMemo(() => geometries.cylinder(0.98, 1.08, 0.32, 12), [geometries]);
  const woodGeom = useMemo(
    () =>
      geometries.getOrCreate("prop:treeTrunkBranches", () => {
        const trunk = new THREE.CylinderGeometry(0.31, 0.52, 3.1, 10);
        trunk.translate(0, 1.55, 0);
        const leftBranch = new THREE.CylinderGeometry(0.16, 0.24, 1.5, 8);
        leftBranch.rotateZ(0.5);
        leftBranch.translate(-0.65, 2.95, 0.22);
        const rightBranch = new THREE.CylinderGeometry(0.16, 0.24, 1.4, 8);
        rightBranch.rotateZ(-0.45);
        rightBranch.translate(0.65, 3.1, -0.18);
        return mergeNormalizedParts([trunk, leftBranch, rightBranch]);
      }),
    [geometries],
  );
  const foliageGeom = useMemo(() => geometries.dodecahedron(1, 1), [geometries]);

  const planterMat = useMemo(
    () => materials.getStandard({ color: "#7C685D", roughness: 0.9 }),
    [materials],
  );
  const woodMat = useMemo(
    () => materials.getStandard({ color: "#4E3524", roughness: 0.95 }),
    [materials],
  );
  const foliageMat = useMemo(
    () => materials.getStandard({ color: "#ffffff", roughness: 0.84 }),
    [materials],
  );

  const batches = useMemo(() => {
    const planters: InstancePlacement[] = [];
    const trunks: InstancePlacement[] = [];
    const canopies: InstancePlacement[] = [];

    for (const tree of trees) {
      const s = tree.scale ?? 1;
      const [tx, ty, tz] = tree.position;
      planters.push({
        position: [tx, ty + 0.16 * s, tz],
        scale: [s, s, s],
      });
      trunks.push({
        position: [tx, ty, tz],
        scale: [s, s, s],
      });

      canopies.push(
        {
          position: [tx, ty + 4.2 * s, tz],
          scale: [2.35 * s, 2.35 * s, 2.35 * s],
          color: "#3F7D5A",
        },
        {
          position: [tx - 1.55 * s, ty + 3.75 * s, tz + 0.65 * s],
          scale: [1.5 * s, 1.5 * s, 1.5 * s],
          color: "#4C8D67",
        },
        {
          position: [tx + 1.55 * s, ty + 3.88 * s, tz - 0.55 * s],
          scale: [1.55 * s, 1.55 * s, 1.55 * s],
          color: "#387050",
        },
      );
    }

    return { planters, trunks, canopies };
  }, [trees]);

  return (
    <group>
      <StaticInstanceLayer
        geometry={planterGeom}
        material={planterMat}
        instances={batches.planters}
        receiveShadow
      />
      <StaticInstanceLayer
        geometry={woodGeom}
        material={woodMat}
        instances={batches.trunks}
        castShadow
      />
      <StaticInstanceLayer
        geometry={foliageGeom}
        material={foliageMat}
        instances={batches.canopies}
        castShadow
      />
    </group>
  );
}

export function TreePodsBatch({
  trees,
}: {
  readonly trees: readonly TreePlacement[];
}) {
  const { geometries, materials } = useSceneAssets();
  const podGeom = useMemo(() => geometries.capsule(0.04, 0.24, 3, 6), [geometries]);
  const podMat = useMemo(
    () => materials.getStandard({ color: "#7A4C2C", roughness: 0.8 }),
    [materials],
  );

  const pods = useMemo(() => {
    const result: InstancePlacement[] = [];
    const podOffsetsX = [-1.1, -0.35, 0.55, 1.25];
    for (const tree of trees) {
      const s = tree.scale ?? 1;
      const [tx, ty, tz] = tree.position;
      for (let i = 0; i < podOffsetsX.length; i += 1) {
        const px = podOffsetsX[i] ?? 0;
        result.push({
          position: [
            tx + px * s,
            ty + (2.85 + (i % 2) * 0.2) * s,
            tz + (i - 1.5) * 0.35 * s,
          ],
          scale: [s, s, s],
        });
      }
    }
    return result;
  }, [trees]);

  return <StaticInstanceLayer geometry={podGeom} material={podMat} instances={pods} />;
}

export function PottedPlantBatch({
  positions,
}: {
  readonly positions: readonly (readonly [number, number, number])[];
}) {
  const { geometries, materials } = useSceneAssets();

  const potGeom = useMemo(() => geometries.cylinder(0.29, 0.21, 0.48, 12), [geometries]);
  const rimGeom = useMemo(() => geometries.cylinder(0.31, 0.29, 0.07, 12), [geometries]);
  const foliageGeom = useMemo(() => geometries.dodecahedron(1, 1), [geometries]);
  const flowerGeom = useMemo(() => geometries.sphere(0.06, 6, 6), [geometries]);

  const potMat = useMemo(
    () => materials.getStandard({ color: "#B54B2B", roughness: 0.62 }),
    [materials],
  );
  const rimMat = useMemo(
    () => materials.getStandard({ color: "#9E3E22", roughness: 0.6 }),
    [materials],
  );
  const foliageMat = useMemo(
    () => materials.getStandard({ color: "#ffffff", roughness: 0.82 }),
    [materials],
  );
  const flowerMat = useMemo(() => materials.getStandard({ color: "#E65A7D" }), [materials]);

  const batches = useMemo(() => {
    const pots: InstancePlacement[] = [];
    const rims: InstancePlacement[] = [];
    const foliage: InstancePlacement[] = [];
    const flowers: InstancePlacement[] = [];

    const flowerOffsets: ReadonlyArray<readonly [number, number, number]> = [
      [0.24, 0.92, 0.14],
      [-0.18, 0.9, -0.05],
      [0.04, 1.02, -0.12],
    ];

    for (const [px, py, pz] of positions) {
      pots.push({ position: [px, py + 0.24, pz] });
      rims.push({ position: [px, py + 0.46, pz] });
      foliage.push(
        { position: [px, py + 0.68, pz], scale: [0.38, 0.38, 0.38], color: "#3F7D5A" },
        { position: [px + 0.16, py + 0.84, pz + 0.1], scale: [0.24, 0.24, 0.24], color: "#4E8F6A" },
        { position: [px - 0.14, py + 0.78, pz - 0.12], scale: [0.2, 0.2, 0.2], color: "#356D4D" },
      );
      for (const [fx, fy, fz] of flowerOffsets) {
        flowers.push({ position: [px + fx, py + fy, pz + fz] });
      }
    }

    return { pots, rims, foliage, flowers };
  }, [positions]);

  return (
    <group>
      <StaticInstanceLayer
        geometry={potGeom}
        material={potMat}
        instances={batches.pots}
        castShadow
        receiveShadow
      />
      <StaticInstanceLayer geometry={rimGeom} material={rimMat} instances={batches.rims} castShadow />
      <StaticInstanceLayer
        geometry={foliageGeom}
        material={foliageMat}
        instances={batches.foliage}
        castShadow
      />
      <StaticInstanceLayer geometry={flowerGeom} material={flowerMat} instances={batches.flowers} />
    </group>
  );
}

export interface PlasticStoolPlacement {
  readonly position: readonly [number, number, number];
  readonly color: string;
}

export function PlasticStoolBatch({
  stools,
}: {
  readonly stools: readonly PlasticStoolPlacement[];
}) {
  const { geometries, materials } = useSceneAssets();

  const stoolBodyGeom = useMemo(
    () =>
      geometries.getOrCreate("prop:plasticStoolBody", () => {
        const seat = new THREE.BoxGeometry(0.37, 0.055, 0.37);
        seat.translate(0, 0.36, 0);
        const legSpecs: ReadonlyArray<readonly [number, number, number, number]> = [
          [-0.13, -0.13, -0.08, 0.08],
          [0.13, -0.13, -0.08, -0.08],
          [-0.13, 0.13, 0.08, 0.08],
          [0.13, 0.13, 0.08, -0.08],
        ];
        const parts: THREE.BufferGeometry[] = [seat];
        for (const [lx, lz, rx, rz] of legSpecs) {
          const leg = new THREE.BoxGeometry(0.055, 0.37, 0.055);
          leg.rotateX(rx);
          leg.rotateZ(rz);
          leg.translate(lx, 0.18, lz);
          parts.push(leg);
        }
        return mergeNormalizedParts(parts);
      }),
    [geometries],
  );
  const ventGeom = useMemo(() => geometries.cylinder(0.045, 0.045, 0.008, 10), [geometries]);

  const bodyMat = useMemo(
    () => materials.getStandard({ color: "#ffffff", roughness: 0.43 }),
    [materials],
  );
  const ventMat = useMemo(() => materials.getStandard({ color: "#231B18" }), [materials]);

  const bodyInstances = useMemo<InstancePlacement[]>(
    () => stools.map((s) => ({ position: s.position, color: s.color })),
    [stools],
  );
  const ventInstances = useMemo<InstancePlacement[]>(
    () =>
      stools.map((s) => ({
        position: [s.position[0], s.position[1] + 0.39, s.position[2]],
      })),
    [stools],
  );

  return (
    <group>
      <StaticInstanceLayer
        geometry={stoolBodyGeom}
        material={bodyMat}
        instances={bodyInstances}
        castShadow
        receiveShadow
      />
      <StaticInstanceLayer geometry={ventGeom} material={ventMat} instances={ventInstances} />
    </group>
  );
}

export interface ParkBenchPlacement {
  readonly position: readonly [number, number, number];
  readonly rotationY?: number;
}

export function ParkBenchBatch({
  benches,
}: {
  readonly benches: readonly ParkBenchPlacement[];
}) {
  const { geometries, materials } = useSceneAssets();

  const seatGeom = useMemo(() => geometries.box(1.76, 0.09, 0.58), [geometries]);
  const backGeom = useMemo(() => geometries.box(1.76, 0.36, 0.08), [geometries]);
  const legsGeom = useMemo(
    () =>
      geometries.getOrCreate("prop:parkBenchLegs", () => {
        const left = new THREE.BoxGeometry(0.16, 0.44, 0.48);
        left.translate(-0.64, 0.22, 0);
        const right = new THREE.BoxGeometry(0.16, 0.44, 0.48);
        right.translate(0.64, 0.22, 0);
        return mergeNormalizedParts([left, right]);
      }),
    [geometries],
  );

  const seatMat = useMemo(
    () => materials.getStandard({ color: "#D5C6B2", roughness: 0.84 }),
    [materials],
  );
  const backMat = useMemo(
    () => materials.getStandard({ color: "#C6B49D", roughness: 0.84 }),
    [materials],
  );
  const legsMat = useMemo(() => materials.getStandard({ color: "#87736A" }), [materials]);

  const batches = useMemo(() => {
    const seats: InstancePlacement[] = [];
    const backs: InstancePlacement[] = [];
    const legs: InstancePlacement[] = [];

    for (const bench of benches) {
      const rotY = bench.rotationY ?? 0;
      seats.push(composeWorldPlacement(bench.position, rotY, [0, 0.44, 0]));
      backs.push(composeWorldPlacement(bench.position, rotY, [0, 0.74, -0.22], [-0.14, 0, 0]));
      legs.push(composeWorldPlacement(bench.position, rotY, [0, 0, 0]));
    }

    return { seats, backs, legs };
  }, [benches]);

  return (
    <group>
      <StaticInstanceLayer
        geometry={seatGeom}
        material={seatMat}
        instances={batches.seats}
        castShadow
        receiveShadow
      />
      <StaticInstanceLayer
        geometry={backGeom}
        material={backMat}
        instances={batches.backs}
        castShadow
      />
      <StaticInstanceLayer
        geometry={legsGeom}
        material={legsMat}
        instances={batches.legs}
        castShadow
      />
    </group>
  );
}

export function ChessTableBaseBatch({
  tables,
  textures,
}: {
  readonly tables: readonly TableClusterSpec[];
  readonly textures: CafeTextureSet;
}) {
  const { geometries, materials } = useSceneAssets();

  const topGeom = useMemo(() => geometries.box(0.98, 0.08, 0.82), [geometries]);
  const apronGeom = useMemo(() => geometries.box(0.8, 0.08, 0.64), [geometries]);
  const legsGeom = useMemo(
    () =>
      geometries.getOrCreate("prop:chessTableLegs", () => {
        const parts: THREE.BufferGeometry[] = [];
        for (const lx of [-0.38, 0.38]) {
          for (const lz of [-0.3, 0.3]) {
            const leg = new THREE.BoxGeometry(0.07, 0.52, 0.07);
            leg.translate(lx, 0.26, lz);
            parts.push(leg);
          }
        }
        return mergeNormalizedParts(parts);
      }),
    [geometries],
  );

  const topMat = useMemo(
    () =>
      materials.getStandard({
        map: textures.woodPlank,
        bumpMap: textures.woodBump,
        bumpScale: 0.02,
        color: "#855333",
        roughness: 0.75,
      }),
    [materials, textures],
  );
  const apronMat = useMemo(() => materials.getStandard({ color: "#5B3725" }), [materials]);
  const legsMat = useMemo(() => materials.getStandard({ color: "#4E3524" }), [materials]);

  const batches = useMemo(() => {
    const tops: InstancePlacement[] = [];
    const aprons: InstancePlacement[] = [];
    const legs: InstancePlacement[] = [];

    for (const table of tables) {
      tops.push({ position: [table.x, 0.56, table.z] });
      aprons.push({ position: [table.x, 0.47, table.z] });
      legs.push({ position: [table.x, 0, table.z] });
    }

    return { tops, aprons, legs };
  }, [tables]);

  return (
    <group>
      <StaticInstanceLayer
        geometry={topGeom}
        material={topMat}
        instances={batches.tops}
        castShadow
        receiveShadow
      />
      <StaticInstanceLayer geometry={apronGeom} material={apronMat} instances={batches.aprons} />
      <StaticInstanceLayer
        geometry={legsGeom}
        material={legsMat}
        instances={batches.legs}
        castShadow
      />
    </group>
  );
}

export function ChessTableDetailBatch({
  tables,
  textures,
  miniPieceGeom,
}: {
  readonly tables: readonly TableClusterSpec[];
  readonly textures: CafeTextureSet;
  readonly miniPieceGeom: THREE.BufferGeometry;
}) {
  const { geometries, materials } = useSceneAssets();

  const boardGeom = useMemo(() => geometries.box(0.5, 0.032, 0.5), [geometries]);
  const clockBodyGeom = useMemo(() => geometries.box(0.07, 0.07, 0.16), [geometries]);
  const clockDialGeom = useMemo(() => geometries.cylinder(0.024, 0.024, 0.01, 10), [geometries]);
  const teapotGeom = useMemo(() => geometries.cylinder(0.058, 0.068, 0.11, 10), [geometries]);
  const milkGeom = useMemo(() => geometries.cylinder(0.036, 0.032, 0.045, 10), [geometries]);
  const coffeeGeom = useMemo(() => geometries.cylinder(0.046, 0.036, 0.12, 10), [geometries]);
  const iceGeom = useMemo(() => geometries.box(0.032, 0.026, 0.03), [geometries]);
  const strawGeom = useMemo(() => geometries.cylinder(0.0055, 0.0055, 0.13, 6), [geometries]);

  const boardMat = useMemo(
    () => materials.getStandard({ map: textures.chessboard, roughness: 0.42 }),
    [materials, textures],
  );
  const pieceMat = useMemo(
    () => materials.getStandard({ color: "#ffffff", roughness: 0.35 }),
    [materials],
  );
  const clockBodyMat = useMemo(() => materials.getStandard({ color: "#3E2618" }), [materials]);
  const clockDialMat = useMemo(() => materials.getStandard({ color: "#FFF6E5" }), [materials]);
  const teapotMat = useMemo(
    () => materials.getStandard({ color: "#A85C3A", roughness: 0.45 }),
    [materials],
  );
  const milkMat = useMemo(
    () => materials.getStandard({ color: "#FFF6E5", roughness: 0.3 }),
    [materials],
  );
  const coffeeMat = useMemo(
    () => materials.getStandard({ color: "#6F4321", roughness: 0.22 }),
    [materials],
  );
  const iceMat = useMemo(
    () =>
      materials.getStandard({
        color: "#EEF7FA",
        transparent: true,
        opacity: 0.78,
        roughness: 0.12,
      }),
    [materials],
  );
  const strawMat = useMemo(() => materials.getStandard({ color: "#E64A33" }), [materials]);

  const batches = useMemo(() => {
    const boards: InstancePlacement[] = [];
    const pieces: InstancePlacement[] = [];
    const clockBodies: InstancePlacement[] = [];
    const clockDials: InstancePlacement[] = [];
    const teapots: InstancePlacement[] = [];
    const milks: InstancePlacement[] = [];
    const coffees: InstancePlacement[] = [];
    const ices: InstancePlacement[] = [];
    const straws: InstancePlacement[] = [];

    const pieceLayout = [
      { x: -0.11, z: -0.09, white: true, scale: 1.0 },
      { x: 0.06, z: -0.03, white: true, scale: 1.2 },
      { x: -0.02, z: -0.14, white: true, scale: 0.85 },
      { x: 0.09, z: 0.1, white: false, scale: 1.2 },
      { x: -0.09, z: 0.12, white: false, scale: 1.0 },
      { x: 0.02, z: 0.16, white: false, scale: 0.85 },
    ] as const;

    for (const table of tables) {
      boards.push({ position: [table.x, 0.614, table.z] });
      for (const p of pieceLayout) {
        pieces.push({
          position: [table.x + p.x, 0.63, table.z + p.z],
          scale: [p.scale, p.scale, p.scale],
          color: p.white ? "#FFF6E5" : "#2E2019",
        });
      }

      const cx = table.x - 0.35;
      const cz = table.z + 0.18;
      clockBodies.push({ position: [cx, 0.635, cz] });
      clockDials.push(
        { position: [cx + 0.038, 0.635, cz - 0.038] },
        { position: [cx + 0.038, 0.635, cz + 0.038] },
      );

      teapots.push({ position: [table.x - 0.34, 0.65, table.z - 0.22] });

      const gx = table.x + 0.35;
      const gy = 0.6;
      const gz = table.z + 0.22;
      milks.push({ position: [gx, gy + 0.026, gz] });
      coffees.push({ position: [gx, gy + 0.088, gz] });
      ices.push({ position: [gx + 0.01, gy + 0.148, gz], rotation: [0.2, 0.4, 0.1] });
      straws.push({ position: [gx + 0.018, gy + 0.18, gz], rotation: [0, 0, -0.26] });
    }

    return {
      boards,
      pieces,
      clockBodies,
      clockDials,
      teapots,
      milks,
      coffees,
      ices,
      straws,
    };
  }, [tables]);

  return (
    <group>
      <StaticInstanceLayer
        geometry={boardGeom}
        material={boardMat}
        instances={batches.boards}
        castShadow
        receiveShadow
      />
      <StaticInstanceLayer
        geometry={miniPieceGeom}
        material={pieceMat}
        instances={batches.pieces}
        castShadow
      />
      <StaticInstanceLayer
        geometry={clockBodyGeom}
        material={clockBodyMat}
        instances={batches.clockBodies}
      />
      <StaticInstanceLayer
        geometry={clockDialGeom}
        material={clockDialMat}
        instances={batches.clockDials}
      />
      <StaticInstanceLayer
        geometry={teapotGeom}
        material={teapotMat}
        instances={batches.teapots}
      />
      <StaticInstanceLayer geometry={milkGeom} material={milkMat} instances={batches.milks} />
      <StaticInstanceLayer geometry={coffeeGeom} material={coffeeMat} instances={batches.coffees} />
      <StaticInstanceLayer geometry={iceGeom} material={iceMat} instances={batches.ices} />
      <StaticInstanceLayer geometry={strawGeom} material={strawMat} instances={batches.straws} />
    </group>
  );
}

const FRUIT_PALETTE = ["#F2B441", "#E87A24", "#3F7D5A", "#C4512D"] as const;

export function MarketStallBaseBatch({
  stalls,
  textures,
}: {
  readonly stalls: readonly MarketStallSpec[];
  readonly textures: CafeTextureSet;
}) {
  const { geometries, materials } = useSceneAssets();

  const counterGeom = useMemo(() => geometries.box(3.8, 0.96, 1.6), [geometries]);
  const polesGeom = useMemo(
    () =>
      geometries.getOrCreate("prop:marketStallPoles", () => {
        const parts: THREE.BufferGeometry[] = [];
        for (const px of [-1.78, 1.78]) {
          for (const pz of [-0.72, 0.72]) {
            const pole = new THREE.CylinderGeometry(0.045, 0.055, 1.95, 8);
            pole.translate(px, 1.45, pz);
            parts.push(pole);
          }
        }
        return mergeNormalizedParts(parts);
      }),
    [geometries],
  );
  const awningGeom = useMemo(() => geometries.box(4.25, 0.12, 2.45), [geometries]);
  const trayGeom = useMemo(() => geometries.cylinder(0.42, 0.34, 0.1, 12), [geometries]);
  const jarGeom = useMemo(() => geometries.cylinder(0.22, 0.16, 0.5, 10), [geometries]);
  const hatGeom = useMemo(() => geometries.cone(0.28, 0.16, 12), [geometries]);

  const counterMat = useMemo(
    () =>
      materials.getStandard({
        map: textures.woodPlank,
        bumpMap: textures.woodBump,
        bumpScale: 0.025,
        color: "#7C4D30",
        roughness: 0.82,
      }),
    [materials, textures],
  );
  const poleMat = useMemo(
    () => materials.getStandard({ color: "#8B633A", roughness: 0.85 }),
    [materials],
  );
  const awningMat = useMemo(
    () =>
      materials.getStandard({
        map: textures.stripedAwning,
        color: "#ffffff",
        roughness: 0.68,
      }),
    [materials, textures],
  );
  const trayMat = useMemo(
    () => materials.getStandard({ map: textures.bambooWeave, roughness: 0.86 }),
    [materials, textures],
  );
  const jarMat = useMemo(
    () => materials.getStandard({ color: "#6D3723", roughness: 0.28 }),
    [materials],
  );
  const hatMat = useMemo(
    () => materials.getStandard({ color: "#E7C88B", roughness: 0.78 }),
    [materials],
  );

  const batches = useMemo(() => {
    const counters: InstancePlacement[] = [];
    const poles: InstancePlacement[] = [];
    const awnings: InstancePlacement[] = [];
    const trays: InstancePlacement[] = [];
    const jars: InstancePlacement[] = [];
    const hats: InstancePlacement[] = [];

    stalls.forEach((stall, stallIdx) => {
      const origin: readonly [number, number, number] = [stall.x, 0, stall.z];
      counters.push(composeWorldPlacement(origin, stall.rotationY, [0, 0.48, 0]));
      poles.push(composeWorldPlacement(origin, stall.rotationY, [0, 0, 0]));
      awnings.push(
        composeWorldPlacement(
          origin,
          stall.rotationY,
          [0, 2.38, 0.16],
          [0.2, 0, 0],
          [1, 1, 1],
          stall.awningColor,
        ),
      );
      for (const tx of [-1.05, 0, 1.05]) {
        trays.push(composeWorldPlacement(origin, stall.rotationY, [tx, 0.99, 0.08]));
      }
      jars.push(composeWorldPlacement(origin, stall.rotationY, [-1.55, 0.25, 0.98]));

      if (stallIdx % 2 === 0) {
        hats.push(
          composeWorldPlacement(origin, stall.rotationY, [1.76, 1.85, 0.55], [0.35, 0, 0]),
          composeWorldPlacement(origin, stall.rotationY, [1.76, 1.63, 0.55], [0.35, 0, 0]),
        );
      }
    });

    return { counters, poles, awnings, trays, jars, hats };
  }, [stalls]);

  return (
    <group>
      <StaticInstanceLayer
        geometry={counterGeom}
        material={counterMat}
        instances={batches.counters}
        castShadow
        receiveShadow
      />
      <StaticInstanceLayer geometry={polesGeom} material={poleMat} instances={batches.poles} />
      <StaticInstanceLayer
        geometry={awningGeom}
        material={awningMat}
        instances={batches.awnings}
        castShadow
      />
      <StaticInstanceLayer geometry={trayGeom} material={trayMat} instances={batches.trays} castShadow />
      <StaticInstanceLayer geometry={jarGeom} material={jarMat} instances={batches.jars} castShadow />
      <StaticInstanceLayer geometry={hatGeom} material={hatMat} instances={batches.hats} castShadow />
    </group>
  );
}

export function MarketStallDetailBatch({
  stalls,
}: {
  readonly stalls: readonly MarketStallSpec[];
  readonly textures?: CafeTextureSet;
}) {
  const { geometries, materials } = useSceneAssets();
  const fruitGeom = useMemo(() => geometries.sphere(0.11, 8, 6), [geometries]);
  const fruitMat = useMemo(
    () => materials.getStandard({ color: "#ffffff", roughness: 0.55 }),
    [materials],
  );

  const fruits = useMemo(() => {
    const list: InstancePlacement[] = [];
    stalls.forEach((stall, stallIdx) => {
      const origin: readonly [number, number, number] = [stall.x, 0, stall.z];
      for (let f = 0; f < 12; f += 1) {
        const trayIdx = Math.floor(f / 4);
        const localTrayX = (trayIdx - 1) * 1.05;
        const localFruitX = localTrayX + ((f % 2) - 0.5) * 0.16;
        const localFruitZ = (Math.floor((f % 4) / 2) - 0.5) * 0.16 + 0.08;
        const localFruitY = 1.06 + (f % 3) * 0.05;
        const scale = 0.85 + ((stallIdx + f) % 3) * 0.14;
        const hex = FRUIT_PALETTE[(stallIdx + trayIdx) % FRUIT_PALETTE.length] ?? "#F2B441";

        list.push(
          composeWorldPlacement(
            origin,
            stall.rotationY,
            [localFruitX, localFruitY, localFruitZ],
            [0, 0, 0],
            [scale, scale * 0.9, scale],
            hex,
          ),
        );
      }
    });
    return list;
  }, [stalls]);

  return (
    <StaticInstanceLayer geometry={fruitGeom} material={fruitMat} instances={fruits} castShadow />
  );
}

export interface ShophousePlacement {
  readonly x: number;
  readonly z: number;
  readonly wallColor: string;
}

export function ShophouseRowBaseBatch({
  houses,
  textures,
}: {
  readonly houses: readonly ShophousePlacement[];
  readonly textures: CafeTextureSet;
}) {
  const { geometries, materials } = useSceneAssets();

  const curbGeom = useMemo(() => geometries.box(11.8, 0.16, 0.6), [geometries]);
  const bodyGeom = useMemo(() => geometries.box(11.75, 7.3, 4.2), [geometries]);
  const pilastersGeom = useMemo(
    () =>
      geometries.getOrCreate("prop:shophousePilasters", () => {
        const parts = [-5.65, -2.6, 2.6, 5.65].map((px) => {
          const g = new THREE.BoxGeometry(0.38, 7.2, 0.16);
          g.translate(px, 3.6, 2.14);
          return g;
        });
        return mergeNormalizedParts(parts);
      }),
    [geometries],
  );
  const corniceGeom = useMemo(() => geometries.box(12.0, 0.24, 0.24), [geometries]);
  const roofGeom = useMemo(() => geometries.box(12.2, 0.34, 5.2), [geometries]);
  const canopyGeom = useMemo(() => geometries.box(11.8, 0.12, 2.55), [geometries]);
  const bracesGeom = useMemo(
    () =>
      geometries.getOrCreate("prop:shophouseBraces", () => {
        const parts = [-4.8, -1.6, 1.6, 4.8].map((bx) => {
          const g = new THREE.BoxGeometry(0.1, 0.1, 1.25);
          g.rotateX(0.72);
          g.translate(bx, 2.8, 2.6);
          return g;
        });
        return mergeNormalizedParts(parts);
      }),
    [geometries],
  );
  const balconyGeom = useMemo(() => geometries.box(9.4, 0.16, 0.95), [geometries]);
  const handrailGeom = useMemo(() => geometries.box(9.4, 0.06, 0.06), [geometries]);
  const acGeom = useMemo(() => geometries.box(0.72, 0.52, 0.34), [geometries]);
  const winFrameGeom = useMemo(() => geometries.box(1.45, 1.85, 0.14), [geometries]);
  const winGlassGeom = useMemo(() => geometries.box(1.08, 1.48, 0.06), [geometries]);
  const shutterGeom = useMemo(() => geometries.box(0.42, 1.78, 0.06), [geometries]);
  const archFrameGeom = useMemo(() => geometries.box(3.4, 2.8, 0.14), [geometries]);
  const archGlassGeom = useMemo(() => geometries.box(2.7, 2.45, 0.06), [geometries]);

  const curbMat = useMemo(
    () => materials.getStandard({ color: "#9A8876", roughness: 0.88 }),
    [materials],
  );
  const bodyMat = useMemo(
    () =>
      materials.getStandard({
        map: textures.ochreWall,
        bumpMap: textures.wallBump,
        bumpScale: 0.045,
        color: "#ffffff",
        roughness: 0.88,
      }),
    [materials, textures],
  );
  const pilasterMat = useMemo(
    () => materials.getStandard({ color: "#C89248", roughness: 0.85 }),
    [materials],
  );
  const corniceMat = useMemo(() => materials.getStandard({ color: "#B57E38" }), [materials]);
  const roofMat = useMemo(
    () =>
      materials.getStandard({
        map: textures.terracottaRoof,
        bumpMap: textures.roofBump,
        bumpScale: 0.06,
        roughness: 0.78,
      }),
    [materials, textures],
  );
  const canopyMat = useMemo(
    () =>
      materials.getStandard({
        map: textures.corrugatedTin,
        bumpMap: textures.tinBump,
        bumpScale: 0.04,
        roughness: 0.72,
      }),
    [materials, textures],
  );
  const braceMat = useMemo(() => materials.getStandard({ color: "#4E3524" }), [materials]);
  const balconyMat = useMemo(() => materials.getStandard({ color: "#5B3725" }), [materials]);
  const handrailMat = useMemo(() => materials.getStandard({ color: "#231B18" }), [materials]);
  const acMat = useMemo(
    () => materials.getStandard({ color: "#D8D4CC", roughness: 0.65 }),
    [materials],
  );
  const winFrameMat = useMemo(
    () => materials.getStandard({ color: "#3F7D5A", roughness: 0.8 }),
    [materials],
  );
  const shutterMat = useMemo(() => materials.getStandard({ color: "#2E5E42" }), [materials]);
  const winGlowMat = useMemo(
    () =>
      materials.getStandard({
        map: textures.windowGlow,
        emissiveMap: textures.windowGlow,
        emissive: "#F2B441",
        emissiveIntensity: 0.65,
      }),
    [materials, textures],
  );
  const archFrameMat = useMemo(() => materials.getStandard({ color: "#3D2418" }), [materials]);
  const archGlowMat = useMemo(
    () =>
      materials.getStandard({
        map: textures.windowGlow,
        emissiveMap: textures.windowGlow,
        emissive: "#F2B441",
        emissiveIntensity: 0.78,
      }),
    [materials, textures],
  );

  const batches = useMemo(() => {
    const curbs: InstancePlacement[] = [];
    const bodies: InstancePlacement[] = [];
    const origins: InstancePlacement[] = [];
    const cornices: InstancePlacement[] = [];
    const roofs: InstancePlacement[] = [];
    const canopies: InstancePlacement[] = [];
    const balconies: InstancePlacement[] = [];
    const handrails: InstancePlacement[] = [];
    const acs: InstancePlacement[] = [];
    const winFrames: InstancePlacement[] = [];
    const winGlasses: InstancePlacement[] = [];
    const shutters: InstancePlacement[] = [];
    const archFrames: InstancePlacement[] = [];
    const archGlasses: InstancePlacement[] = [];

    for (const h of houses) {
      curbs.push({ position: [h.x, 0.08, h.z + 2.35] });
      bodies.push({ position: [h.x, 3.65, h.z], color: h.wallColor });
      origins.push({ position: [h.x, 0, h.z] });
      cornices.push({ position: [h.x, 7.12, h.z + 2.18] });
      roofs.push({ position: [h.x, 7.65, h.z + 0.35], rotation: [0.32, 0, 0] });
      canopies.push({ position: [h.x, 3.22, h.z + 2.95], rotation: [0.2, 0, 0] });
      balconies.push({ position: [h.x, 3.78, h.z + 2.58] });
      handrails.push({ position: [h.x, 4.55, h.z + 3.02] });
      acs.push({ position: [h.x + 4.8, 4.85, h.z + 2.28] });
      archFrames.push({ position: [h.x, 1.45, h.z + 2.12] });
      archGlasses.push({ position: [h.x, 1.42, h.z + 2.18] });

      for (const wx of [-3.2, 0, 3.2]) {
        winFrames.push({ position: [h.x + wx, 5.45, h.z + 2.13] });
        winGlasses.push({ position: [h.x + wx, 5.45, h.z + 2.19] });
        shutters.push(
          { position: [h.x + wx - 0.9, 5.45, h.z + 2.25], rotation: [0, 0.25, 0] },
          { position: [h.x + wx + 0.9, 5.45, h.z + 2.25], rotation: [0, -0.25, 0] },
        );
      }
    }

    return {
      curbs,
      bodies,
      origins,
      cornices,
      roofs,
      canopies,
      balconies,
      handrails,
      acs,
      winFrames,
      winGlasses,
      shutters,
      archFrames,
      archGlasses,
    };
  }, [houses]);

  return (
    <group>
      <StaticInstanceLayer geometry={curbGeom} material={curbMat} instances={batches.curbs} receiveShadow />
      <StaticInstanceLayer
        geometry={bodyGeom}
        material={bodyMat}
        instances={batches.bodies}
        castShadow
        receiveShadow
      />
      <StaticInstanceLayer
        geometry={pilastersGeom}
        material={pilasterMat}
        instances={batches.origins}
        castShadow
      />
      <StaticInstanceLayer geometry={corniceGeom} material={corniceMat} instances={batches.cornices} />
      <StaticInstanceLayer geometry={roofGeom} material={roofMat} instances={batches.roofs} castShadow />
      <StaticInstanceLayer geometry={canopyGeom} material={canopyMat} instances={batches.canopies} castShadow />
      <StaticInstanceLayer geometry={bracesGeom} material={braceMat} instances={batches.origins} />
      <StaticInstanceLayer geometry={balconyGeom} material={balconyMat} instances={batches.balconies} castShadow />
      <StaticInstanceLayer geometry={handrailGeom} material={handrailMat} instances={batches.handrails} />
      <StaticInstanceLayer geometry={acGeom} material={acMat} instances={batches.acs} castShadow />
      <StaticInstanceLayer geometry={winFrameGeom} material={winFrameMat} instances={batches.winFrames} />
      <StaticInstanceLayer geometry={winGlassGeom} material={winGlowMat} instances={batches.winGlasses} />
      <StaticInstanceLayer geometry={shutterGeom} material={shutterMat} instances={batches.shutters} />
      <StaticInstanceLayer geometry={archFrameGeom} material={archFrameMat} instances={batches.archFrames} />
      <StaticInstanceLayer geometry={archGlassGeom} material={archGlowMat} instances={batches.archGlasses} />
    </group>
  );
}

export function ShophouseRowDetailBatch({
  houses,
}: {
  readonly houses: readonly ShophousePlacement[];
  readonly textures?: CafeTextureSet;
}) {
  const { geometries, materials } = useSceneAssets();

  const railingsGeom = useMemo(
    () =>
      geometries.getOrCreate("prop:shophouseRailings", () => {
        const bars = [-4.2, -3.5, -2.8, -2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1, 2.8, 3.5, 4.2].map(
          (rx) => {
            const g = new THREE.BoxGeometry(0.04, 0.72, 0.04);
            g.translate(rx, 4.2, 3.02);
            return g;
          },
        );
        return mergeNormalizedParts(bars);
      }),
    [geometries],
  );
  const pipeGeom = useMemo(() => geometries.cylinder(0.06, 0.06, 7.1, 8), [geometries]);

  const ironMat = useMemo(() => materials.getStandard({ color: "#231B18" }), [materials]);
  const pipeMat = useMemo(
    () => materials.getStandard({ color: "#87949E", roughness: 0.5 }),
    [materials],
  );

  const batches = useMemo(() => {
    const origins: InstancePlacement[] = [];
    const pipes: InstancePlacement[] = [];

    for (const h of houses) {
      origins.push({ position: [h.x, 0, h.z] });
      pipes.push({ position: [h.x - 5.75, 3.6, h.z + 2.22] });
    }

    return { origins, pipes };
  }, [houses]);

  return (
    <group>
      <StaticInstanceLayer geometry={railingsGeom} material={ironMat} instances={batches.origins} />
      <StaticInstanceLayer geometry={pipeGeom} material={pipeMat} instances={batches.pipes} />
    </group>
  );
}
