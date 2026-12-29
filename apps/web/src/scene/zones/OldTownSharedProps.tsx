"use client";

import { useMemo } from "react";
import { useSceneAssets } from "@/scene/SceneAssetsContext";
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
  const { geometries, materials } = useSceneAssets();
  const cordGeom = useMemo(() => geometries.cylinder(0.012, 0.012, 0.34, 6), [geometries]);
  const globeGeom = useMemo(() => geometries.sphere(0.21, 12, 10), [geometries]);
  const capGeom = useMemo(() => geometries.cylinder(0.09, 0.09, 0.045, 10), [geometries]);
  const tasselGeom = useMemo(() => geometries.cone(0.035, 0.16, 6), [geometries]);

  const darkMat = useMemo(() => materials.getStandard({ color: "#2E2019" }), [materials]);
  const globeMat = useMemo(
    () =>
      materials.getStandard({
        color,
        emissive: color,
        emissiveIntensity: 0.95,
        roughness: 0.38,
      }),
    [materials, color],
  );
  const tasselMat = useMemo(() => materials.getStandard({ color: "#C4512D" }), [materials]);

  return (
    <group position={position}>
      <mesh position={[0, 0.26, 0]} geometry={cordGeom} material={darkMat} />
      <mesh geometry={globeGeom} material={globeMat} castShadow />
      <mesh position={[0, 0.19, 0]} geometry={capGeom} material={darkMat} />
      <mesh position={[0, -0.19, 0]} geometry={capGeom} material={darkMat} />
      <mesh position={[0, -0.3, 0]} geometry={tasselGeom} material={tasselMat} />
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
  const { geometries, materials } = useSceneAssets();

  const g = useMemo(
    () => ({
      tire: geometries.cylinder(0.25, 0.25, 0.1, 14),
      hub: geometries.cylinder(0.15, 0.15, 0.11, 12),
      frame: geometries.box(0.32, 0.26, 1.05),
      shield: geometries.box(0.42, 0.56, 0.12),
      fender: geometries.box(0.16, 0.06, 0.36),
      seat: geometries.box(0.28, 0.11, 0.6),
      stem: geometries.box(0.2, 0.54, 0.16),
      bar: geometries.box(0.58, 0.07, 0.09),
      mirrorStem: geometries.cylinder(0.01, 0.01, 0.12, 6),
      mirrorFace: geometries.box(0.09, 0.06, 0.03),
      exhaust: geometries.cylinder(0.04, 0.045, 0.72, 8),
      headlight: geometries.box(0.18, 0.12, 0.05),
      plate: geometries.box(0.16, 0.12, 0.02),
    }),
    [geometries],
  );

  const m = useMemo(
    () => ({
      tire: materials.getStandard({ color: "#1F1A18", roughness: 0.88 }),
      hub: materials.getStandard({ color: "#B8BEC4", metalness: 0.7, roughness: 0.35 }),
      body: materials.getStandard({ color: bodyColor, roughness: 0.38, metalness: 0.12 }),
      bodyPlain: materials.getStandard({ color: bodyColor, roughness: 0.38 }),
      shield: materials.getStandard({ color: "#F7EFE1", roughness: 0.42 }),
      seat: materials.getStandard({ color: "#2A201B", roughness: 0.8 }),
      dark: materials.getStandard({ color: "#2E2019" }),
      mirrorStem: materials.getStandard({ color: "#C8CDD2", metalness: 0.8 }),
      exhaust: materials.getStandard({ color: "#B5BCC2", metalness: 0.78, roughness: 0.32 }),
      headlight: materials.getStandard({
        color: "#FFF6E5",
        emissive: "#F2B441",
        emissiveIntensity: 0.65,
      }),
      plate: materials.getStandard({ color: "#FFF6E5" }),
    }),
    [materials, bodyColor],
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[0.5, -0.52].map((wz, idx) => (
        <group key={`wh-${idx}`} position={[0, 0.25, wz]}>
          <mesh rotation={[0, 0, Math.PI / 2]} geometry={g.tire} material={m.tire} castShadow />
          <mesh rotation={[0, 0, Math.PI / 2]} geometry={g.hub} material={m.hub} />
        </group>
      ))}
      <mesh position={[0, 0.46, 0.06]} geometry={g.frame} material={m.body} castShadow />
      <mesh
        position={[0, 0.62, -0.34]}
        rotation={[0.32, 0, 0]}
        geometry={g.shield}
        material={m.shield}
        castShadow
      />
      <mesh
        position={[0, 0.48, -0.54]}
        rotation={[-0.25, 0, 0]}
        geometry={g.fender}
        material={m.bodyPlain}
        castShadow
      />
      <mesh
        position={[0, 0.66, 0.22]}
        rotation={[-0.08, 0, 0]}
        geometry={g.seat}
        material={m.seat}
        castShadow
      />
      <mesh
        position={[0, 0.78, -0.44]}
        rotation={[0.22, 0, 0]}
        geometry={g.stem}
        material={m.bodyPlain}
        castShadow
      />
      <mesh position={[0, 1.01, -0.45]} geometry={g.bar} material={m.dark} castShadow />
      {[-0.26, 0.26].map((mx) => (
        <group key={`mirror-${mx}`} position={[mx, 1.12, -0.45]}>
          <mesh position={[0, -0.05, 0]} geometry={g.mirrorStem} material={m.mirrorStem} />
          <mesh position={[mx * 0.1, 0.03, 0]} geometry={g.mirrorFace} material={m.dark} />
        </group>
      ))}
      <mesh
        position={[0.18, 0.3, 0.28]}
        rotation={[0, 0, Math.PI / 2]}
        geometry={g.exhaust}
        material={m.exhaust}
        castShadow
      />
      <mesh position={[0, 0.94, -0.54]} geometry={g.headlight} material={m.headlight} />
      <mesh
        position={[0, 0.44, 0.66]}
        rotation={[-0.3, 0, 0]}
        geometry={g.plate}
        material={m.plate}
      />
    </group>
  );
}

export function IcedCoffeeGlass({ position }: { position: [number, number, number] }) {
  const { geometries, materials } = useSceneAssets();

  const g = useMemo(
    () => ({
      milk: geometries.cylinder(0.036, 0.032, 0.045, 10),
      coffee: geometries.cylinder(0.046, 0.036, 0.12, 10),
      ice: geometries.box(0.032, 0.026, 0.03),
      straw: geometries.cylinder(0.0055, 0.0055, 0.13, 6),
    }),
    [geometries],
  );

  const m = useMemo(
    () => ({
      milk: materials.getStandard({ color: "#FFF6E5", roughness: 0.3 }),
      coffee: materials.getStandard({ color: "#6F4321", roughness: 0.22 }),
      ice: materials.getStandard({
        color: "#EEF7FA",
        transparent: true,
        opacity: 0.78,
        roughness: 0.12,
      }),
      straw: materials.getStandard({ color: "#E64A33" }),
    }),
    [materials],
  );

  return (
    <group position={position}>
      <mesh position={[0, 0.026, 0]} geometry={g.milk} material={m.milk} />
      <mesh position={[0, 0.088, 0]} geometry={g.coffee} material={m.coffee} castShadow />
      <mesh position={[0.01, 0.148, 0]} rotation={[0.2, 0.4, 0.1]} geometry={g.ice} material={m.ice} />
      <mesh position={[0.018, 0.18, 0]} rotation={[0, 0, -0.26]} geometry={g.straw} material={m.straw} />
    </group>
  );
}
