import type { TownZoneBounds } from "@quan-co/shared";

export type ZoneLodTier = "high" | "mid" | "culled";

export interface ZoneLodThresholds {
  readonly highToMidMeters: number;
  readonly midToHighMeters: number;
  readonly midToCulledMeters: number;
  readonly culledToMidMeters: number;
}

export const DEFAULT_ZONE_LOD_THRESHOLDS: ZoneLodThresholds = {
  highToMidMeters: 68,
  midToHighMeters: 60,
  midToCulledMeters: 215,
  culledToMidMeters: 205,
} as const;

export function distanceToZoneBoundsXZ(
  x: number,
  z: number,
  bounds: TownZoneBounds,
): number {
  const clampedX = Math.max(bounds.minX, Math.min(bounds.maxX, x));
  const clampedZ = Math.max(bounds.minZ, Math.min(bounds.maxZ, z));
  return Math.hypot(x - clampedX, z - clampedZ);
}

export function resolveZoneLodTier(
  currentTier: ZoneLodTier,
  distanceMeters: number,
  thresholds: ZoneLodThresholds = DEFAULT_ZONE_LOD_THRESHOLDS,
): ZoneLodTier {
  if (currentTier === "high") {
    if (distanceMeters > thresholds.midToCulledMeters) {
      return "culled";
    }
    if (distanceMeters > thresholds.highToMidMeters) {
      return "mid";
    }
    return "high";
  }

  if (currentTier === "mid") {
    if (distanceMeters <= thresholds.midToHighMeters) {
      return "high";
    }
    if (distanceMeters > thresholds.midToCulledMeters) {
      return "culled";
    }
    return "mid";
  }

  if (distanceMeters <= thresholds.midToHighMeters) {
    return "high";
  }
  if (distanceMeters <= thresholds.culledToMidMeters) {
    return "mid";
  }
  return "culled";
}
