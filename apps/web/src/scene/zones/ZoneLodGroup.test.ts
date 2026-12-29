import { describe, expect, it } from "vitest";
import {
  DEFAULT_ZONE_LOD_THRESHOLDS,
  distanceToZoneBoundsXZ,
  resolveZoneLodTier,
} from "./zoneLod";

describe("ZoneLodGroup distance and hysteresis", () => {
  const sampleBounds = {
    minX: -52.5,
    maxX: -15,
    minZ: -44.5,
    maxZ: 16,
  } as const;

  it("returns 0 when inside zone bounds and exact Euclidean edge distance outside", () => {
    expect(distanceToZoneBoundsXZ(-30, -10, sampleBounds)).toBe(0);
    expect(distanceToZoneBoundsXZ(-15, 0, sampleBounds)).toBe(0);
    expect(distanceToZoneBoundsXZ(0, 0, sampleBounds)).toBeCloseTo(15, 6);
    expect(distanceToZoneBoundsXZ(-12, 20, sampleBounds)).toBeCloseTo(5, 6);
  });

  it("applies hysteresis bands when transitioning between high, mid, and culled", () => {
    const t = DEFAULT_ZONE_LOD_THRESHOLDS;

    expect(resolveZoneLodTier("high", t.highToMidMeters - 0.1, t)).toBe("high");
    expect(resolveZoneLodTier("high", t.highToMidMeters + 0.1, t)).toBe("mid");

    // Remains mid inside hysteresis deadband [midToHigh, highToMid]
    expect(resolveZoneLodTier("mid", t.highToMidMeters - 1, t)).toBe("mid");
    expect(resolveZoneLodTier("mid", t.midToHighMeters + 0.1, t)).toBe("mid");
    expect(resolveZoneLodTier("mid", t.midToHighMeters, t)).toBe("high");

    expect(resolveZoneLodTier("mid", t.midToCulledMeters + 1, t)).toBe("culled");
    expect(resolveZoneLodTier("culled", t.midToCulledMeters - 1, t)).toBe("culled");
    expect(resolveZoneLodTier("culled", t.culledToMidMeters, t)).toBe("mid");
    expect(resolveZoneLodTier("culled", t.midToHighMeters - 1, t)).toBe("high");
  });
});
