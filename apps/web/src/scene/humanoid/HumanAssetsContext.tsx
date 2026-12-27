"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { createHumanTextureBundle, type HumanTextureBundle } from "@/scene/humanoid/faceTextures";
import {
  createHumanoidGeometryPool,
  type HumanoidGeometryPool,
} from "@/scene/humanoid/humanoidGeometry";

export interface HumanAssetsValue {
  readonly geometries: HumanoidGeometryPool;
  readonly textures: HumanTextureBundle;
}

const HumanAssetsContext = createContext<HumanAssetsValue | null>(null);

export function HumanAssetsProvider({ children }: { readonly children: ReactNode }) {
  const assets = useMemo<HumanAssetsValue>(() => {
    const geometries = createHumanoidGeometryPool();
    const textures = createHumanTextureBundle();
    return { geometries, textures };
  }, []);

  useEffect(() => {
    return () => {
      assets.textures.dispose();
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
