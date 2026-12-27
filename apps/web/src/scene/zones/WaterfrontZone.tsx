"use client";

import { RigidBody } from "@react-three/rapier";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  Lantern,
  StoneParkBench,
  StreetLampPost,
  TamarindOrBanyanTree,
  type SceneTexProps,
} from "@/scene/zones/OldTownSharedProps";

function buildLotusLeafGeometry(): THREE.BufferGeometry {
  // Circle lacking a 28-degree V-notch like real lotus pads
  const geom = new THREE.CylinderGeometry(0.56, 0.56, 0.02, 14, 1, false, 0.25, Math.PI * 1.84);
  geom.computeVertexNormals();
  return geom;
}

export function OldTownGroundAndRoad({ textures }: SceneTexProps) {
  const lotusLeafGeom = useMemo(() => buildLotusLeafGeometry(), []);

  useEffect(() => {
    return () => {
      lotusLeafGeom.dispose();
    };
  }, [lotusLeafGeom]);

  return (
    <group>
      {/* Solid Walkable Land Mass with PBR Bumped Cobblestone/Flagstone */}
      <RigidBody type="fixed" colliders="cuboid" position={[0, -0.1, -7]}>
        <mesh receiveShadow>
          <boxGeometry args={[108, 0.2, 78]} />
          <meshStandardMaterial
            map={textures.sidewalkTile}
            bumpMap={textures.tileBump}
            bumpScale={0.035}
            roughnessMap={textures.tileRoughness}
            roughness={0.88}
          />
        </mesh>
      </RigidBody>

      {/* Lush Grass Patch covering South-West Lotus Lake Park */}
      <mesh position={[-24, 0.004, 24]} receiveShadow>
        <boxGeometry args={[59, 0.01, 15.6]} />
        <meshStandardMaterial map={textures.parkGrass} roughness={0.94} />
      </mesh>

      {/* Flagstone Walking Paths bordering the Lotus Pond */}
      <mesh position={[-27.5, 0.01, 17.8]} receiveShadow>
        <boxGeometry args={[52, 0.012, 2.6]} />
        <meshStandardMaterial
          map={textures.sidewalkTile}
          bumpMap={textures.tileBump}
          bumpScale={0.025}
          roughness={0.88}
        />
      </mesh>
      <mesh position={[-27.5, 0.01, 30.8]} receiveShadow>
        <boxGeometry args={[52, 0.012, 2.4]} />
        <meshStandardMaterial
          map={textures.sidewalkTile}
          bumpMap={textures.tileBump}
          bumpScale={0.025}
          roughness={0.88}
        />
      </mesh>

      {/* Lotus Pond Stone Rim & Shimmering Reflective Water */}
      <mesh position={[-27.5, 0.04, 24.5]} receiveShadow>
        <boxGeometry args={[27.2, 0.08, 9.6]} />
        <meshStandardMaterial color="#8A7664" roughness={0.88} />
      </mesh>
      <mesh position={[-27.5, 0.06, 24.5]}>
        <boxGeometry args={[25.8, 0.08, 8.2]} />
        <meshStandardMaterial color="#275E63" roughness={0.1} metalness={0.35} />
      </mesh>

      {/* Notched Lotus Leaves & Multi-Petal Pink Blossoms */}
      {[
        [-38, 22.8],
        [-35, 26.2],
        [-32.5, 23.4],
        [-22, 22.6],
        [-19, 26.5],
        [-16.5, 23.8],
        [-37.5, 27.0],
        [-21.2, 26.8],
      ].map(([lx, lz], idx) => (
        <group
          key={`lotus-${idx}`}
          position={[lx ?? -35, 0.11, lz ?? 24]}
          rotation={[0, idx * 0.9, 0]}
        >
          <mesh geometry={lotusLeafGeom}>
            <meshStandardMaterial color="#3F7D5A" roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <coneGeometry args={[0.18, 0.22, 7]} />
            <meshStandardMaterial color={idx % 2 === 0 ? "#F48FB1" : "#FFCDD2"} />
          </mesh>
          <mesh position={[0, 0.13, 0]}>
            <coneGeometry args={[0.11, 0.18, 6]} />
            <meshStandardMaterial color="#F8BBD0" />
          </mesh>
        </group>
      ))}

      {/* Walkable Curved-Rail Timber Bridge across Lotus Pond (x ∈ [-29.5, -25.5]) */}
      <group position={[-27.5, 0.02, 24.5]}>
        <RigidBody type="fixed" colliders="cuboid" position={[0, 0.05, 0]}>
          <mesh receiveShadow>
            <boxGeometry args={[4.2, 0.1, 10.6]} />
            <meshStandardMaterial
              map={textures.woodPlank}
              bumpMap={textures.woodBump}
              bumpScale={0.03}
              roughness={0.75}
            />
          </mesh>
        </RigidBody>
        {[-2.0, 2.0].map((rx) => (
          <group key={`bridge-rail-${rx}`} position={[rx, 0.56, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.14, 0.08, 10.5]} />
              <meshStandardMaterial color="#C4512D" roughness={0.72} />
            </mesh>
            {[-4.8, -3.2, -1.6, 0, 1.6, 3.2, 4.8].map((rz) => (
              <group key={`post-${rz}`} position={[0, -0.25, rz]}>
                <mesh castShadow>
                  <boxGeometry args={[0.15, 0.65, 0.15]} />
                  <meshStandardMaterial color="#2E2019" />
                </mesh>
                <mesh position={[0, 0.36, 0]}>
                  <sphereGeometry args={[0.09, 8, 8]} />
                  <meshStandardMaterial color="#F2B441" />
                </mesh>
              </group>
            ))}
          </group>
        ))}
      </group>

      {/* East-West Old Quarter Asphalt Boulevard with PBR bump & crosswalks */}
      <mesh position={[0, 0.004, 12]} receiveShadow>
        <boxGeometry args={[108, 0.012, 7.6]} />
        <meshStandardMaterial
          map={textures.roadAsphalt}
          bumpMap={textures.roadBump}
          bumpScale={0.03}
          roughness={0.9}
        />
      </mesh>
      {[-28, 0, 24].map((cx) => (
        <group key={`crosswalk-${cx}`} position={[cx, 0.014, 12]}>
          {[-2.2, -1.1, 0, 1.1, 2.2].map((sx) => (
            <mesh key={`stripe-${sx}`} position={[sx, 0, 0]}>
              <boxGeometry args={[0.55, 0.006, 6.4]} />
              <meshStandardMaterial color="#FFF6E5" roughness={0.82} />
            </mesh>
          ))}
        </group>
      ))}

      {/* River Stone Quay Wall along z = 32 */}
      <mesh position={[0, -0.25, 32.15]} receiveShadow>
        <boxGeometry args={[108, 0.7, 0.5]} />
        <meshStandardMaterial color="#87736A" roughness={0.88} />
      </mesh>

      {/* Wooden Pier (Bến tàu gỗ) extending over river */}
      <RigidBody type="fixed" colliders="cuboid" position={[23, -0.1, 38]}>
        <mesh receiveShadow>
          <boxGeometry args={[18, 0.2, 13]} />
          <meshStandardMaterial
            map={textures.woodPlank}
            bumpMap={textures.woodBump}
            bumpScale={0.035}
            roughness={0.78}
          />
        </mesh>
      </RigidBody>
      {[14.5, 20, 26, 31.5].map((px) =>
        [33.5, 39, 44].map((pz) => (
          <mesh key={`piling-${px}-${pz}`} position={[px, -0.35, pz]} castShadow>
            <cylinderGeometry args={[0.22, 0.24, 1.6, 10]} />
            <meshStandardMaterial color="#3E2618" />
          </mesh>
        )),
      )}
      {[14.3, 31.7].map((px) =>
        [35.5, 41.5].map((pz) => (
          <group key={`moor-${px}-${pz}`} position={[px, 0.55, pz]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.16, 0.18, 1.1, 8]} />
              <meshStandardMaterial color="#2E2019" />
            </mesh>
            <Lantern position={[0, 0.85, 0]} color="#F2B441" />
          </group>
        )),
      )}

      {/* Reflective Sunset River Water + Golden Sun Shimmer */}
      <mesh position={[0, -0.65, 64]}>
        <boxGeometry args={[180, 0.2, 64]} />
        <meshStandardMaterial color="#2A5E6C" roughness={0.09} metalness={0.44} />
      </mesh>

      {/* Across-the-river silhouettes & blazing Sunset Sun */}
      {[-44, -24, -4, 16, 36, 54].map((hx, idx) => (
        <group key={`far-bank-${hx}`} position={[hx, 0, 82]}>
          <mesh position={[0, 3.2 + (idx % 3), 0]}>
            <boxGeometry args={[14, 6.4 + (idx % 3) * 2, 6]} />
            <meshStandardMaterial color={idx % 2 === 0 ? "#8A5638" : "#6F4838"} roughness={0.95} />
          </mesh>
          <mesh position={[0, 7.1 + (idx % 3) * 1.1, 0]}>
            <coneGeometry args={[6.2, 2.2, 4]} />
            <meshStandardMaterial color="#582F23" />
          </mesh>
        </group>
      ))}
      <mesh position={[-32, 18, 118]}>
        <sphereGeometry args={[8.5, 20, 20]} />
        <meshBasicMaterial color="#FFE099" fog={false} />
      </mesh>

      {/* Hanoi Goose-Neck Boulevard Street Lamps */}
      {[-44, -26, -12, 12, 28, 44].map((lx) => (
        <group key={`street-lamp-${lx}`}>
          <StreetLampPost position={[lx, 0, 7.7]} />
          <StreetLampPost position={[lx, 0, 16.3]} />
        </group>
      ))}
    </group>
  );
}

export function LakeParkAndPierProps({ textures }: SceneTexProps) {
  return (
    <group>
      <TamarindOrBanyanTree position={[-46.5, 0, 21.0]} scale={1.12} />
      <TamarindOrBanyanTree position={[-7.5, 0, 21.5]} scale={1.06} />
      <StoneParkBench position={[-38, 0, 18.0]} rotationY={0} />
      <StoneParkBench position={[-17, 0, 18.0]} rotationY={0} />
      <StoneParkBench position={[-39, 0, 30.8]} rotationY={Math.PI} />
      <StoneParkBench position={[-16, 0, 30.8]} rotationY={Math.PI} />

      {/* Thatched Roof Gazebo & Riverside Tea Kiosk (Chòi mái lá bến sông) matching [39, 0, 21.5] */}
      <group position={[39, 0, 21.5]}>
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.12, 1.8]} />
          <meshStandardMaterial
            map={textures.woodPlank}
            bumpMap={textures.woodBump}
            bumpScale={0.025}
            color="#6D4127"
          />
        </mesh>
        {/* Bamboo corner posts */}
        {[-1.6, 1.6].map((px) =>
          [-0.85, 0.85].map((pz) => (
            <mesh key={`pk-${px}-${pz}`} position={[px, 1.5, pz]} castShadow>
              <cylinderGeometry args={[0.06, 0.075, 2.2, 8]} />
              <meshStandardMaterial color="#6D4B2B" />
            </mesh>
          )),
        )}
        {/* Pitched Straw Thatch Roof */}
        <mesh position={[0, 2.65, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.8, 1.15, 4]} />
          <meshStandardMaterial map={textures.bambooWeave} color="#C9A263" roughness={0.95} />
        </mesh>
        <mesh position={[0, 2.02, 0]}>
          <sphereGeometry args={[0.12, 8, 8]} />
          <meshStandardMaterial color="#FFF6E5" emissive="#F2B441" emissiveIntensity={1.4} />
        </mesh>
      </group>

      <StoneParkBench position={[39, 0, 29.8]} rotationY={Math.PI} />
      <StoneParkBench position={[10.5, 0, 29.8]} rotationY={Math.PI} />
    </group>
  );
}
