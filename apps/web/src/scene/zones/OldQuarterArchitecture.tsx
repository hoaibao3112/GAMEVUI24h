"use client";

import { getZoneById } from "@quan-co/shared";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useSceneAssets } from "@/scene/SceneAssetsContext";
import { TABLE_CLUSTERS } from "@/scene/cafeLayout";
import {
  ChessTableBaseBatch,
  ChessTableDetailBatch,
  LanternBatch,
  PlasticStoolBatch,
  ShophouseRowBaseBatch,
  ShophouseRowDetailBatch,
  TreeBatch,
  TreePodsBatch,
  type LanternPlacement,
  type PlasticStoolPlacement,
  type ShophousePlacement,
  type TreePlacement,
} from "@/scene/instancing/InstancedPropBatches";
import {
  DetailedMotorbike,
  IcedCoffeeGlass,
  type SceneTexProps,
} from "@/scene/zones/OldTownSharedProps";
import { ZoneHighDetail, ZoneLodGroup } from "@/scene/zones/ZoneLodGroup";

function buildMiniChessPieceGeometry(): THREE.BufferGeometry {
  const profile = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.028, 0),
    new THREE.Vector2(0.022, 0.02),
    new THREE.Vector2(0.012, 0.065),
    new THREE.Vector2(0.02, 0.085),
    new THREE.Vector2(0.018, 0.105),
    new THREE.Vector2(0.001, 0.112),
  ];
  const geom = new THREE.LatheGeometry(profile, 10);
  geom.computeVertexNormals();
  return geom;
}

const CAFE_SHOPHOUSES: readonly ShophousePlacement[] = [
  { x: -46, z: -42.5, wallColor: "#E2AE58" },
  { x: -34, z: -42.5, wallColor: "#D9984A" },
  { x: -22, z: -42.5, wallColor: "#E8BE68" },
];

const CAFE_LANTERNS: readonly LanternPlacement[] = [
  { position: [-42, 2.95, -33.2], color: "#F2B441" },
  { position: [-36, 2.95, -33.2], color: "#E05A34" },
  { position: [-30, 2.95, -33.2], color: "#F2B441" },
  { position: [-24, 2.95, -33.2], color: "#E05A34" },
  { position: [-18, 2.95, -33.2], color: "#F2B441" },
  { position: [-17.28, 1.86, -34.1], color: "#F2B441" },
];

const CAFE_TREES: readonly TreePlacement[] = [
  { position: [-45.5, 0, -23.5], scale: 1.18 },
  { position: [-45.5, 0, -8.0], scale: 1.08 },
];

const CAFE_STOOLS: readonly PlasticStoolPlacement[] = TABLE_CLUSTERS.flatMap((table, idx) => [
  {
    position: [table.x - 0.72, 0, table.z] as const,
    color: idx % 2 === 0 ? "#3F7D5A" : "#C4512D",
  },
  {
    position: [table.x + 0.72, 0, table.z] as const,
    color: idx % 2 === 0 ? "#C4512D" : "#3F7D5A",
  },
]);

export function SidewalkChessCafeZone({ textures }: SceneTexProps) {
  const { geometries, materials } = useSceneAssets();
  const cafeZone = useMemo(() => getZoneById("cafe"), []);
  const miniPieceGeom = useMemo(() => buildMiniChessPieceGeometry(), []);

  useEffect(() => {
    return () => {
      miniPieceGeom.dispose();
    };
  }, [miniPieceGeom]);

  const g = useMemo(
    () => ({
      cafeSign: geometries.box(5.5, 1.55, 0.16),
      banhMiSign: geometries.box(4.2, 1.25, 0.14),
      barBase: geometries.box(6.4, 1.12, 1.4),
      barTop: geometries.box(6.6, 0.09, 1.55),
      boiler: geometries.cylinder(0.24, 0.26, 0.52, 12),
      phin: geometries.cylinder(0.044, 0.048, 0.06, 10),
      tin: geometries.cylinder(0.06, 0.06, 0.15, 10),
      thermos: geometries.cylinder(0.1, 0.11, 0.36, 12),
      coolerBody: geometries.box(0.72, 0.56, 0.52),
      coolerLid: geometries.box(0.76, 0.07, 0.56),
      menuFront: geometries.box(0.72, 1.05, 0.05),
      menuBack: geometries.box(0.7, 1.02, 0.04),
      cartBody: geometries.box(1.64, 0.88, 2.05),
      cartWheel: geometries.cylinder(0.09, 0.09, 0.06, 10),
      cartSign: geometries.box(1.5, 0.52, 0.04),
      cartGlass: geometries.box(1.56, 0.9, 1.96),
      cartPost: geometries.box(0.06, 0.96, 0.06),
      cartPot: geometries.cylinder(0.3, 0.28, 0.42, 12),
      cartBowls: geometries.cylinder(0.16, 0.12, 0.26, 12),
      cartBulb: geometries.sphere(0.11, 8, 8),
      cartCanopy: geometries.box(1.92, 0.14, 2.32),
    }),
    [geometries],
  );

  const m = useMemo(
    () => ({
      cafeSign: materials.getStandard({
        map: textures.cafeSign,
        emissiveMap: textures.cafeSign,
        emissive: "#FFE4A6",
        emissiveIntensity: 0.28,
      }),
      banhMiSign: materials.getStandard({ map: textures.banhMiSign }),
      barBase: materials.getStandard({
        map: textures.woodPlank,
        bumpMap: textures.woodBump,
        bumpScale: 0.03,
        color: "#6E442A",
        roughness: 0.82,
      }),
      cream: materials.getStandard({ color: "#FFF6E5", roughness: 0.35 }),
      steel: materials.getStandard({ color: "#C8CFD4", metalness: 0.8, roughness: 0.25 }),
      redTin: materials.getStandard({ color: "#C4512D", roughness: 0.4 }),
      yellowTin: materials.getStandard({ color: "#F2B441", roughness: 0.4 }),
      thermos: materials.getStandard({ color: "#C4512D", roughness: 0.38 }),
      coolerBody: materials.getStandard({ color: "#C4512D", roughness: 0.48 }),
      coolerLid: materials.getStandard({ color: "#FFF6E5", roughness: 0.45 }),
      menuBoard: materials.getStandard({ map: textures.menuBoard, roughness: 0.75 }),
      darkWood: materials.getStandard({ color: "#4E3524" }),
      cartBody: materials.getStandard({ color: "#3F7D5A", roughness: 0.6 }),
      cartWheel: materials.getStandard({ color: "#231A16" }),
      phoSign: materials.getStandard({
        map: textures.phoSign,
        emissiveMap: textures.phoSign,
        emissive: "#FFF0CE",
        emissiveIntensity: 0.35,
      }),
      cartGlass: materials.getStandard({
        color: "#E6F5FA",
        transparent: true,
        opacity: 0.26,
        roughness: 0.08,
      }),
      cartPost: materials.getStandard({ color: "#B8C2C8", metalness: 0.7, roughness: 0.3 }),
      cartPot: materials.getStandard({ color: "#CFD6DB", metalness: 0.85, roughness: 0.22 }),
      cartBowls: materials.getStandard({ color: "#FFF6E5", roughness: 0.28 }),
      cartBulb: materials.getStandard({
        color: "#FFF6E5",
        emissive: "#F2B441",
        emissiveIntensity: 1.6,
      }),
      cartCanopy: materials.getStandard({ map: textures.stripedAwning, color: "#F2B441" }),
    }),
    [materials, textures],
  );

  return (
    <group>
      {/* Keep physics colliders permanent outside visual LOD */}
      {TABLE_CLUSTERS.map((table) => (
        <RigidBody key={table.id} type="fixed" colliders={false} position={[table.x, 0, table.z]}>
          <CuboidCollider args={[0.92, 0.45, 0.74]} position={[0, 0.45, 0]} />
        </RigidBody>
      ))}

      <ZoneLodGroup bounds={cafeZone.bounds}>
        <ShophouseRowBaseBatch houses={CAFE_SHOPHOUSES} textures={textures} />

        {/* Main Illuminated Cafe Signboard */}
        <mesh position={[-34, 4.18, -39.55]} geometry={g.cafeSign} material={m.cafeSign} castShadow />

        {/* Secondary Neighbor Signboards */}
        <mesh position={[-46, 3.85, -39.6]} geometry={g.banhMiSign} material={m.banhMiSign} castShadow />

        {/* Detailed Sidewalk Coffee Bar Counter */}
        <group position={[-28, 0, -35.8]}>
          <mesh position={[0, 0.56, 0]} geometry={g.barBase} material={m.barBase} castShadow receiveShadow />
          <mesh position={[0, 1.16, 0]} geometry={g.barTop} material={m.cream} castShadow receiveShadow />
          <mesh position={[1.8, 1.45, -0.1]} geometry={g.boiler} material={m.steel} castShadow />
          <mesh position={[-3.7, 0.28, 0.1]} geometry={g.coolerBody} material={m.coolerBody} castShadow receiveShadow />
          <mesh position={[-3.7, 0.58, 0.1]} geometry={g.coolerLid} material={m.coolerLid} />
        </group>

        {/* Wooden Chalk Menu A-Frame Board */}
        <group position={[-23.5, 0, -34.2]} rotation={[0, -0.35, 0]}>
          <mesh position={[0, 0.58, 0.08]} rotation={[-0.18, 0, 0]} geometry={g.menuFront} material={m.menuBoard} castShadow />
          <mesh position={[0, 0.56, -0.12]} rotation={[0.2, 0, 0]} geometry={g.menuBack} material={m.darkWood} castShadow />
        </group>

        {/* Pho Pushcart Main Shell & Structural Frame/Wheels */}
        <group position={[-18.2, 0, -35.2]}>
          <mesh position={[0, 0.54, 0]} geometry={g.cartBody} material={m.cartBody} castShadow receiveShadow />
          {[-0.68, 0.68].map((wx) =>
            [-0.85, 0.85].map((wz) => (
              <mesh
                key={`cwh-${wx}-${wz}`}
                position={[wx, 0.09, wz]}
                rotation={[0, 0, Math.PI / 2]}
                geometry={g.cartWheel}
                material={m.cartWheel}
              />
            )),
          )}
          <mesh position={[0, 0.56, 1.04]} geometry={g.cartSign} material={m.phoSign} />
          <mesh position={[0, 1.45, 0]} geometry={g.cartGlass} material={m.cartGlass} />
          {[-0.77, 0.77].map((px) =>
            [-0.96, 0.96].map((pz) => (
              <mesh
                key={`gframe-${px}-${pz}`}
                position={[px, 1.45, pz]}
                geometry={g.cartPost}
                material={m.cartPost}
              />
            )),
          )}
          <mesh position={[0, 1.85, 0]} geometry={g.cartBulb} material={m.cartBulb} />
          <mesh position={[0, 2.02, 0]} geometry={g.cartCanopy} material={m.cartCanopy} castShadow />
        </group>

        <LanternBatch lanterns={CAFE_LANTERNS} />
        <TreeBatch trees={CAFE_TREES} />

        <DetailedMotorbike position={[-49.8, 0, -31.2]} rotationY={-0.35} bodyColor="#3F7D5A" />
        <DetailedMotorbike position={[-49.8, 0, -29.6]} rotationY={-0.3} bodyColor="#C4512D" />

        <ChessTableBaseBatch tables={TABLE_CLUSTERS} textures={textures} />
        <PlasticStoolBatch stools={CAFE_STOOLS} />

        <ZoneHighDetail>
          <ShophouseRowDetailBatch houses={CAFE_SHOPHOUSES} />
          <ChessTableDetailBatch tables={TABLE_CLUSTERS} textures={textures} miniPieceGeom={miniPieceGeom} />
          <TreePodsBatch trees={CAFE_TREES} />

          {/* Bar counter fine props */}
          <group position={[-28, 0, -35.8]}>
            {[-1.5, -1.1, -0.7].map((px) => (
              <group key={`phin-${px}`} position={[px, 1.2, 0.2]}>
                <IcedCoffeeGlass position={[0, 0, 0]} />
                <mesh position={[0, 0.19, 0]} geometry={g.phin} material={m.steel} />
              </group>
            ))}
            <mesh position={[0.2, 1.28, -0.2]} geometry={g.tin} material={m.redTin} castShadow />
            <mesh position={[0.45, 1.28, -0.18]} geometry={g.tin} material={m.yellowTin} castShadow />
            <mesh position={[0.9, 1.38, -0.15]} geometry={g.thermos} material={m.thermos} castShadow />
          </group>

          {/* Pho cart fine interior */}
          <group position={[-18.2, 0, -35.2]}>
            <mesh position={[-0.36, 1.2, 0.35]} geometry={g.cartPot} material={m.cartPot} castShadow />
            <mesh position={[0.35, 1.12, -0.35]} geometry={g.cartBowls} material={m.cartBowls} />
          </group>
        </ZoneHighDetail>
      </ZoneLodGroup>
    </group>
  );
}
