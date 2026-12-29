"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";

export interface StandardMaterialSpec {
  readonly color?: string;
  readonly roughness?: number;
  readonly metalness?: number;
  readonly emissive?: string;
  readonly emissiveIntensity?: number;
  readonly transparent?: boolean;
  readonly opacity?: number;
  readonly map?: THREE.Texture | null;
  readonly bumpMap?: THREE.Texture | null;
  readonly bumpScale?: number;
  readonly roughnessMap?: THREE.Texture | null;
  readonly emissiveMap?: THREE.Texture | null;
  readonly side?: THREE.Side;
  readonly fog?: boolean;
}

export interface BasicMaterialSpec {
  readonly color?: string;
  readonly transparent?: boolean;
  readonly opacity?: number;
  readonly map?: THREE.Texture | null;
  readonly side?: THREE.Side;
  readonly fog?: boolean;
  readonly depthWrite?: boolean;
}

export interface MaterialCache {
  readonly getStandard: (spec: StandardMaterialSpec) => THREE.MeshStandardMaterial;
  readonly getBasic: (spec: BasicMaterialSpec) => THREE.MeshBasicMaterial;
  readonly dispose: () => void;
}

export interface GeometryCache {
  readonly getOrCreate: (key: string, factory: () => THREE.BufferGeometry) => THREE.BufferGeometry;
  readonly box: (width: number, height: number, depth: number) => THREE.BufferGeometry;
  readonly cylinder: (
    radiusTop: number,
    radiusBottom: number,
    height: number,
    radialSegments?: number,
    heightSegments?: number,
    openEnded?: boolean,
    thetaStart?: number,
    thetaLength?: number,
  ) => THREE.BufferGeometry;
  readonly sphere: (
    radius: number,
    widthSegments?: number,
    heightSegments?: number,
  ) => THREE.BufferGeometry;
  readonly cone: (radius: number, height: number, radialSegments?: number) => THREE.BufferGeometry;
  readonly capsule: (
    radius: number,
    length: number,
    capSegments?: number,
    radialSegments?: number,
  ) => THREE.BufferGeometry;
  readonly dodecahedron: (radius: number, detail?: number) => THREE.BufferGeometry;
  readonly ring: (
    innerRadius: number,
    outerRadius: number,
    thetaSegments?: number,
  ) => THREE.BufferGeometry;
  readonly dispose: () => void;
}

export function createMaterialCache(): MaterialCache {
  const standardMaterials = new Map<string, THREE.MeshStandardMaterial>();
  const basicMaterials = new Map<string, THREE.MeshBasicMaterial>();
  const textureIds = new WeakMap<THREE.Texture, number>();
  let nextTexId = 1;

  const getTexKey = (tex: THREE.Texture | null | undefined): number => {
    if (!tex) return 0;
    const existing = textureIds.get(tex);
    if (existing !== undefined) return existing;
    const id = nextTexId;
    nextTexId += 1;
    textureIds.set(tex, id);
    return id;
  };

  return {
    getStandard: (spec) => {
      const color = spec.color ?? "#ffffff";
      const roughness = spec.roughness ?? 1;
      const metalness = spec.metalness ?? 0;
      const emissive = spec.emissive ?? "#000000";
      const emissiveIntensity = spec.emissiveIntensity ?? 1;
      const transparent = spec.transparent ?? false;
      const opacity = spec.opacity ?? 1;
      const bumpScale = spec.bumpScale ?? 1;
      const side = spec.side ?? THREE.FrontSide;
      const fog = spec.fog ?? true;

      const key = [
        color,
        roughness,
        metalness,
        emissive,
        emissiveIntensity,
        transparent ? 1 : 0,
        opacity,
        getTexKey(spec.map),
        getTexKey(spec.bumpMap),
        bumpScale,
        getTexKey(spec.roughnessMap),
        getTexKey(spec.emissiveMap),
        side,
        fog ? 1 : 0,
      ].join("|");

      const cached = standardMaterials.get(key);
      if (cached) {
        return cached;
      }

      const material = new THREE.MeshStandardMaterial({
        color,
        roughness,
        metalness,
        emissive,
        emissiveIntensity,
        transparent,
        opacity,
        map: spec.map ?? null,
        bumpMap: spec.bumpMap ?? null,
        bumpScale,
        roughnessMap: spec.roughnessMap ?? null,
        emissiveMap: spec.emissiveMap ?? null,
        side,
        fog,
      });
      standardMaterials.set(key, material);
      return material;
    },

    getBasic: (spec) => {
      const color = spec.color ?? "#ffffff";
      const transparent = spec.transparent ?? false;
      const opacity = spec.opacity ?? 1;
      const side = spec.side ?? THREE.FrontSide;
      const fog = spec.fog ?? true;
      const depthWrite = spec.depthWrite ?? true;

      const key = [
        color,
        transparent ? 1 : 0,
        opacity,
        getTexKey(spec.map),
        side,
        fog ? 1 : 0,
        depthWrite ? 1 : 0,
      ].join("|");

      const cached = basicMaterials.get(key);
      if (cached) {
        return cached;
      }

      const material = new THREE.MeshBasicMaterial({
        color,
        transparent,
        opacity,
        map: spec.map ?? null,
        side,
        fog,
        depthWrite,
      });
      basicMaterials.set(key, material);
      return material;
    },

    dispose: () => {
      for (const material of standardMaterials.values()) {
        material.dispose();
      }
      standardMaterials.clear();
      for (const material of basicMaterials.values()) {
        material.dispose();
      }
      basicMaterials.clear();
    },
  };
}

export function createGeometryCache(): GeometryCache {
  const geometries = new Map<string, THREE.BufferGeometry>();

  const getOrCreate = (
    key: string,
    factory: () => THREE.BufferGeometry,
  ): THREE.BufferGeometry => {
    const existing = geometries.get(key);
    if (existing) {
      return existing;
    }
    const created = factory();
    geometries.set(key, created);
    return created;
  };

  return {
    getOrCreate,
    box: (width, height, depth) =>
      getOrCreate(`box:${width}:${height}:${depth}`, () => new THREE.BoxGeometry(width, height, depth)),
    cylinder: (
      radiusTop,
      radiusBottom,
      height,
      radialSegments = 12,
      heightSegments = 1,
      openEnded = false,
      thetaStart = 0,
      thetaLength = Math.PI * 2,
    ) =>
      getOrCreate(
        `cyl:${radiusTop}:${radiusBottom}:${height}:${radialSegments}:${heightSegments}:${openEnded ? 1 : 0}:${thetaStart}:${thetaLength}`,
        () =>
          new THREE.CylinderGeometry(
            radiusTop,
            radiusBottom,
            height,
            radialSegments,
            heightSegments,
            openEnded,
            thetaStart,
            thetaLength,
          ),
      ),
    sphere: (radius, widthSegments = 12, heightSegments = 10) =>
      getOrCreate(
        `sphere:${radius}:${widthSegments}:${heightSegments}`,
        () => new THREE.SphereGeometry(radius, widthSegments, heightSegments),
      ),
    cone: (radius, height, radialSegments = 8) =>
      getOrCreate(
        `cone:${radius}:${height}:${radialSegments}`,
        () => new THREE.ConeGeometry(radius, height, radialSegments),
      ),
    capsule: (radius, length, capSegments = 4, radialSegments = 8) =>
      getOrCreate(
        `capsule:${radius}:${length}:${capSegments}:${radialSegments}`,
        () => new THREE.CapsuleGeometry(radius, length, capSegments, radialSegments),
      ),
    dodecahedron: (radius, detail = 1) =>
      getOrCreate(
        `dodec:${radius}:${detail}`,
        () => new THREE.DodecahedronGeometry(radius, detail),
      ),
    ring: (innerRadius, outerRadius, thetaSegments = 16) =>
      getOrCreate(
        `ring:${innerRadius}:${outerRadius}:${thetaSegments}`,
        () => new THREE.RingGeometry(innerRadius, outerRadius, thetaSegments),
      ),
    dispose: () => {
      for (const geom of geometries.values()) {
        geom.dispose();
      }
      geometries.clear();
    },
  };
}

export interface SceneAssetsValue {
  readonly geometries: GeometryCache;
  readonly materials: MaterialCache;
}

const SceneAssetsContext = createContext<SceneAssetsValue | null>(null);

export function SceneAssetsProvider({ children }: { readonly children: ReactNode }) {
  const assets = useMemo<SceneAssetsValue>(() => {
    return {
      geometries: createGeometryCache(),
      materials: createMaterialCache(),
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.materials.dispose();
      assets.geometries.dispose();
    };
  }, [assets]);

  return <SceneAssetsContext.Provider value={assets}>{children}</SceneAssetsContext.Provider>;
}

export function useSceneAssets(): SceneAssetsValue {
  const ctx = useContext(SceneAssetsContext);
  if (!ctx) {
    throw new Error("useSceneAssets must be called inside <SceneAssetsProvider>");
  }
  return ctx;
}
