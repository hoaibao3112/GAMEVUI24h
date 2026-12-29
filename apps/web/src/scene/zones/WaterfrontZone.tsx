"use client";

import { getZoneById } from "@quan-co/shared";
import { RigidBody } from "@react-three/rapier";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useSceneAssets } from "@/scene/SceneAssetsContext";
import {
  LanternBatch,
  ParkBenchBatch,
  StaticInstanceLayer,
  StreetLampBatch,
  TreeBatch,
  TreePodsBatch,
  type InstancePlacement,
  type LanternPlacement,
  type ParkBenchPlacement,
  type TreePlacement,
} from "@/scene/instancing/InstancedPropBatches";
import type { SceneTexProps } from "@/scene/zones/OldTownSharedProps";
import { ZoneHighDetail, ZoneLodGroup } from "@/scene/zones/ZoneLodGroup";

function buildLotusLeafGeometry(): THREE.BufferGeometry {
  const geom = new THREE.CylinderGeometry(0.56, 0.56, 0.02, 14, 1, false, 0.25, Math.PI * 1.84);
  geom.computeVertexNormals();
  return geom;
}

const PIER_LANTERNS: readonly LanternPlacement[] = [14.3, 31.7].flatMap((px) =>
  [35.5, 41.5].map((pz) => ({
    position: [px, 1.4, pz] as const,
    color: "#F2B441",
  })),
);

const STREET_LAMP_POSITIONS: readonly (readonly [number, number, number])[] = [
  -44, -26, -12, 12, 28, 44,
].flatMap((lx) => [
  [lx, 0, 7.7] as const,
  [lx, 0, 16.3] as const,
]);

const PARK_TREES: readonly TreePlacement[] = [
  { position: [-46.5, 0, 21.0], scale: 1.12 },
  { position: [-7.5, 0, 21.5], scale: 1.06 },
];

const PARK_AND_PIER_BENCHES: readonly ParkBenchPlacement[] = [
  { position: [-38, 0, 18.0], rotationY: 0 },
  { position: [-17, 0, 18.0], rotationY: 0 },
  { position: [-39, 0, 30.8], rotationY: Math.PI },
  { position: [-16, 0, 30.8], rotationY: Math.PI },
  { position: [39, 0, 29.8], rotationY: Math.PI },
  { position: [10.5, 0, 29.8], rotationY: Math.PI },
];

const LOTUS_COORDS: ReadonlyArray<readonly [number, number]> = [
  [-38, 22.8],
  [-35, 26.2],
  [-32.5, 23.4],
  [-22, 22.6],
  [-19, 26.5],
  [-16.5, 23.8],
  [-37.5, 27.0],
  [-21.2, 26.8],
];

export function OldTownGroundAndRoad({ textures }: SceneTexProps) {
  const { geometries, materials } = useSceneAssets();
  const lakeZone = useMemo(() => getZoneById("lake"), []);
  const lotusLeafGeom = useMemo(() => buildLotusLeafGeometry(), []);

  useEffect(() => {
    return () => {
      lotusLeafGeom.dispose();
    };
  }, [lotusLeafGeom]);

  const g = useMemo(
    () => ({
      ground: geometries.box(108, 0.2, 78),
      grass: geometries.box(59, 0.01, 15.6),
      pathN: geometries.box(52, 0.012, 2.6),
      pathS: geometries.box(52, 0.012, 2.4),
      pondRim: geometries.box(27.2, 0.08, 9.6),
      pondWater: geometries.box(25.8, 0.08, 8.2),
      lotusConeOuter: geometries.cone(0.18, 0.22, 7),
      lotusConeInner: geometries.cone(0.11, 0.18, 6),
      bridgeDeck: geometries.box(4.2, 0.1, 10.6),
      bridgeHandrail: geometries.box(0.14, 0.08, 10.5),
      bridgePost: geometries.box(0.15, 0.65, 0.15),
      bridgeBall: geometries.sphere(0.09, 8, 8),
      road: geometries.box(108, 0.012, 7.6),
      crosswalkStripe: geometries.box(0.55, 0.006, 6.4),
      quayWall: geometries.box(108, 0.7, 0.5),
      pierDeck: geometries.box(18, 0.2, 13),
      pierPiling: geometries.cylinder(0.22, 0.24, 1.6, 10),
      moorPost: geometries.cylinder(0.16, 0.18, 1.1, 8),
      riverWater: geometries.box(180, 0.2, 64),
      farHouse: geometries.box(14, 1, 6),
      farRoof: geometries.cone(6.2, 2.2, 4),
      sun: geometries.sphere(8.5, 20, 20),
    }),
    [geometries],
  );

  const m = useMemo(
    () => ({
      sidewalk: materials.getStandard({
        map: textures.sidewalkTile,
        bumpMap: textures.tileBump,
        bumpScale: 0.035,
        roughnessMap: textures.tileRoughness,
        roughness: 0.88,
      }),
      sidewalkPath: materials.getStandard({
        map: textures.sidewalkTile,
        bumpMap: textures.tileBump,
        bumpScale: 0.025,
        roughness: 0.88,
      }),
      grass: materials.getStandard({ map: textures.parkGrass, roughness: 0.94 }),
      stone: materials.getStandard({ color: "#8A7664", roughness: 0.88 }),
      pondWater: materials.getStandard({ color: "#275E63", roughness: 0.1, metalness: 0.35 }),
      lotusLeaf: materials.getStandard({ color: "#3F7D5A", roughness: 0.72 }),
      lotusBlossom: materials.getStandard({ color: "#ffffff" }),
      lotusInner: materials.getStandard({ color: "#F8BBD0" }),
      woodPlank: materials.getStandard({
        map: textures.woodPlank,
        bumpMap: textures.woodBump,
        bumpScale: 0.03,
        roughness: 0.75,
      }),
      pierWood: materials.getStandard({
        map: textures.woodPlank,
        bumpMap: textures.woodBump,
        bumpScale: 0.035,
        roughness: 0.78,
      }),
      redRail: materials.getStandard({ color: "#C4512D", roughness: 0.72 }),
      darkWood: materials.getStandard({ color: "#2E2019" }),
      yellowGold: materials.getStandard({ color: "#F2B441" }),
      road: materials.getStandard({
        map: textures.roadAsphalt,
        bumpMap: textures.roadBump,
        bumpScale: 0.03,
        roughness: 0.9,
      }),
      cream: materials.getStandard({ color: "#FFF6E5", roughness: 0.82 }),
      quayStone: materials.getStandard({ color: "#87736A", roughness: 0.88 }),
      pilingWood: materials.getStandard({ color: "#3E2618" }),
      riverWater: materials.getStandard({ color: "#2A5E6C", roughness: 0.09, metalness: 0.44 }),
      farHouse: materials.getStandard({ color: "#ffffff", roughness: 0.95 }),
      farRoof: materials.getStandard({ color: "#582F23" }),
      sun: materials.getBasic({ color: "#FFE099", fog: false }),
    }),
    [materials, textures],
  );

  const batches = useMemo(() => {
    const crosswalks: InstancePlacement[] = [];
    for (const cx of [-28, 0, 24]) {
      for (const sx of [-2.2, -1.1, 0, 1.1, 2.2]) {
        crosswalks.push({ position: [cx + sx, 0.014, 12] });
      }
    }

    const pilings: InstancePlacement[] = [];
    for (const px of [14.5, 20, 26, 31.5]) {
      for (const pz of [33.5, 39, 44]) {
        pilings.push({ position: [px, -0.35, pz] });
      }
    }

    const moorPosts: InstancePlacement[] = [];
    for (const px of [14.3, 31.7]) {
      for (const pz of [35.5, 41.5]) {
        moorPosts.push({ position: [px, 0.55, pz] });
      }
    }

    const farHouses: InstancePlacement[] = [];
    const farRoofs: InstancePlacement[] = [];
    [-44, -24, -4, 16, 36, 54].forEach((hx, idx) => {
      const h = 6.4 + (idx % 3) * 2;
      farHouses.push({
        position: [hx, 3.2 + (idx % 3), 82],
        scale: [1, h, 1],
        color: idx % 2 === 0 ? "#8A5638" : "#6F4838",
      });
      farRoofs.push({ position: [hx, 7.1 + (idx % 3) * 1.1, 82] });
    });

    const lotusLeaves: InstancePlacement[] = [];
    const lotusOuter: InstancePlacement[] = [];
    const lotusInner: InstancePlacement[] = [];
    LOTUS_COORDS.forEach(([lx, lz], idx) => {
      lotusLeaves.push({ position: [lx, 0.11, lz], rotation: [0, idx * 0.9, 0] });
      lotusOuter.push({
        position: [lx, 0.19, lz],
        rotation: [0, idx * 0.9, 0],
        color: idx % 2 === 0 ? "#F48FB1" : "#FFCDD2",
      });
      lotusInner.push({ position: [lx, 0.24, lz], rotation: [0, idx * 0.9, 0] });
    });

    const bridgePosts: InstancePlacement[] = [];
    const bridgeBalls: InstancePlacement[] = [];
    for (const rx of [-2.0, 2.0]) {
      for (const rz of [-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8]) {
        bridgePosts.push({ position: [-27.5 + rx, 0.33, 24.5 + rz] });
        bridgeBalls.push({ position: [-27.5 + rx, 0.69, 24.5 + rz] });
      }
    }

    return {
      crosswalks,
      pilings,
      moorPosts,
      farHouses,
      farRoofs,
      lotusLeaves,
      lotusOuter,
      lotusInner,
      bridgePosts,
      bridgeBalls,
    };
  }, []);

  return (
    <group>
      {/* Solid Walkable Land Mass with PBR Bumped Cobblestone/Flagstone */}
      <RigidBody type="fixed" colliders="cuboid" position={[0, -0.1, -7]}>
        <mesh geometry={g.ground} material={m.sidewalk} receiveShadow />
      </RigidBody>

      {/* Lush Grass Patch covering South-West Lotus Lake Park */}
      <mesh position={[-24, 0.004, 24]} geometry={g.grass} material={m.grass} receiveShadow />

      {/* Flagstone Walking Paths bordering the Lotus Pond */}
      <mesh position={[-27.5, 0.01, 17.8]} geometry={g.pathN} material={m.sidewalkPath} receiveShadow />
      <mesh position={[-27.5, 0.01, 30.8]} geometry={g.pathS} material={m.sidewalkPath} receiveShadow />

      {/* Lotus Pond Stone Rim & Shimmering Reflective Water */}
      <mesh position={[-27.5, 0.04, 24.5]} geometry={g.pondRim} material={m.stone} receiveShadow />
      <mesh position={[-27.5, 0.06, 24.5]} geometry={g.pondWater} material={m.pondWater} />

      {/* Walkable Curved-Rail Timber Bridge across Lotus Pond */}
      <group position={[-27.5, 0.02, 24.5]}>
        <RigidBody type="fixed" colliders="cuboid" position={[0, 0.05, 0]}>
          <mesh geometry={g.bridgeDeck} material={m.woodPlank} receiveShadow />
        </RigidBody>
        {[-2.0, 2.0].map((rx) => (
          <mesh
            key={`bridge-rail-${rx}`}
            position={[rx, 0.56, 0]}
            geometry={g.bridgeHandrail}
            material={m.redRail}
            castShadow
          />
        ))}
      </group>

      {/* East-West Old Quarter Asphalt Boulevard */}
      <mesh position={[0, 0.004, 12]} geometry={g.road} material={m.road} receiveShadow />
      <StaticInstanceLayer
        geometry={g.crosswalkStripe}
        material={m.cream}
        instances={batches.crosswalks}
      />

      {/* River Stone Quay Wall along z = 32 */}
      <mesh position={[0, -0.25, 32.15]} geometry={g.quayWall} material={m.quayStone} receiveShadow />

      {/* Wooden Pier (Bến tàu gỗ) extending over river */}
      <RigidBody type="fixed" colliders="cuboid" position={[23, -0.1, 38]}>
        <mesh geometry={g.pierDeck} material={m.pierWood} receiveShadow />
      </RigidBody>
      <StaticInstanceLayer
        geometry={g.pierPiling}
        material={m.pilingWood}
        instances={batches.pilings}
        castShadow
      />
      <StaticInstanceLayer
        geometry={g.moorPost}
        material={m.darkWood}
        instances={batches.moorPosts}
        castShadow
      />
      <LanternBatch lanterns={PIER_LANTERNS} />

      {/* Reflective Sunset River Water & Distant Silhouettes */}
      <mesh position={[0, -0.65, 64]} geometry={g.riverWater} material={m.riverWater} />
      <StaticInstanceLayer geometry={g.farHouse} material={m.farHouse} instances={batches.farHouses} />
      <StaticInstanceLayer geometry={g.farRoof} material={m.farRoof} instances={batches.farRoofs} />
      <mesh position={[-32, 18, 118]} geometry={g.sun} material={m.sun} />

      {/* Hanoi Goose-Neck Boulevard Street Lamps */}
      <StreetLampBatch positions={STREET_LAMP_POSITIONS} />

      {/* Bridge structural posts kept permanent so handrail never floats */}
      <StaticInstanceLayer
        geometry={g.bridgePost}
        material={m.darkWood}
        instances={batches.bridgePosts}
        castShadow
      />

      {/* Pond & Bridge Fine Details inside Lake Zone LOD */}
      <ZoneLodGroup bounds={lakeZone.bounds}>
        <ZoneHighDetail>
          <StaticInstanceLayer
            geometry={lotusLeafGeom}
            material={m.lotusLeaf}
            instances={batches.lotusLeaves}
          />
          <StaticInstanceLayer
            geometry={g.lotusConeOuter}
            material={m.lotusBlossom}
            instances={batches.lotusOuter}
          />
          <StaticInstanceLayer
            geometry={g.lotusConeInner}
            material={m.lotusInner}
            instances={batches.lotusInner}
          />
          <StaticInstanceLayer
            geometry={g.bridgeBall}
            material={m.yellowGold}
            instances={batches.bridgeBalls}
          />
        </ZoneHighDetail>
      </ZoneLodGroup>
    </group>
  );
}

export function LakeParkAndPierProps({ textures }: SceneTexProps) {
  const { geometries, materials } = useSceneAssets();
  const waterfrontBounds = useMemo(() => {
    const lake = getZoneById("lake").bounds;
    const pier = getZoneById("pier").bounds;
    return {
      minX: Math.min(lake.minX, pier.minX),
      maxX: Math.max(lake.maxX, pier.maxX),
      minZ: Math.min(lake.minZ, pier.minZ),
      maxZ: Math.max(lake.maxZ, pier.maxZ),
    };
  }, []);

  const g = useMemo(
    () => ({
      kioskBase: geometries.box(3.4, 1.12, 1.8),
      kioskPost: geometries.cylinder(0.06, 0.075, 2.2, 8),
      kioskRoof: geometries.cone(2.8, 1.15, 4),
      kioskBulb: geometries.sphere(0.12, 8, 8),
    }),
    [geometries],
  );

  const m = useMemo(
    () => ({
      kioskBase: materials.getStandard({
        map: textures.woodPlank,
        bumpMap: textures.woodBump,
        bumpScale: 0.025,
        color: "#6D4127",
      }),
      kioskPost: materials.getStandard({ color: "#6D4B2B" }),
      kioskRoof: materials.getStandard({
        map: textures.bambooWeave,
        color: "#C9A263",
        roughness: 0.95,
      }),
      kioskBulb: materials.getStandard({
        color: "#FFF6E5",
        emissive: "#F2B441",
        emissiveIntensity: 1.4,
      }),
    }),
    [materials, textures],
  );

  return (
    <ZoneLodGroup bounds={waterfrontBounds}>
      <group>
        <TreeBatch trees={PARK_TREES} />
        <ParkBenchBatch benches={PARK_AND_PIER_BENCHES} />

        {/* Thatched Roof Gazebo & Riverside Tea Kiosk */}
        <group position={[39, 0, 21.5]}>
          <mesh position={[0, 0.56, 0]} geometry={g.kioskBase} material={m.kioskBase} castShadow receiveShadow />
          {[-1.6, 1.6].map((px) =>
            [-0.85, 0.85].map((pz) => (
              <mesh
                key={`pk-${px}-${pz}`}
                position={[px, 1.5, pz]}
                geometry={g.kioskPost}
                material={m.kioskPost}
                castShadow
              />
            )),
          )}
          <mesh
            position={[0, 2.65, 0]}
            rotation={[0, Math.PI / 4, 0]}
            geometry={g.kioskRoof}
            material={m.kioskRoof}
            castShadow
          />
          <mesh position={[0, 2.02, 0]} geometry={g.kioskBulb} material={m.kioskBulb} />
        </group>

        <ZoneHighDetail>
          <TreePodsBatch trees={PARK_TREES} />
        </ZoneHighDetail>
      </group>
    </ZoneLodGroup>
  );
}
