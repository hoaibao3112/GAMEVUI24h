"use client";

import { getZoneById } from "@quan-co/shared";
import { useMemo } from "react";
import { useSceneAssets } from "@/scene/SceneAssetsContext";
import { MARKET_STALLS } from "@/scene/cafeLayout";
import {
  LanternBatch,
  MarketStallBaseBatch,
  MarketStallDetailBatch,
  PottedPlantBatch,
  ShophouseRowBaseBatch,
  ShophouseRowDetailBatch,
  type LanternPlacement,
  type ShophousePlacement,
} from "@/scene/instancing/InstancedPropBatches";
import type { SceneTexProps } from "@/scene/zones/OldTownSharedProps";
import { ZoneHighDetail, ZoneLodGroup } from "@/scene/zones/ZoneLodGroup";

const CROSSROADS_PLANTS: readonly (readonly [number, number, number])[] = [
  [-12.5, 0, -6.5],
  [12.5, 0, -6.5],
  [-12.5, 0, 6.8],
  [12.5, 0, 6.8],
];

const MARKET_SHOPHOUSES: readonly ShophousePlacement[] = [
  { x: 22, z: -42.5, wallColor: "#DFAD5B" },
  { x: 34, z: -42.5, wallColor: "#CF8846" },
  { x: 46, z: -42.5, wallColor: "#E6B966" },
];

export function MainCrossroadsLandmarks({ textures }: SceneTexProps) {
  const { geometries, materials } = useSceneAssets();
  const crossroadsZone = useMemo(() => getZoneById("crossroads"), []);

  const g = useMemo(
    () => ({
      outerRing: geometries.cylinder(6.4, 6.4, 0.014, 28),
      midRing: geometries.cylinder(4.4, 4.4, 0.014, 28),
      innerRing: geometries.cylinder(1.5, 1.5, 0.014, 16),
      postBase: geometries.cylinder(0.38, 0.44, 0.28, 10),
      postPole: geometries.cylinder(0.14, 0.18, 3.1, 10),
      plaque: geometries.box(2.16, 1.36, 0.14),
      arrowBar: geometries.box(1.25, 0.22, 0.09),
      arrowTip: geometries.cone(0.16, 0.24, 4),
    }),
    [geometries],
  );

  const m = useMemo(
    () => ({
      outerRing: materials.getStandard({ color: "#C89E70", roughness: 0.85 }),
      midRing: materials.getStandard({ color: "#DFBD90", roughness: 0.85 }),
      innerRing: materials.getStandard({ color: "#A85C3A", roughness: 0.82 }),
      postBase: materials.getStandard({ color: "#87736A", roughness: 0.88 }),
      postPole: materials.getStandard({
        map: textures.woodPlank,
        bumpMap: textures.woodBump,
        bumpScale: 0.03,
        color: "#5B3725",
        roughness: 0.85,
      }),
      plaque: materials.getStandard({ map: textures.signpostBoard }),
      yellowArrow: materials.getStandard({ color: "#F2B441", roughness: 0.7 }),
      redArrow: materials.getStandard({ color: "#C4512D", roughness: 0.7 }),
      greenArrow: materials.getStandard({ color: "#3F7D5A", roughness: 0.7 }),
    }),
    [materials, textures],
  );

  return (
    <ZoneLodGroup bounds={crossroadsZone.bounds}>
      <group>
        {/* Central Stone Mosaic Medallion */}
        <mesh position={[0, 0.008, 1.5]} geometry={g.outerRing} material={m.outerRing} receiveShadow />
        <mesh position={[0, 0.013, 1.5]} geometry={g.midRing} material={m.midRing} receiveShadow />
        <mesh position={[0, 0.016, 1.5]} geometry={g.innerRing} material={m.innerRing} receiveShadow />

        {/* Carved Wooden Directional Signpost Tower */}
        <group position={[0, 0, -6.2]}>
          <mesh position={[0, 0.14, 0]} geometry={g.postBase} material={m.postBase} castShadow />
          <mesh position={[0, 1.65, 0]} geometry={g.postPole} material={m.postPole} castShadow />
          <mesh position={[0, 2.25, 0.1]} geometry={g.plaque} material={m.plaque} castShadow />
          {[
            { y: 3.1, x: -0.68, rotY: 0.15, mat: m.yellowArrow },
            { y: 2.86, x: 0.68, rotY: -0.15, mat: m.redArrow },
            { y: 3.34, x: 0.0, rotY: Math.PI / 2, mat: m.greenArrow },
          ].map((arrow, idx) => (
            <group
              key={`arr-${idx}`}
              position={[arrow.x, arrow.y, 0]}
              rotation={[0, arrow.rotY, 0]}
            >
              <mesh geometry={g.arrowBar} material={arrow.mat} castShadow />
              <mesh
                position={[arrow.x < 0 ? -0.72 : 0.72, 0, 0]}
                rotation={[0, 0, arrow.x < 0 ? Math.PI / 2 : -Math.PI / 2]}
                geometry={g.arrowTip}
                material={arrow.mat}
                castShadow
              />
            </group>
          ))}
        </group>

        <PottedPlantBatch positions={CROSSROADS_PLANTS} />
      </group>
    </ZoneLodGroup>
  );
}

export function MarketStreetZone({ textures }: SceneTexProps) {
  const { geometries, materials } = useSceneAssets();
  const marketZone = useMemo(() => getZoneById("market"), []);

  const bannerGeom = useMemo(() => geometries.box(5.5, 1.55, 0.16), [geometries]);
  const bannerMat = useMemo(
    () =>
      materials.getStandard({
        map: textures.marketSign,
        emissiveMap: textures.marketSign,
        emissive: "#FFD89E",
        emissiveIntensity: 0.32,
      }),
    [materials, textures],
  );

  const marketLanterns = useMemo<LanternPlacement[]>(() => {
    const lanterns: LanternPlacement[] = [];
    for (const rowZ of [-28, -22, -13]) {
      for (let i = 0; i <= 6; i += 1) {
        const t = i / 6;
        const lx = 19 + t * 28;
        const sag = Math.sin(t * Math.PI) * 1.25;
        lanterns.push({
          position: [lx, 5.2 - sag, rowZ],
          color: i % 2 === 0 ? "#F2B441" : "#E05A34",
        });
      }
    }
    MARKET_STALLS.forEach((stall, idx) => {
      const cosR = Math.cos(stall.rotationY);
      const sinR = Math.sin(stall.rotationY);
      const worldX = stall.x + 1.05 * sinR;
      const worldZ = stall.z + 1.05 * cosR;
      lanterns.push({
        position: [worldX, 2.02, worldZ],
        color: idx % 2 === 0 ? "#F2B441" : "#FF9650",
      });
    });
    return lanterns;
  }, []);

  return (
    <ZoneLodGroup bounds={marketZone.bounds}>
      <group>
        <ShophouseRowBaseBatch houses={MARKET_SHOPHOUSES} textures={textures} />

        {/* Illuminated Market Banner */}
        <mesh position={[34, 4.18, -39.55]} geometry={bannerGeom} material={bannerMat} castShadow />

        {/* Overhead Garland & Stall Lanterns Instanced */}
        <LanternBatch lanterns={marketLanterns} />

        {/* Base Stall Counters, Poles & Striped Awnings */}
        <MarketStallBaseBatch stalls={MARKET_STALLS} textures={textures} />

        <ZoneHighDetail>
          <ShophouseRowDetailBatch houses={MARKET_SHOPHOUSES} />
          <MarketStallDetailBatch stalls={MARKET_STALLS} />
        </ZoneHighDetail>
      </group>
    </ZoneLodGroup>
  );
}
