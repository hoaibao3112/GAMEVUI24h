"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import {
  createGeometryCache,
  createMaterialCache,
  type GeometryCache,
  type MaterialCache,
} from "@/scene/SceneAssetsContext";
import { createHumanTextureBundle, type HumanTextureBundle } from "@/scene/humanoid/faceTextures";
import {
  createHumanoidGeometryPool,
  type HumanoidGeometryPool,
} from "@/scene/humanoid/humanoidGeometry";

export interface HumanAssetsValue {
  readonly geometries: HumanoidGeometryPool;
  readonly extraGeometries: GeometryCache;
  readonly textures: HumanTextureBundle;
  readonly materials: MaterialCache;
}

const HumanAssetsContext = createContext<HumanAssetsValue | null>(null);

export function HumanAssetsProvider({ children }: { readonly children: ReactNode }) {
  const assets = useMemo<HumanAssetsValue>(() => {
    const geometries = createHumanoidGeometryPool();
    const extraGeometries = createGeometryCache();
    const textures = createHumanTextureBundle();
    const materials = createMaterialCache();
    return { geometries, extraGeometries, textures, materials };
  }, []);

  useEffect(() => {
    return () => {
      assets.materials.dispose();
      assets.textures.dispose();
      assets.extraGeometries.dispose();
      assets.geometries.dispose();
    };
  }, [assets]);

  return <HumanAssetsContext.Provider value={assets}>{children}</HumanAssetsContext.Provider>;
}

export function useHumanAssets(): HumanAssetsValue {
  const ctx = useContext(HumanAssetsContext);
  if (!ctx) {
    throw new Error("useHumanAssets must be called inside <HumanAssetsProvider>");
  }
  return ctx;
}
