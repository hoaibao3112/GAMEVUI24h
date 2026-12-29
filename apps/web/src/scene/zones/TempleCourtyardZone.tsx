"use client";

import { getZoneById } from "@quan-co/shared";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useSceneAssets } from "@/scene/SceneAssetsContext";
import { mergeNormalizedParts } from "@/scene/humanoid/humanoidGeometry";
import {
  StaticInstanceLayer,
  TreeBatch,
  TreePodsBatch,
  type InstancePlacement,
  type TreePlacement,
} from "@/scene/instancing/InstancedPropBatches";
import type { SceneTexProps } from "@/scene/zones/OldTownSharedProps";
import { ZoneHighDetail, ZoneLodGroup } from "@/scene/zones/ZoneLodGroup";

type GiantPieceKind = "king" | "queen" | "rook" | "bishop" | "knight" | "pawn";

function buildGiantLatheProfile(kind: Exclude<GiantPieceKind, "knight">): THREE.BufferGeometry {
  let profile: THREE.Vector2[];
  switch (kind) {
    case "king":
      profile = [
        new THREE.Vector2(0.001, 0),
        new THREE.Vector2(0.36, 0),
        new THREE.Vector2(0.34, 0.18),
        new THREE.Vector2(0.24, 0.34),
        new THREE.Vector2(0.16, 0.85),
        new THREE.Vector2(0.26, 1.08),
        new THREE.Vector2(0.2, 1.32),
        new THREE.Vector2(0.28, 1.48),
        new THREE.Vector2(0.08, 1.56),
        new THREE.Vector2(0.001, 1.58),
      ];
      break;
    case "queen":
      profile = [
        new THREE.Vector2(0.001, 0),
        new THREE.Vector2(0.35, 0),
        new THREE.Vector2(0.32, 0.16),
        new THREE.Vector2(0.22, 0.32),
        new THREE.Vector2(0.15, 0.82),
        new THREE.Vector2(0.24, 1.04),
        new THREE.Vector2(0.19, 1.24),
        new THREE.Vector2(0.25, 1.34),
        new THREE.Vector2(0.09, 1.46),
        new THREE.Vector2(0.001, 1.5),
      ];
      break;
    case "rook":
      profile = [
        new THREE.Vector2(0.001, 0),
        new THREE.Vector2(0.34, 0),
        new THREE.Vector2(0.32, 0.18),
        new THREE.Vector2(0.24, 0.32),
        new THREE.Vector2(0.21, 0.88),
        new THREE.Vector2(0.29, 0.98),
        new THREE.Vector2(0.29, 1.18),
        new THREE.Vector2(0.18, 1.18),
        new THREE.Vector2(0.18, 1.08),
        new THREE.Vector2(0.001, 1.08),
      ];
      break;
    case "bishop":
      profile = [
        new THREE.Vector2(0.001, 0),
        new THREE.Vector2(0.32, 0),
        new THREE.Vector2(0.3, 0.15),
        new THREE.Vector2(0.19, 0.32),
        new THREE.Vector2(0.14, 0.78),
        new THREE.Vector2(0.22, 0.96),
        new THREE.Vector2(0.18, 1.18),
        new THREE.Vector2(0.06, 1.3),
        new THREE.Vector2(0.001, 1.34),
      ];
      break;
    case "pawn":
    default:
      profile = [
        new THREE.Vector2(0.001, 0),
        new THREE.Vector2(0.29, 0),
        new THREE.Vector2(0.27, 0.14),
        new THREE.Vector2(0.16, 0.28),
        new THREE.Vector2(0.13, 0.62),
        new THREE.Vector2(0.2, 0.78),
        new THREE.Vector2(0.17, 0.94),
        new THREE.Vector2(0.001, 0.98),
      ];
      break;
  }

  const geom = new THREE.LatheGeometry(profile, 16);
  geom.computeVertexNormals();
  return geom;
}

function buildGiantKnightGeometry(): THREE.BufferGeometry {
  const base = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.001, 0),
      new THREE.Vector2(0.33, 0),
      new THREE.Vector2(0.31, 0.16),
      new THREE.Vector2(0.22, 0.3),
      new THREE.Vector2(0.18, 0.38),
      new THREE.Vector2(0.001, 0.38),
    ],
    14,
  );

  const horseShape = new THREE.Shape();
  horseShape.moveTo(-0.16, 0.34);
  horseShape.lineTo(-0.22, 0.65);
  horseShape.lineTo(-0.14, 1.05);
  horseShape.lineTo(-0.04, 1.24);
  horseShape.lineTo(0.08, 1.12);
  horseShape.lineTo(0.24, 0.96);
  horseShape.lineTo(0.2, 0.84);
  horseShape.lineTo(0.06, 0.88);
  horseShape.lineTo(0.14, 0.6);
  horseShape.lineTo(0.15, 0.34);
  horseShape.closePath();

  const horseBody = new THREE.ExtrudeGeometry(horseShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  horseBody.translate(0, 0, -0.12);
  horseBody.rotateY(Math.PI / 2);

  const merged = mergeNormalizedParts([base, horseBody]);
  merged.computeVertexNormals();
  return merged;
}

const TEMPLE_TREES: readonly TreePlacement[] = [
  { position: [-12.2, 0, -33.5], scale: 1.15 },
  { position: [12.2, 0, -33.5], scale: 1.15 },
];

const GIANT_MATCH_PIECES: ReadonlyArray<{
  readonly kind: GiantPieceKind;
  readonly x: number;
  readonly z: number;
  readonly white: boolean;
  readonly rotY?: number;
}> = [
  { kind: "king", x: -2.5, z: -2.5, white: true },
  { kind: "queen", x: -0.5, z: -1.5, white: true },
  { kind: "knight", x: 1.5, z: -2.5, white: true, rotY: Math.PI },
  { kind: "rook", x: 2.5, z: -0.5, white: true },
  { kind: "bishop", x: -1.5, z: -0.5, white: true },
  { kind: "pawn", x: -2.5, z: 0.5, white: true },
  { kind: "king", x: 0.5, z: 2.5, white: false },
  { kind: "queen", x: -1.5, z: 2.5, white: false },
  { kind: "knight", x: 2.5, z: 1.5, white: false, rotY: 0 },
  { kind: "rook", x: -2.5, z: 1.5, white: false },
  { kind: "bishop", x: 1.5, z: 0.5, white: false },
  { kind: "pawn", x: 0.5, z: 0.5, white: false },
];

export function TempleCourtyardZone({ textures }: SceneTexProps) {
  const { geometries, materials } = useSceneAssets();
  const templeZone = useMemo(() => getZoneById("temple"), []);

  const giantPieceGeometries = useMemo(
    () => ({
      king: buildGiantLatheProfile("king"),
      queen: buildGiantLatheProfile("queen"),
      rook: buildGiantLatheProfile("rook"),
      bishop: buildGiantLatheProfile("bishop"),
      knight: buildGiantKnightGeometry(),
      pawn: buildGiantLatheProfile("pawn"),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      for (const geom of Object.values(giantPieceGeometries)) {
        geom.dispose();
      }
    };
  }, [giantPieceGeometries]);

  const g = useMemo(
    () => ({
      gatePlinth: geometries.box(1.65, 0.5, 1.65),
      gatePillar: geometries.box(1.38, 4.1, 1.38),
      gateRoofLow: geometries.box(13.2, 0.65, 2.5),
      gateRoofHigh: geometries.box(9.4, 0.55, 1.95),
      gateEave: geometries.cone(0.25, 0.95, 6),
      plaque: geometries.box(4.45, 1.18, 0.16),
      cauldronBase: geometries.cylinder(0.72, 0.85, 0.48, 12),
      cauldronBowl: geometries.cylinder(0.42, 0.3, 0.56, 12),
      boardBase: geometries.box(8.85, 0.36, 8.85),
      boardSurface: geometries.box(8.0, 0.04, 8.0),
      benchTop: geometries.box(0.85, 0.1, 6.2),
      benchLeg: geometries.box(0.68, 0.44, 0.18),
      drumStand: geometries.box(1.4, 1.2, 0.2),
      drumBody: geometries.cylinder(0.58, 0.58, 0.9, 14),
      drumHead: geometries.cylinder(0.52, 0.52, 0.04, 14),
      pavilionBase: geometries.box(19.2, 0.7, 7.6),
      colPlinth: geometries.cylinder(0.38, 0.44, 0.28, 12),
      colShaft: geometries.cylinder(0.27, 0.31, 4.1, 12),
      pavilionBody: geometries.box(17.2, 4.2, 5.2),
      pavilionRoofLow: geometries.box(21.2, 0.85, 9.2),
      pavilionRoofHigh: geometries.box(14.8, 0.82, 6.4),
      pavilionEave: geometries.cone(0.35, 1.35, 6),
    }),
    [geometries],
  );

  const m = useMemo(
    () => ({
      stoneDark: materials.getStandard({ color: "#8A7664", roughness: 0.9 }),
      gatePillar: materials.getStandard({ color: "#D9B784", roughness: 0.85 }),
      roof: materials.getStandard({
        map: textures.terracottaRoof,
        bumpMap: textures.roofBump,
        bumpScale: 0.05,
      }),
      eaveRed: materials.getStandard({ color: "#C4512D" }),
      plaque: materials.getStandard({ map: textures.templePlaque }),
      stoneGrey: materials.getStandard({ color: "#9A8876", roughness: 0.9 }),
      bronze: materials.getStandard({ color: "#8A5A2A", metalness: 0.55, roughness: 0.42 }),
      boardBase: materials.getStandard({
        map: textures.woodPlank,
        bumpMap: textures.woodBump,
        bumpScale: 0.025,
        color: "#7C4D30",
        roughness: 0.75,
      }),
      boardSurface: materials.getStandard({ map: textures.chessboard, roughness: 0.45 }),
      whitePiece: materials.getStandard({ color: "#FFF6E5", roughness: 0.32 }),
      blackPiece: materials.getStandard({ color: "#2E2019", roughness: 0.4 }),
      benchTop: materials.getStandard({ color: "#6D4127", roughness: 0.8 }),
      benchLeg: materials.getStandard({ color: "#4E3524" }),
      drumStand: materials.getStandard({ color: "#7C3420" }),
      drumBody: materials.getStandard({ color: "#C4512D", roughness: 0.55 }),
      drumHead: materials.getStandard({ color: "#F2DFBA", roughness: 0.7 }),
      plinthGrey: materials.getStandard({ color: "#87736A" }),
      columnRed: materials.getStandard({ color: "#8E2E18", roughness: 0.7 }),
      pavilionWall: materials.getStandard({ color: "#6D2719", roughness: 0.85 }),
    }),
    [materials, textures],
  );

  const gatePlinthInstances = useMemo<InstancePlacement[]>(
    () => [-10.2, -5.2, 5.2, 10.2].map((px) => ({ position: [px, 0.25, -13] })),
    [],
  );
  const gatePillarInstances = useMemo<InstancePlacement[]>(
    () => [-10.2, -5.2, 5.2, 10.2].map((px) => ({ position: [px, 2.3, -13] })),
    [],
  );
  const benchLegInstances = useMemo<InstancePlacement[]>(
    () =>
      [-7.4, 7.4].flatMap((bx) =>
        [-2.4, 0, 2.4].map((lz) => ({ position: [bx, 0.22, -25.5 + lz] as const })),
      ),
    [],
  );
  const colPlinthInstances = useMemo<InstancePlacement[]>(
    () => [-7.5, -2.5, 2.5, 7.5].map((cx) => ({ position: [cx, 0.78, -37.8] })),
    [],
  );
  const colShaftInstances = useMemo<InstancePlacement[]>(
    () => [-7.5, -2.5, 2.5, 7.5].map((cx) => ({ position: [cx, 2.85, -37.8] })),
    [],
  );

  return (
    <ZoneLodGroup bounds={templeZone.bounds}>
      <group>
        {/* Stone Tam Quan Triple Gate */}
        <StaticInstanceLayer
          geometry={g.gatePlinth}
          material={m.stoneDark}
          instances={gatePlinthInstances}
          castShadow
          receiveShadow
        />
        <StaticInstanceLayer
          geometry={g.gatePillar}
          material={m.gatePillar}
          instances={gatePillarInstances}
          castShadow
          receiveShadow
        />
        <mesh position={[0, 4.65, -13]} geometry={g.gateRoofLow} material={m.roof} castShadow />
        <mesh position={[0, 5.25, -13]} geometry={g.gateRoofHigh} material={m.roof} castShadow />
        <mesh position={[0, 3.85, -11.82]} geometry={g.plaque} material={m.plaque} castShadow />

        {/* Giant 8x8 Chessboard Base */}
        <group position={[0, 0, -25.5]}>
          <mesh position={[0, 0.18, 0]} geometry={g.boardBase} material={m.boardBase} castShadow receiveShadow />
          <mesh position={[0, 0.38, 0]} geometry={g.boardSurface} material={m.boardSurface} receiveShadow />
        </group>

        {/* Spectator Bench Planks */}
        {[-7.4, 7.4].map((bx) => (
          <mesh
            key={`spec-bench-${bx}`}
            position={[bx, 0.44, -25.5]}
            geometry={g.benchTop}
            material={m.benchTop}
            castShadow
            receiveShadow
          />
        ))}

        {/* Festival Drum Stand */}
        <group position={[-8.8, 0, -34.2]}>
          <mesh position={[0, 0.6, 0]} geometry={g.drumStand} material={m.drumStand} castShadow />
          <mesh
            position={[0, 1.28, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            geometry={g.drumBody}
            material={m.drumBody}
            castShadow
          />
        </group>

        {/* Traditional Village Đình Pavilion */}
        <group position={[0, 0, -40.5]}>
          <mesh position={[0, 0.35, 0]} geometry={g.pavilionBase} material={m.stoneGrey} receiveShadow />
          <mesh position={[0, 2.8, -0.6]} geometry={g.pavilionBody} material={m.pavilionWall} castShadow receiveShadow />
          <mesh position={[0, 5.4, 0]} geometry={g.pavilionRoofLow} material={m.roof} castShadow />
          <mesh position={[0, 6.45, -0.2]} geometry={g.pavilionRoofHigh} material={m.roof} castShadow />
        </group>

        <StaticInstanceLayer
          geometry={g.colPlinth}
          material={m.plinthGrey}
          instances={colPlinthInstances}
          castShadow
        />
        <StaticInstanceLayer
          geometry={g.colShaft}
          material={m.columnRed}
          instances={colShaftInstances}
          castShadow
        />

        <TreeBatch trees={TEMPLE_TREES} />

        {/* Curved Eave Horns */}
        {[-6.6, 6.6].map((ex) => (
          <mesh
            key={`eave-g-${ex}`}
            position={[ex, 4.95, -13]}
            rotation={[0, 0, ex < 0 ? 0.55 : -0.55]}
            geometry={g.gateEave}
            material={m.eaveRed}
            castShadow
          />
        ))}
        {[-10.6, 10.6].map((ex) => (
          <mesh
            key={`deave-${ex}`}
            position={[ex, 5.85, -36.7]}
            rotation={[0.3, 0, ex < 0 ? 0.52 : -0.52]}
            geometry={g.pavilionEave}
            material={m.eaveRed}
            castShadow
          />
        ))}

        {/* Bronze Incense Cauldron */}
        <group position={[0, 0, -18.5]}>
          <mesh position={[0, 0.24, 0]} geometry={g.cauldronBase} material={m.stoneGrey} receiveShadow />
          <mesh position={[0, 0.72, 0]} geometry={g.cauldronBowl} material={m.bronze} castShadow />
        </group>

        {/* 12 Sculpted Giant Chess Pieces */}
        <group position={[0, 0, -25.5]}>
          {GIANT_MATCH_PIECES.map((piece, idx) => (
            <mesh
              key={`gp-${idx}`}
              geometry={giantPieceGeometries[piece.kind]}
              material={piece.white ? m.whitePiece : m.blackPiece}
              position={[piece.x, 0.4, piece.z]}
              rotation={[0, piece.rotY ?? 0, 0]}
              castShadow
            />
          ))}
        </group>

        <StaticInstanceLayer
          geometry={g.benchLeg}
          material={m.benchLeg}
          instances={benchLegInstances}
          castShadow
        />

        <mesh
          position={[-8.8, 1.28, -33.74]}
          rotation={[Math.PI / 2, 0, 0]}
          geometry={g.drumHead}
          material={m.drumHead}
        />

        <ZoneHighDetail>
          <TreePodsBatch trees={TEMPLE_TREES} />
        </ZoneHighDetail>
      </group>
    </ZoneLodGroup>
  );
}
