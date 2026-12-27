"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MARKET_STALLS } from "@/scene/cafeLayout";
import {
  DetailedShophouseRow,
  Lantern,
  PottedPlant,
  type SceneTexProps,
} from "@/scene/zones/OldTownSharedProps";

const FRUIT_PALETTE = [
  "#F2B441", // Mango
  "#E87A24", // Mandarin / Orange
  "#3F7D5A", // Watermelon / Lime
  "#C4512D", // Dragonfruit / Tomato
] as const;

export function MainCrossroadsLandmarks({ textures }: SceneTexProps) {
  return (
    <group>
      {/* Central Stone Mosaic Medallion */}
      <mesh position={[0, 0.008, 1.5]} receiveShadow>
        <cylinderGeometry args={[6.4, 6.4, 0.014, 28]} />
        <meshStandardMaterial color="#C89E70" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.013, 1.5]} receiveShadow>
        <cylinderGeometry args={[4.4, 4.4, 0.014, 28]} />
        <meshStandardMaterial color="#DFBD90" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.016, 1.5]} receiveShadow>
        <cylinderGeometry args={[1.5, 1.5, 0.014, 16]} />
        <meshStandardMaterial color="#A85C3A" roughness={0.82} />
      </mesh>

      {/* Carved Wooden Directional Signpost Tower */}
      <group position={[0, 0, -6.2]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.44, 0.28, 10]} />
          <meshStandardMaterial color="#87736A" roughness={0.88} />
        </mesh>
        <mesh position={[0, 1.65, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.18, 3.1, 10]} />
          <meshStandardMaterial
            map={textures.woodPlank}
            bumpMap={textures.woodBump}
            bumpScale={0.03}
            color="#5B3725"
            roughness={0.85}
          />
        </mesh>
        {/* Main Vietnamese Information Plaque */}
        <mesh position={[0, 2.25, 0.1]} castShadow>
          <boxGeometry args={[2.16, 1.36, 0.14]} />
          <meshStandardMaterial map={textures.signpostBoard} />
        </mesh>
        {/* Sculpted Pointing Wooden Arrow Blades */}
        {[
          { y: 3.1, x: -0.68, rotY: 0.15, color: "#F2B441" },
          { y: 2.86, x: 0.68, rotY: -0.15, color: "#C4512D" },
          { y: 3.34, x: 0.0, rotY: Math.PI / 2, color: "#3F7D5A" },
        ].map((arrow, idx) => (
          <group
            key={`arr-${idx}`}
            position={[arrow.x, arrow.y, 0]}
            rotation={[0, arrow.rotY, 0]}
          >
            <mesh castShadow>
              <boxGeometry args={[1.25, 0.22, 0.09]} />
              <meshStandardMaterial color={arrow.color} roughness={0.7} />
            </mesh>
            <mesh
              position={[arrow.x < 0 ? -0.72 : 0.72, 0, 0]}
              rotation={[0, 0, arrow.x < 0 ? Math.PI / 2 : -Math.PI / 2]}
              castShadow
            >
              <coneGeometry args={[0.16, 0.24, 4]} />
              <meshStandardMaterial color={arrow.color} roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Bougainvillea Planters framing the Crossroads */}
      {[
        [-12.5, -6.5],
        [12.5, -6.5],
        [-12.5, 6.8],
        [12.5, 6.8],
      ].map(([px, pz], idx) => (
        <PottedPlant key={`cr-plant-${idx}`} position={[px ?? 0, 0, pz ?? 0]} />
      ))}
    </group>
  );
}

export function MarketStreetZone({ textures }: SceneTexProps) {
  const fruitRef = useRef<THREE.InstancedMesh | null>(null);
  const fruitGeom = useMemo(() => new THREE.SphereGeometry(0.11, 8, 6), []);
  const fruitMat = useMemo(
    () => new THREE.MeshStandardMaterial({ roughness: 0.55 }),
    [],
  );

  // 10 stalls * 12 fruits piled in bamboo baskets = 120 fruits in 1 draw call
  const totalFruits = MARKET_STALLS.length * 12;

  useEffect(() => {
    return () => {
      fruitGeom.dispose();
      fruitMat.dispose();
    };
  }, [fruitGeom, fruitMat]);

  useLayoutEffect(() => {
    const mesh = fruitRef.current;
    if (!mesh) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    let idx = 0;

    MARKET_STALLS.forEach((stall, stallIdx) => {
      const cosR = Math.cos(stall.rotationY);
      const sinR = Math.sin(stall.rotationY);

      for (let f = 0; f < 12; f += 1) {
        const trayIdx = Math.floor(f / 4);
        const localTrayX = (trayIdx - 1) * 1.05;
        const localFruitX = localTrayX + ((f % 2) - 0.5) * 0.16;
        const localFruitZ = (Math.floor((f % 4) / 2) - 0.5) * 0.16 + 0.08;
        const localFruitY = 1.06 + (f % 3) * 0.05;

        const worldX = stall.x + localFruitX * cosR + localFruitZ * sinR;
        const worldZ = stall.z - localFruitX * sinR + localFruitZ * cosR;

        dummy.position.set(worldX, localFruitY, worldZ);
        const scale = 0.85 + ((stallIdx + f) % 3) * 0.14;
        dummy.scale.set(scale, scale * 0.9, scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);

        const hex = FRUIT_PALETTE[(stallIdx + trayIdx) % FRUIT_PALETTE.length] ?? "#F2B441";
        color.set(hex);
        mesh.setColorAt(idx, color);
        idx += 1;
      }
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, []);

  // Catenary lantern garland spanning across market aisle
  const marketGarlandPoints = useMemo(() => {
    const lanterns: Array<{ pos: [number, number, number]; color: string }> = [];
    for (const rowZ of [-28, -22, -13]) {
      for (let i = 0; i <= 6; i += 1) {
        const t = i / 6;
        const lx = 19 + t * 28;
        const sag = Math.sin(t * Math.PI) * 1.25;
        lanterns.push({
          pos: [lx, 5.2 - sag, rowZ],
          color: i % 2 === 0 ? "#F2B441" : "#E05A34",
        });
      }
    }
    return lanterns;
  }, []);

  return (
    <group>
      {/* 3 Old Quarter Market Shophouses */}
      <DetailedShophouseRow
        xStart={22}
        zCenter={-42.5}
        wallColors={["#DFAD5B", "#CF8846", "#E6B966"]}
        textures={textures}
      />

      {/* Illuminated Market Banner */}
      <mesh position={[34, 4.18, -39.55]} castShadow>
        <boxGeometry args={[5.5, 1.55, 0.16]} />
        <meshStandardMaterial
          map={textures.marketSign}
          emissiveMap={textures.marketSign}
          emissive="#FFD89E"
          emissiveIntensity={0.32}
        />
      </mesh>

      {/* Overhead Festive Lantern Garland */}
      {marketGarlandPoints.map((l, idx) => (
        <Lantern key={`mg-${idx}`} position={l.pos} color={l.color} />
      ))}

      {/* Instanced 3D Fruit & Vegetable Piles across all 10 Market Stalls */}
      <instancedMesh
        ref={fruitRef}
        args={[fruitGeom, fruitMat, totalFruits]}
        frustumCulled={false}
        castShadow
      />

      {/* 10 Richly Dressed Vietnamese Market Stalls */}
      {MARKET_STALLS.map((stall, idx) => (
        <group
          key={stall.id}
          position={[stall.x, 0, stall.z]}
          rotation={[0, stall.rotationY, 0]}
        >
          {/* Wooden display counter + slatted bottom shelf */}
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.8, 0.96, 1.6]} />
            <meshStandardMaterial
              map={textures.woodPlank}
              bumpMap={textures.woodBump}
              bumpScale={0.025}
              color="#7C4D30"
              roughness={0.82}
            />
          </mesh>

          {/* Bamboo canopy poles */}
          {[-1.78, 1.78].map((px) =>
            [-0.72, 0.72].map((pz) => (
              <mesh key={`sp-${px}-${pz}`} position={[px, 1.45, pz]}>
                <cylinderGeometry args={[0.045, 0.055, 1.95, 8]} />
                <meshStandardMaterial color="#8B633A" roughness={0.85} />
              </mesh>
            )),
          )}

          {/* Striped Waterproof Awning Canopy */}
          <mesh position={[0, 2.38, 0.16]} rotation={[0.2, 0, 0]} castShadow>
            <boxGeometry args={[4.25, 0.12, 2.45]} />
            <meshStandardMaterial
              map={textures.stripedAwning}
              color={stall.awningColor}
              roughness={0.68}
            />
          </mesh>

          {/* 3 Woven Bamboo Trays (Mẹt tre) */}
          {[-1.05, 0, 1.05].map((tx) => (
            <mesh key={`tray-${tx}`} position={[tx, 0.99, 0.08]} castShadow>
              <cylinderGeometry args={[0.42, 0.34, 0.1, 12]} />
              <meshStandardMaterial map={textures.bambooWeave} roughness={0.86} />
            </mesh>
          ))}

          {/* Ceramic Pickled/Spice Jars (Chum sành) beside stall */}
          <mesh position={[-1.55, 0.25, 0.98]} castShadow>
            <cylinderGeometry args={[0.22, 0.16, 0.5, 10]} />
            <meshStandardMaterial color="#6D3723" roughness={0.28} />
          </mesh>

          {/* Stacked Nón Lá / Merchandise Hanging Display on alternating stalls */}
          {idx % 2 === 0 ? (
            <group position={[1.76, 1.85, 0.55]}>
              {[0, -0.22].map((hy, hIdx) => (
                <mesh key={`hat-${hIdx}`} position={[0, hy, 0]} rotation={[0.35, 0, 0]} castShadow>
                  <coneGeometry args={[0.28, 0.16, 12]} />
                  <meshStandardMaterial color="#E7C88B" roughness={0.78} />
                </mesh>
              ))}
            </group>
          ) : null}

          <Lantern
            position={[0, 2.02, 1.05]}
            color={idx % 2 === 0 ? "#F2B441" : "#FF9650"}
          />
        </group>
      ))}
    </group>
  );
}
