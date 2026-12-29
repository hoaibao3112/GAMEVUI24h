"use client";

import { useFrame } from "@react-three/fiber";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import type * as THREE from "three";
import type { TownZoneBounds } from "@quan-co/shared";
import {
  DEFAULT_ZONE_LOD_THRESHOLDS,
  distanceToZoneBoundsXZ,
  resolveZoneLodTier,
  type ZoneLodThresholds,
  type ZoneLodTier,
} from "@/scene/zones/zoneLod";

interface ZoneLodContextValue {
  readonly registerHighGroup: (group: THREE.Group | null) => void;
}

const ZoneLodContext = createContext<ZoneLodContextValue | null>(null);

export interface ZoneLodGroupProps {
  readonly bounds: TownZoneBounds;
  readonly thresholds?: ZoneLodThresholds;
  readonly children: ReactNode;
}

/**
 * Wraps a visual zone subtree (never physics colliders) and toggles detail/visibility
 * via Three.js `Object3D.visible` inside `useFrame` with zero React re-renders.
 */
export function ZoneLodGroup({
  bounds,
  thresholds = DEFAULT_ZONE_LOD_THRESHOLDS,
  children,
}: ZoneLodGroupProps) {
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const highGroupRef = useRef<THREE.Group | null>(null);
  const tierRef = useRef<ZoneLodTier>("high");

  const registerHighGroup = useCallback((group: THREE.Group | null) => {
    highGroupRef.current = group;
    if (group) {
      group.visible = tierRef.current === "high";
    }
  }, []);

  const contextValue = useMemo<ZoneLodContextValue>(
    () => ({ registerHighGroup }),
    [registerHighGroup],
  );

  useFrame(({ camera }) => {
    const dist = distanceToZoneBoundsXZ(camera.position.x, camera.position.z, bounds);
    const nextTier = resolveZoneLodTier(tierRef.current, dist, thresholds);
    if (nextTier === tierRef.current) {
      return;
    }
    tierRef.current = nextTier;
    if (rootGroupRef.current) {
      rootGroupRef.current.visible = nextTier !== "culled";
    }
    if (highGroupRef.current) {
      highGroupRef.current.visible = nextTier === "high";
    }
  });

  return (
    <ZoneLodContext.Provider value={contextValue}>
      <group ref={rootGroupRef}>{children}</group>
    </ZoneLodContext.Provider>
  );
}

export function ZoneHighDetail({ children }: { readonly children: ReactNode }) {
  const ctx = useContext(ZoneLodContext);

  const handleRef = useCallback(
    (node: THREE.Group | null) => {
      ctx?.registerHighGroup(node);
    },
    [ctx],
  );

  return <group ref={handleRef}>{children}</group>;
}
