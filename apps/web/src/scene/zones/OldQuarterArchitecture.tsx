"use client";

import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { TABLE_CLUSTERS } from "@/scene/cafeLayout";
import {
  DetailedMotorbike,
  DetailedShophouseRow,
  IcedCoffeeGlass,
  Lantern,
  TamarindOrBanyanTree,
  type SceneTexProps,
} from "@/scene/zones/OldTownSharedProps";

function MoldedPlasticStool({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}) {
  return (
    <group position={position}>
      {/* Stool top with vent ring accent */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.37, 0.055, 0.37]} />
        <meshStandardMaterial color={color} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.39, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.008, 10]} />
        <meshStandardMaterial color="#231B18" />
      </mesh>
      {/* Flared splayed legs */}
      {[
        [-0.13, -0.13, -0.08, 0.08],
        [0.13, -0.13, -0.08, -0.08],
        [-0.13, 0.13, 0.08, 0.08],
        [0.13, 0.13, 0.08, -0.08],
      ].map(([lx, lz, rx, rz], idx) => (
        <mesh
          key={`leg-${idx}`}
          position={[lx ?? 0, 0.18, lz ?? 0]}
          rotation={[rx ?? 0, 0, rz ?? 0]}
          castShadow
        >
          <boxGeometry args={[0.055, 0.37, 0.055]} />
          <meshStandardMaterial color={color} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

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

export function SidewalkChessCafeZone({ textures }: SceneTexProps) {
  const miniPieceGeom = useMemo(() => buildMiniChessPieceGeometry(), []);

  useEffect(() => {
    return () => {
      miniPieceGeom.dispose();
    };
  }, [miniPieceGeom]);

  return (
    <group>
      {/* 3 Two-Story Old Quarter Shophouses */}
      <DetailedShophouseRow
        xStart={-46}
        zCenter={-42.5}
        wallColors={["#E2AE58", "#D9984A", "#E8BE68"]}
        textures={textures}
      />

      {/* Main Illuminated Cafe Signboard */}
      <mesh position={[-34, 4.18, -39.55]} castShadow>
        <boxGeometry args={[5.5, 1.55, 0.16]} />
        <meshStandardMaterial
          map={textures.cafeSign}
          emissiveMap={textures.cafeSign}
          emissive="#FFE4A6"
          emissiveIntensity={0.28}
        />
      </mesh>

      {/* Secondary Neighbor Signboards */}
      <mesh position={[-46, 3.85, -39.6]} castShadow>
        <boxGeometry args={[4.2, 1.25, 0.14]} />
        <meshStandardMaterial map={textures.banhMiSign} />
      </mesh>

      {/* Detailed Sidewalk Coffee Bar Counter */}
      <group position={[-28, 0, -35.8]}>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.4, 1.12, 1.4]} />
          <meshStandardMaterial
            map={textures.woodPlank}
            bumpMap={textures.woodBump}
            bumpScale={0.03}
            color="#6E442A"
            roughness={0.82}
          />
        </mesh>
        <mesh position={[0, 1.16, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.6, 0.09, 1.55]} />
          <meshStandardMaterial color="#FFF6E5" roughness={0.35} />
        </mesh>
        {/* Aluminum Espresso / Water Boiler & Phin Drippers */}
        <mesh position={[1.8, 1.45, -0.1]} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.52, 12]} />
          <meshStandardMaterial color="#C8CFD4" metalness={0.8} roughness={0.25} />
        </mesh>
        {[-1.5, -1.1, -0.7].map((px) => (
          <group key={`phin-${px}`} position={[px, 1.2, 0.2]}>
            <IcedCoffeeGlass position={[0, 0, 0]} />
            <mesh position={[0, 0.19, 0]}>
              <cylinderGeometry args={[0.044, 0.048, 0.06, 10]} />
              <meshStandardMaterial color="#C8CFD4" metalness={0.8} roughness={0.25} />
            </mesh>
          </group>
        ))}
        {/* Condensed milk tins & red thermos */}
        <mesh position={[0.2, 1.28, -0.2]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.15, 10]} />
          <meshStandardMaterial color="#C4512D" roughness={0.4} />
        </mesh>
        <mesh position={[0.45, 1.28, -0.18]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 0.15, 10]} />
          <meshStandardMaterial color="#F2B441" roughness={0.4} />
        </mesh>
        <mesh position={[0.9, 1.38, -0.15]} castShadow>
          <cylinderGeometry args={[0.1, 0.11, 0.36, 12]} />
          <meshStandardMaterial color="#C4512D" roughness={0.38} />
        </mesh>
        {/* Plastic Red Ice Cooler Box beside Counter */}
        <mesh position={[-3.7, 0.28, 0.1]} castShadow receiveShadow>
          <boxGeometry args={[0.72, 0.56, 0.52]} />
          <meshStandardMaterial color="#C4512D" roughness={0.48} />
        </mesh>
        <mesh position={[-3.7, 0.58, 0.1]}>
          <boxGeometry args={[0.76, 0.07, 0.56]} />
          <meshStandardMaterial color="#FFF6E5" roughness={0.45} />
        </mesh>
      </group>

      {/* Wooden Chalk Menu A-Frame Board standing by bar entrance */}
      <group position={[-23.5, 0, -34.2]} rotation={[0, -0.35, 0]}>
        <mesh position={[0, 0.58, 0.08]} rotation={[-0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.72, 1.05, 0.05]} />
          <meshStandardMaterial map={textures.menuBoard} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.56, -0.12]} rotation={[0.2, 0, 0]} castShadow>
          <boxGeometry args={[0.7, 1.02, 0.04]} />
          <meshStandardMaterial color="#4E3524" />
        </mesh>
      </group>

      {/* Detailed Glass-Cabinet Pho & Lemon Tea Pushcart (Xe Phở Kính) */}
      <group position={[-18.2, 0, -35.2]}>
        {/* Lower painted steel cart body & 4 caster wheels */}
        <mesh position={[0, 0.54, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.64, 0.88, 2.05]} />
          <meshStandardMaterial color="#3F7D5A" roughness={0.6} />
        </mesh>
        {[-0.68, 0.68].map((wx) =>
          [-0.85, 0.85].map((wz) => (
            <mesh key={`cwh-${wx}-${wz}`} position={[wx, 0.09, wz]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.09, 0.09, 0.06, 10]} />
              <meshStandardMaterial color="#231A16" />
            </mesh>
          )),
        )}
        {/* Illuminated Pho Signage on lower front panel */}
        <mesh position={[0, 0.56, 1.04]}>
          <boxGeometry args={[1.5, 0.52, 0.04]} />
          <meshStandardMaterial
            map={textures.phoSign}
            emissiveMap={textures.phoSign}
            emissive="#FFF0CE"
            emissiveIntensity={0.35}
          />
        </mesh>
        {/* Transparent Glass Cabinet Frame & Glowing Interior */}
        <mesh position={[0, 1.45, 0]}>
          <boxGeometry args={[1.56, 0.9, 1.96]} />
          <meshStandardMaterial color="#E6F5FA" transparent opacity={0.26} roughness={0.08} />
        </mesh>
        {[-0.77, 0.77].map((px) =>
          [-0.96, 0.96].map((pz) => (
            <mesh key={`gframe-${px}-${pz}`} position={[px, 1.45, pz]}>
              <boxGeometry args={[0.06, 0.96, 0.06]} />
              <meshStandardMaterial color="#B8C2C8" metalness={0.7} roughness={0.3} />
            </mesh>
          )),
        )}
        {/* Stainless Broth Pot & Stacked Porcelain Bowls inside Cabinet */}
        <mesh position={[-0.36, 1.2, 0.35]} castShadow>
          <cylinderGeometry args={[0.3, 0.28, 0.42, 12]} />
          <meshStandardMaterial color="#CFD6DB" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0.35, 1.12, -0.35]}>
          <cylinderGeometry args={[0.16, 0.12, 0.26, 12]} />
          <meshStandardMaterial color="#FFF6E5" roughness={0.28} />
        </mesh>
        {/* Warm cabinet roof bulb + striped canopy */}
        <mesh position={[0, 1.85, 0]}>
          <sphereGeometry args={[0.11, 8, 8]} />
          <meshStandardMaterial color="#FFF6E5" emissive="#F2B441" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 2.02, 0]} castShadow>
          <boxGeometry args={[1.92, 0.14, 2.32]} />
          <meshStandardMaterial map={textures.stripedAwning} color="#F2B441" />
        </mesh>
        <Lantern position={[0.92, 1.86, 1.1]} color="#F2B441" />
      </group>

      {/* String Lanterns crisscrossing the Veranda Courtyard */}
      {[-42, -36, -30, -24, -18].map((lx, idx) => (
        <Lantern
          key={`cafe-lantern-${lx}`}
          position={[lx, 2.95, -33.2]}
          color={idx % 2 === 0 ? "#F2B441" : "#E05A34"}
        />
      ))}

      {/* Shade Tamarind Trees */}
      <TamarindOrBanyanTree position={[-45.5, 0, -23.5]} scale={1.18} />
      <TamarindOrBanyanTree position={[-45.5, 0, -8.0]} scale={1.08} />

      {/* Parked Honda Wave / Dream Motorbikes */}
      <DetailedMotorbike position={[-49.8, 0, -31.2]} rotationY={-0.35} bodyColor="#3F7D5A" />
      <DetailedMotorbike position={[-49.8, 0, -29.6]} rotationY={-0.3} bodyColor="#C4512D" />

      {/* 10 Chess Table Clusters with Lathe Chess Pieces, Clocks, Coffee & Molded Stools */}
      {TABLE_CLUSTERS.map((table, idx) => (
        <group key={table.id} position={[table.x, 0, table.z]}>
          <RigidBody type="fixed" colliders={false}>
            <CuboidCollider args={[0.92, 0.45, 0.74]} position={[0, 0.45, 0]} />
          </RigidBody>

          {/* Timber Table Top & Apron Rails */}
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.98, 0.08, 0.82]} />
            <meshStandardMaterial
              map={textures.woodPlank}
              bumpMap={textures.woodBump}
              bumpScale={0.02}
              color="#855333"
              roughness={0.75}
            />
          </mesh>
          <mesh position={[0, 0.47, 0]}>
            <boxGeometry args={[0.8, 0.08, 0.64]} />
            <meshStandardMaterial color="#5B3725" />
          </mesh>
          {[-0.38, 0.38].map((lx) =>
            [-0.3, 0.3].map((lz) => (
              <mesh key={`leg-${lx}-${lz}`} position={[lx, 0.26, lz]} castShadow>
                <boxGeometry args={[0.07, 0.52, 0.07]} />
                <meshStandardMaterial color="#4E3524" />
              </mesh>
            )),
          )}

          {/* 8x8 Chessboard */}
          <mesh position={[0, 0.614, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.5, 0.032, 0.5]} />
            <meshStandardMaterial map={textures.chessboard} roughness={0.42} />
          </mesh>

          {/* Carved LatheGeometry Chess Pieces */}
          {[
            { x: -0.11, z: -0.09, white: true, scale: 1.0 },
            { x: 0.06, z: -0.03, white: true, scale: 1.2 },
            { x: -0.02, z: -0.14, white: true, scale: 0.85 },
            { x: 0.09, z: 0.1, white: false, scale: 1.2 },
            { x: -0.09, z: 0.12, white: false, scale: 1.0 },
            { x: 0.02, z: 0.16, white: false, scale: 0.85 },
          ].map((p, pIdx) => (
            <mesh
              key={`cp-${pIdx}`}
              geometry={miniPieceGeom}
              position={[p.x, 0.63, p.z]}
              scale={[p.scale, p.scale, p.scale]}
              castShadow
            >
              <meshStandardMaterial
                color={p.white ? "#FFF6E5" : "#2E2019"}
                roughness={0.35}
              />
            </mesh>
          ))}

          {/* Twin Analog Chess Clock beside board */}
          <group position={[-0.35, 0.635, 0.18]}>
            <mesh castShadow>
              <boxGeometry args={[0.07, 0.07, 0.16]} />
              <meshStandardMaterial color="#3E2618" />
            </mesh>
            <mesh position={[0.038, 0, -0.038]}>
              <cylinderGeometry args={[0.024, 0.024, 0.01, 10]} />
              <meshStandardMaterial color="#FFF6E5" />
            </mesh>
            <mesh position={[0.038, 0, 0.038]}>
              <cylinderGeometry args={[0.024, 0.024, 0.01, 10]} />
              <meshStandardMaterial color="#FFF6E5" />
            </mesh>
          </group>

          {/* Teapot & Iced Milk Coffee */}
          <IcedCoffeeGlass position={[0.35, 0.6, 0.22]} />
          <mesh position={[-0.34, 0.65, -0.22]} castShadow>
            <cylinderGeometry args={[0.058, 0.068, 0.11, 10]} />
            <meshStandardMaterial color="#A85C3A" roughness={0.45} />
          </mesh>

          <MoldedPlasticStool
            position={[-0.72, 0, 0]}
            color={idx % 2 === 0 ? "#3F7D5A" : "#C4512D"}
          />
          <MoldedPlasticStool
            position={[0.72, 0, 0]}
            color={idx % 2 === 0 ? "#C4512D" : "#3F7D5A"}
          />
        </group>
      ))}
    </group>
  );
}
