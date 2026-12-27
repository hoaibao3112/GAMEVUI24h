"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  TamarindOrBanyanTree,
  type SceneTexProps,
} from "@/scene/zones/OldTownSharedProps";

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

  // Stylized horse neck & snout profile extruded symmetrically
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

  const bClean = base.index ? base.toNonIndexed() : base;
  const hClean = horseBody.index ? horseBody.toNonIndexed() : horseBody;
  if (!bClean.getAttribute("normal")) bClean.computeVertexNormals();
  if (!hClean.getAttribute("normal")) hClean.computeVertexNormals();

  const merged = mergeGeometries([bClean, hClean], false);
  base.dispose();
  horseBody.dispose();
  bClean.dispose();
  hClean.dispose();
  merged.computeVertexNormals();
  return merged;
}

export function TempleCourtyardZone({ textures }: SceneTexProps) {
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

  const giantMatchPieces: ReadonlyArray<{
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

  return (
    <group>
      {/* Stone Tam Quan Triple Gate with Curved Eaves */}
      <group position={[0, 0, -13]}>
        {[-10.2, -5.2, 5.2, 10.2].map((px) => (
          <group key={`gate-p-${px}`} position={[px, 0, 0]}>
            <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.65, 0.5, 1.65]} />
              <meshStandardMaterial color="#8A7664" roughness={0.9} />
            </mesh>
            <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
              <boxGeometry args={[1.38, 4.1, 1.38]} />
              <meshStandardMaterial color="#D9B784" roughness={0.85} />
            </mesh>
          </group>
        ))}

        {/* Two-tier Terracotta Gate Roofs + Curved Eave Horn Tips (Đầu đao) */}
        <mesh position={[0, 4.65, 0]} castShadow>
          <boxGeometry args={[13.2, 0.65, 2.5]} />
          <meshStandardMaterial
            map={textures.terracottaRoof}
            bumpMap={textures.roofBump}
            bumpScale={0.05}
          />
        </mesh>
        <mesh position={[0, 5.25, 0]} castShadow>
          <boxGeometry args={[9.4, 0.55, 1.95]} />
          <meshStandardMaterial
            map={textures.terracottaRoof}
            bumpMap={textures.roofBump}
            bumpScale={0.05}
          />
        </mesh>
        {[-6.6, 6.6].map((ex) => (
          <mesh
            key={`eave-g-${ex}`}
            position={[ex, 4.95, 0]}
            rotation={[0, 0, ex < 0 ? 0.55 : -0.55]}
            castShadow
          >
            <coneGeometry args={[0.25, 0.95, 6]} />
            <meshStandardMaterial color="#C4512D" />
          </mesh>
        ))}
        {/* Gold Lacquer Plaque */}
        <mesh position={[0, 3.85, 1.18]} castShadow>
          <boxGeometry args={[4.45, 1.18, 0.16]} />
          <meshStandardMaterial map={textures.templePlaque} />
        </mesh>
      </group>

      {/* Bronze Incense Cauldron (Lư hương) in front of Courtyard */}
      <group position={[0, 0, -18.5]}>
        <mesh position={[0, 0.24, 0]} receiveShadow>
          <cylinderGeometry args={[0.72, 0.85, 0.48, 12]} />
          <meshStandardMaterial color="#9A8876" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.3, 0.56, 12]} />
          <meshStandardMaterial color="#8A5A2A" metalness={0.55} roughness={0.42} />
        </mesh>
      </group>

      {/* Giant 8x8 Chessboard with Sculpted Lathe & Knight Pieces */}
      <group position={[0, 0, -25.5]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[8.85, 0.36, 8.85]} />
          <meshStandardMaterial
            map={textures.woodPlank}
            bumpMap={textures.woodBump}
            bumpScale={0.025}
            color="#7C4D30"
            roughness={0.75}
          />
        </mesh>
        <mesh position={[0, 0.38, 0]} receiveShadow>
          <boxGeometry args={[8.0, 0.04, 8.0]} />
          <meshStandardMaterial map={textures.chessboard} roughness={0.45} />
        </mesh>

        {giantMatchPieces.map((piece, idx) => (
          <mesh
            key={`gp-${idx}`}
            geometry={giantPieceGeometries[piece.kind]}
            position={[piece.x, 0.4, piece.z]}
            rotation={[0, piece.rotY ?? 0, 0]}
            castShadow
          >
            <meshStandardMaterial
              color={piece.white ? "#FFF6E5" : "#2E2019"}
              roughness={piece.white ? 0.32 : 0.4}
            />
          </mesh>
        ))}
      </group>

      {/* Long Wooden Spectator Benches flanking Courtyard */}
      {[-7.4, 7.4].map((bx) => (
        <group key={`spec-bench-${bx}`} position={[bx, 0, -25.5]}>
          <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.85, 0.1, 6.2]} />
            <meshStandardMaterial color="#6D4127" roughness={0.8} />
          </mesh>
          {[-2.4, 0, 2.4].map((lz) => (
            <mesh key={`sbl-${lz}`} position={[0, 0.22, lz]} castShadow>
              <boxGeometry args={[0.68, 0.44, 0.18]} />
              <meshStandardMaterial color="#4E3524" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Festival Drum Stand (Giàn trống hội đỏ) */}
      <group position={[-8.8, 0, -34.2]}>
        <mesh position={[0, 0.6, 0]} castShadow>
          <boxGeometry args={[1.4, 1.2, 0.2]} />
          <meshStandardMaterial color="#7C3420" />
        </mesh>
        <mesh position={[0, 1.28, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.58, 0.58, 0.9, 14]} />
          <meshStandardMaterial color="#C4512D" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.28, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.52, 0.52, 0.04, 14]} />
          <meshStandardMaterial color="#F2DFBA" roughness={0.7} />
        </mesh>
      </group>

      {/* Traditional Village Đình Pavilion at North End */}
      <group position={[0, 0, -40.5]}>
        <mesh position={[0, 0.35, 0]} receiveShadow>
          <boxGeometry args={[19.2, 0.7, 7.6]} />
          <meshStandardMaterial color="#9A8876" roughness={0.9} />
        </mesh>
        {/* Ironwood Columns on Stone Plinths */}
        {[-7.5, -2.5, 2.5, 7.5].map((cx) => (
          <group key={`tcol-${cx}`} position={[cx, 0, 2.7]}>
            <mesh position={[0, 0.78, 0]} castShadow>
              <cylinderGeometry args={[0.38, 0.44, 0.28, 12]} />
              <meshStandardMaterial color="#87736A" />
            </mesh>
            <mesh position={[0, 2.85, 0]} castShadow>
              <cylinderGeometry args={[0.27, 0.31, 4.1, 12]} />
              <meshStandardMaterial color="#8E2E18" roughness={0.7} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 2.8, -0.6]} castShadow receiveShadow>
          <boxGeometry args={[17.2, 4.2, 5.2]} />
          <meshStandardMaterial color="#6D2719" roughness={0.85} />
        </mesh>
        <mesh position={[0, 5.4, 0]} castShadow>
          <boxGeometry args={[21.2, 0.85, 9.2]} />
          <meshStandardMaterial
            map={textures.terracottaRoof}
            bumpMap={textures.roofBump}
            bumpScale={0.05}
          />
        </mesh>
        <mesh position={[0, 6.45, -0.2]} castShadow>
          <boxGeometry args={[14.8, 0.82, 6.4]} />
          <meshStandardMaterial
            map={textures.terracottaRoof}
            bumpMap={textures.roofBump}
            bumpScale={0.05}
          />
        </mesh>
        {/* Upturned Curved Eaves (Đầu đao mái đình) */}
        {[-10.6, 10.6].map((ex) => (
          <mesh
            key={`deave-${ex}`}
            position={[ex, 5.85, 3.8]}
            rotation={[0.3, 0, ex < 0 ? 0.52 : -0.52]}
            castShadow
          >
            <coneGeometry args={[0.35, 1.35, 6]} />
            <meshStandardMaterial color="#C4512D" />
          </mesh>
        ))}
      </group>

      {/* Banyan Trees flanking Courtyard */}
      <TamarindOrBanyanTree position={[-12.2, 0, -33.5]} scale={1.15} />
      <TamarindOrBanyanTree position={[12.2, 0, -33.5]} scale={1.15} />
    </group>
  );
}
