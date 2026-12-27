import { describe, expect, it } from "vitest";
import { MAP_BOUNDS } from "./constants.js";
import { countPlayersByZone, getZoneAtPosition } from "./zones.js";

describe("town zones mapping", () => {
  it("maps coordinates across all 5 destinations and crossroads without gaps", () => {
    expect(getZoneAtPosition(0, 2).id).toBe("crossroads");
    expect(getZoneAtPosition(-30, -15).id).toBe("cafe");
    expect(getZoneAtPosition(0, -25).id).toBe("temple");
    expect(getZoneAtPosition(30, -15).id).toBe("market");
    expect(getZoneAtPosition(-26, 25).id).toBe("lake");
    expect(getZoneAtPosition(22, 34).id).toBe("pier");
  });

  it("maps extreme MAP_BOUNDS corners cleanly", () => {
    expect(getZoneAtPosition(MAP_BOUNDS.minX, MAP_BOUNDS.minZ).id).toBe("cafe");
    expect(getZoneAtPosition(MAP_BOUNDS.maxX, MAP_BOUNDS.minZ).id).toBe("market");
    expect(getZoneAtPosition(MAP_BOUNDS.minX, MAP_BOUNDS.maxZ).id).toBe("lake");
    expect(getZoneAtPosition(MAP_BOUNDS.maxX, MAP_BOUNDS.maxZ).id).toBe("pier");
  });

  it("counts players accurately per zone", () => {
    const counts = countPlayersByZone([
      { x: 0, z: 3 },
      { x: -25, z: -10 },
      { x: -32, z: -12 },
      { x: 24, z: 35 },
      { x: -18, z: 24 },
      { x: 2, z: -24 },
    ]);

    expect(counts).toEqual({
      crossroads: 1,
      cafe: 2,
      temple: 1,
      market: 0,
      lake: 1,
      pier: 1,
    });
  });
});
