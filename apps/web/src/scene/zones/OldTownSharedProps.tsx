"use client";

import { useMemo } from "react";
import type { CafeTextureSet } from "@/scene/proceduralTextures";

export interface SceneTexProps {
  readonly textures: CafeTextureSet;
}

export function Lantern({
  position,
  color,
}: {
  position: [number, number, number];
  color: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.26, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.34, 6]} />
        <meshStandardMaterial color="#2E2019" />
      </mesh>
      <mesh castShadow>
        <sphereGeometry args={[0.21, 12, 10]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.95}
          roughness={0.38}
        />
      </mesh>
      <mesh position={[0, 0.19, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.045, 10]} />
        <meshStandardMaterial color="#2E2019" />
      </mesh>
      <mesh position={[0, -0.19, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.045, 10]} />
        <meshStandardMaterial color="#2E2019" />
      </mesh>
      {/* Crimson bottom tassel */}
      <mesh position={[0, -0.3, 0]}>
        <coneGeometry args={[0.035, 0.16, 6]} />
        <meshStandardMaterial color="#C4512D" />
      </mesh>
    </group>
  );
}

export function PottedPlant({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.29, 0.21, 0.48, 12]} />
        <meshStandardMaterial color="#B54B2B" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.46, 0]} castShadow>
        <cylinderGeometry args={[0.31, 0.29, 0.07, 12]} />
        <meshStandardMaterial color="#9E3E22" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.68, 0]} castShadow>
        <dodecahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color="#3F7D5A" roughness={0.82} />
      </mesh>
      <mesh position={[0.16, 0.84, 0.1]} castShadow>
        <dodecahedronGeometry args={[0.24, 1]} />
        <meshStandardMaterial color="#4E8F6A" roughness={0.8} />
      </mesh>
      <mesh position={[-0.14, 0.78, -0.12]} castShadow>
        <dodecahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial color="#356D4D" roughness={0.84} />
      </mesh>
      {/* Bougainvillea flowers */}
      {[
        [0.24, 0.92, 0.14],
        [-0.18, 0.9, -0.05],
        [0.04, 1.02, -0.12],
      ].map(([fx, fy, fz], idx) => (
        <mesh key={`fl-${idx}`} position={[fx ?? 0, fy ?? 0, fz ?? 0]}>
          <sphereGeometry args={[0.06, 6, 6]} />
          <meshStandardMaterial color="#E65A7D" />
        </mesh>
      ))}
    </group>
  );
}

export function TamarindOrBanyanTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh position={[0, 0.16, 0]} receiveShadow>
        <cylinderGeometry args={[0.98, 1.08, 0.32, 12]} />
        <meshStandardMaterial color="#7C685D" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.31, 0.52, 3.1, 10]} />
        <meshStandardMaterial color="#4E3524" roughness={0.95} />
      </mesh>
      <mesh position={[-0.65, 2.95, 0.22]} rotation={[0, 0, 0.5]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 1.5, 8]} />
        <meshStandardMaterial color="#4E3524" roughness={0.95} />
      </mesh>
      <mesh position={[0.65, 3.1, -0.18]} rotation={[0, 0, -0.45]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 1.4, 8]} />
        <meshStandardMaterial color="#4E3524" roughness={0.95} />
      </mesh>
      <mesh position={[0, 4.2, 0]} castShadow>
        <dodecahedronGeometry args={[2.35, 1]} />
        <meshStandardMaterial color="#3F7D5A" roughness={0.84} />
      </mesh>
      <mesh position={[-1.55, 3.75, 0.65]} castShadow>
        <dodecahedronGeometry args={[1.5, 1]} />
        <meshStandardMaterial color="#4C8D67" roughness={0.84} />
      </mesh>
      <mesh position={[1.55, 3.88, -0.55]} castShadow>
        <dodecahedronGeometry args={[1.55, 1]} />
        <meshStandardMaterial color="#387050" roughness={0.85} />
      </mesh>
      {/* Hanging tamarind pods */}
      {[-1.1, -0.35, 0.55, 1.25].map((px, idx) => (
        <mesh key={`pod-${idx}`} position={[px, 2.85 + (idx % 2) * 0.2, (idx - 1.5) * 0.35]}>
          <capsuleGeometry args={[0.04, 0.24, 3, 6]} />
          <meshStandardMaterial color="#7A4C2C" roughness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export function StreetLampPost({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.22, 0.44, 10]} />
        <meshStandardMaterial color="#25201D" roughness={0.65} metalness={0.35} />
      </mesh>
      <mesh position={[0, 2.15, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.1, 4.1, 8]} />
        <meshStandardMaterial color="#2B2522" roughness={0.65} metalness={0.35} />
      </mesh>
      {/* Goose-neck arm */}
      <mesh position={[0, 4.15, 0.26]} rotation={[0.55, 0, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.05, 0.65, 8]} />
        <meshStandardMaterial color="#2B2522" metalness={0.35} />
      </mesh>
      <mesh position={[0, 4.35, 0.5]}>
        <coneGeometry args={[0.24, 0.14, 10]} />
        <meshStandardMaterial color="#2E2019" metalness={0.3} />
      </mesh>
      <mesh position={[0, 4.24, 0.5]}>
        <sphereGeometry args={[0.14, 10, 8]} />
        <meshStandardMaterial color="#FFF6E5" emissive="#F2B441" emissiveIntensity={1.35} />
      </mesh>
    </group>
  );
}

export function StoneParkBench({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.76, 0.09, 0.58]} />
        <meshStandardMaterial color="#D5C6B2" roughness={0.84} />
      </mesh>
      <mesh position={[0, 0.74, -0.22]} rotation={[-0.14, 0, 0]} castShadow>
        <boxGeometry args={[1.76, 0.36, 0.08]} />
        <meshStandardMaterial color="#C6B49D" roughness={0.84} />
      </mesh>
      <mesh position={[-0.64, 0.22, 0]} castShadow>
        <boxGeometry args={[0.16, 0.44, 0.48]} />
        <meshStandardMaterial color="#87736A" />
      </mesh>
      <mesh position={[0.64, 0.22, 0]} castShadow>
        <boxGeometry args={[0.16, 0.44, 0.48]} />
        <meshStandardMaterial color="#87736A" />
      </mesh>
    </group>
  );
}

export function DetailedMotorbike({
  position,
  rotationY,
  bodyColor,
}: {
  position: [number, number, number];
  rotationY: number;
  bodyColor: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Spoked Wheels & Metal Hubs */}
      {[0.5, -0.52].map((wz, idx) => (
        <group key={`wh-${idx}`} position={[0, 0.25, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.25, 0.25, 0.1, 14]} />
            <meshStandardMaterial color="#1F1A18" roughness={0.88} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.15, 0.15, 0.11, 12]} />
            <meshStandardMaterial color="#B8BEC4" metalness={0.7} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Main underbone frame & side fairing */}
      <mesh position={[0, 0.46, 0.06]} castShadow>
        <boxGeometry args={[0.32, 0.26, 1.05]} />
        <meshStandardMaterial color={bodyColor} roughness={0.38} metalness={0.12} />
      </mesh>
      {/* Front curved leg shield (yếm xe Wave/Dream) */}
      <mesh position={[0, 0.62, -0.34]} rotation={[0.32, 0, 0]} castShadow>
        <boxGeometry args={[0.42, 0.56, 0.12]} />
        <meshStandardMaterial color="#F7EFE1" roughness={0.42} />
      </mesh>
      {/* Front mudguard */}
      <mesh position={[0, 0.48, -0.54]} rotation={[-0.25, 0, 0]} castShadow>
        <boxGeometry args={[0.16, 0.06, 0.36]} />
        <meshStandardMaterial color={bodyColor} roughness={0.38} />
      </mesh>
      {/* Leather seat sloped forward */}
      <mesh position={[0, 0.66, 0.22]} rotation={[-0.08, 0, 0]} castShadow>
        <boxGeometry args={[0.28, 0.11, 0.6]} />
        <meshStandardMaterial color="#2A201B" roughness={0.8} />
      </mesh>
      {/* Steering stem & handlebar */}
      <mesh position={[0, 0.78, -0.44]} rotation={[0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.2, 0.54, 0.16]} />
        <meshStandardMaterial color={bodyColor} roughness={0.38} />
      </mesh>
      <mesh position={[0, 1.01, -0.45]} castShadow>
        <boxGeometry args={[0.58, 0.07, 0.09]} />
        <meshStandardMaterial color="#2E2019" />
      </mesh>
      {/* Twin side mirrors */}
      {[-0.26, 0.26].map((mx) => (
        <group key={`mirror-${mx}`} position={[mx, 1.12, -0.45]}>
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.12, 6]} />
            <meshStandardMaterial color="#C8CDD2" metalness={0.8} />
          </mesh>
          <mesh position={[mx * 0.1, 0.03, 0]}>
            <boxGeometry args={[0.09, 0.06, 0.03]} />
            <meshStandardMaterial color="#2E2019" />
          </mesh>
        </group>
      ))}
      {/* Chrome exhaust muffler */}
      <mesh position={[0.18, 0.3, 0.28]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.04, 0.045, 0.72, 8]} />
        <meshStandardMaterial color="#B5BCC2" metalness={0.78} roughness={0.32} />
      </mesh>
      {/* Headlight & License plate */}
      <mesh position={[0, 0.94, -0.54]}>
        <boxGeometry args={[0.18, 0.12, 0.05]} />
        <meshStandardMaterial color="#FFF6E5" emissive="#F2B441" emissiveIntensity={0.65} />
      </mesh>
      <mesh position={[0, 0.44, 0.66]} rotation={[-0.3, 0, 0]}>
        <boxGeometry args={[0.16, 0.12, 0.02]} />
        <meshStandardMaterial color="#FFF6E5" />
      </mesh>
    </group>
  );
}

export function IcedCoffeeGlass({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Condensed milk base */}
      <mesh position={[0, 0.026, 0]}>
        <cylinderGeometry args={[0.036, 0.032, 0.045, 10]} />
        <meshStandardMaterial color="#FFF6E5" roughness={0.3} />
      </mesh>
      {/* Iced coffee body */}
      <mesh position={[0, 0.088, 0]} castShadow>
        <cylinderGeometry args={[0.046, 0.036, 0.12, 10]} />
        <meshStandardMaterial color="#6F4321" roughness={0.22} />
      </mesh>
      {/* Ice cubes */}
      <mesh position={[0.01, 0.148, 0]} rotation={[0.2, 0.4, 0.1]}>
        <boxGeometry args={[0.032, 0.026, 0.03]} />
        <meshStandardMaterial color="#EEF7FA" transparent opacity={0.78} roughness={0.12} />
      </mesh>
      {/* Drinking straw */}
      <mesh position={[0.018, 0.18, 0]} rotation={[0, 0, -0.26]}>
        <cylinderGeometry args={[0.0055, 0.0055, 0.13, 6]} />
        <meshStandardMaterial color="#E64A33" />
      </mesh>
    </group>
  );
}

export function DetailedShophouseRow({
  xStart,
  zCenter,
  wallColors,
  textures,
}: {
  xStart: number;
  zCenter: number;
  wallColors: readonly [string, string, string];
  textures: CafeTextureSet;
}) {
  const railingBars = useMemo(() => [-4.2, -3.5, -2.8, -2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1, 2.8, 3.5, 4.2], []);

  return (
    <group>
      {wallColors.map((wallColor, idx) => {
        const cx = xStart + idx * 12;
        return (
          <group key={`house-${xStart}-${idx}`} position={[cx, 0, zCenter]}>
            {/* Stone curb step at threshold */}
            <mesh position={[0, 0.08, 2.35]} receiveShadow>
              <boxGeometry args={[11.8, 0.16, 0.6]} />
              <meshStandardMaterial color="#9A8876" roughness={0.88} />
            </mesh>

            {/* Main 2-story building body with weathered brick/plaster bumpMap */}
            <mesh position={[0, 3.65, 0]} castShadow receiveShadow>
              <boxGeometry args={[11.75, 7.3, 4.2]} />
              <meshStandardMaterial
                map={textures.ochreWall}
                bumpMap={textures.wallBump}
                bumpScale={0.045}
                color={wallColor}
                roughness={0.88}
              />
            </mesh>

            {/* Structural masonry pilasters & cornice molding */}
            {[-5.65, -2.6, 2.6, 5.65].map((px) => (
              <mesh key={`pil-${px}`} position={[px, 3.6, 2.14]} castShadow>
                <boxGeometry args={[0.38, 7.2, 0.16]} />
                <meshStandardMaterial color="#C89248" roughness={0.85} />
              </mesh>
            ))}
            <mesh position={[0, 7.12, 2.18]}>
              <boxGeometry args={[12.0, 0.24, 0.24]} />
              <meshStandardMaterial color="#B57E38" />
            </mesh>

            {/* Pitched terracotta tiled upper roof */}
            <mesh position={[0, 7.65, 0.35]} rotation={[0.32, 0, 0]} castShadow>
              <boxGeometry args={[12.2, 0.34, 5.2]} />
              <meshStandardMaterial
                map={textures.terracottaRoof}
                bumpMap={textures.roofBump}
                bumpScale={0.06}
                roughness={0.78}
              />
            </mesh>

            {/* Ground-floor corrugated tin veranda canopy with timber brackets */}
            <mesh position={[0, 3.22, 2.95]} rotation={[0.2, 0, 0]} castShadow>
              <boxGeometry args={[11.8, 0.12, 2.55]} />
              <meshStandardMaterial
                map={textures.corrugatedTin}
                bumpMap={textures.tinBump}
                bumpScale={0.04}
                roughness={0.72}
              />
            </mesh>
            {[-4.8, -1.6, 1.6, 4.8].map((bx) => (
              <mesh key={`brace-${bx}`} position={[bx, 2.8, 2.6]} rotation={[0.72, 0, 0]}>
                <boxGeometry args={[0.1, 0.1, 1.25]} />
                <meshStandardMaterial color="#4E3524" />
              </mesh>
            ))}

            {/* 2nd floor recessed balcony + wrought-iron balusters */}
            <mesh position={[0, 3.78, 2.58]} castShadow>
              <boxGeometry args={[9.4, 0.16, 0.95]} />
              <meshStandardMaterial color="#5B3725" />
            </mesh>
            <mesh position={[0, 4.55, 3.02]}>
              <boxGeometry args={[9.4, 0.06, 0.06]} />
              <meshStandardMaterial color="#231B18" />
            </mesh>
            {railingBars.map((rx) => (
              <mesh key={`bar-${rx}`} position={[rx, 4.2, 3.02]}>
                <boxGeometry args={[0.04, 0.72, 0.04]} />
                <meshStandardMaterial color="#231B18" />
              </mesh>
            ))}

            {/* AC condenser unit mounted next to balcony */}
            <mesh position={[4.8, 4.85, 2.28]} castShadow>
              <boxGeometry args={[0.72, 0.52, 0.34]} />
              <meshStandardMaterial color="#D8D4CC" roughness={0.65} />
            </mesh>

            {/* Vertical rain drainpipe */}
            <mesh position={[-5.75, 3.6, 2.22]}>
              <cylinderGeometry args={[0.06, 0.06, 7.1, 8]} />
              <meshStandardMaterial color="#87949E" roughness={0.5} />
            </mesh>

            {/* Second-floor shutter windows with glowing interior panes */}
            {[-3.2, 0, 3.2].map((wx) => (
              <group key={`up-${wx}`} position={[wx, 5.45, 2.13]}>
                <mesh>
                  <boxGeometry args={[1.45, 1.85, 0.14]} />
                  <meshStandardMaterial color="#3F7D5A" roughness={0.8} />
                </mesh>
                <mesh position={[0, 0, 0.06]}>
                  <boxGeometry args={[1.08, 1.48, 0.06]} />
                  <meshStandardMaterial
                    map={textures.windowGlow}
                    emissiveMap={textures.windowGlow}
                    emissive="#F2B441"
                    emissiveIntensity={0.65}
                  />
                </mesh>
                {/* Open side shutter wings */}
                <mesh position={[-0.9, 0, 0.12]} rotation={[0, 0.25, 0]}>
                  <boxGeometry args={[0.42, 1.78, 0.06]} />
                  <meshStandardMaterial color="#2E5E42" />
                </mesh>
                <mesh position={[0.9, 0, 0.12]} rotation={[0, -0.25, 0]}>
                  <boxGeometry args={[0.42, 1.78, 0.06]} />
                  <meshStandardMaterial color="#2E5E42" />
                </mesh>
              </group>
            ))}

            {/* Ground floor wooden archway & warm illuminated storefront */}
            <mesh position={[0, 1.45, 2.12]}>
              <boxGeometry args={[3.4, 2.8, 0.14]} />
              <meshStandardMaterial color="#3D2418" />
            </mesh>
            <mesh position={[0, 1.42, 2.18]}>
              <boxGeometry args={[2.7, 2.45, 0.06]} />
              <meshStandardMaterial
                map={textures.windowGlow}
                emissiveMap={textures.windowGlow}
                emissive="#F2B441"
                emissiveIntensity={0.78}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
