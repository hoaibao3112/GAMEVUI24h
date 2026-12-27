import { describe, expect, it } from "vitest";
import {
  MAP_BOUNDS,
  MAX_CLIENTS_PER_ROOM,
  PLAYER_WALK_SPEED,
  getZoneAtPosition,
} from "@quan-co/shared";
import {
  clampToMapBounds,
  createInitialMovementTracker,
  getSpawnPointForSlot,
  isWithinMapBounds,
  normalizeYaw,
  validateMovementStep,
} from "./movement.js";

describe("movement domain rules", () => {
  it("computes deterministic non-overlapping spawn points for all 40 slots inside crossroads", () => {
    const keys = new Set<string>();
    for (let slot = 0; slot < MAX_CLIENTS_PER_ROOM; slot += 1) {
      const point = getSpawnPointForSlot(slot);
      expect(isWithinMapBounds(point.x, point.y, point.z)).toBe(true);
      expect(getZoneAtPosition(point.x, point.z).id).toBe("crossroads");
      keys.add(`${point.x}:${point.z}`);
    }
    expect(keys.size).toBe(MAX_CLIENTS_PER_ROOM);
  });

  it("wraps yaw angles into (-PI, PI] and clamps out-of-bounds coordinates", () => {
    expect(normalizeYaw(Math.PI * 2.5)).toBeCloseTo(Math.PI * 0.5, 5);
    expect(normalizeYaw(-Math.PI * 1.5)).toBeCloseTo(Math.PI * 0.5, 5);

    expect(clampToMapBounds({ x: 99, y: -5, z: -99 })).toEqual({
      x: MAP_BOUNDS.maxX,
      y: MAP_BOUNDS.minY,
      z: MAP_BOUNDS.minZ,
    });
  });

  it("accepts normal walking steps at 15Hz and minor frame hitches", () => {
    const t0 = 1000;
    const tracker = createInitialMovementTracker(t0);
    const stepDistance = PLAYER_WALK_SPEED * (1 / 15);

    const step1 = validateMovementStep({
      prevX: 0,
      prevY: 0,
      prevZ: 6,
      prevYaw: 0,
      nextX: 0,
      nextY: 0,
      nextZ: 6 - stepDistance,
      nextYaw: 0.2,
      nowMs: t0 + 67,
      tracker,
    });

    expect(step1.accepted).toBe(true);
    if (!step1.accepted) return;

    const hitchDtMs = 160;
    const hitchDist = PLAYER_WALK_SPEED * (hitchDtMs / 1000);
    const step2 = validateMovementStep({
      prevX: step1.position.x,
      prevY: step1.position.y,
      prevZ: step1.position.z,
      prevYaw: step1.position.yaw,
      nextX: 0,
      nextY: 0,
      nextZ: step1.position.z - hitchDist,
      nextYaw: 0.4,
      nowMs: t0 + 67 + hitchDtMs,
      tracker: step1.nextTracker,
    });

    expect(step2.accepted).toBe(true);
  });

  it("rejects out-of-bounds positions and teleports with authoritative correction", () => {
    const t0 = 5000;
    const tracker = createInitialMovementTracker(t0);

    const outOfBounds = validateMovementStep({
      prevX: 1,
      prevY: 0,
      prevZ: 2,
      prevYaw: 0.5,
      nextX: MAP_BOUNDS.maxX + 1,
      nextY: 0,
      nextZ: 2,
      nextYaw: 0.5,
      nowMs: t0 + 67,
      tracker,
    });

    expect(outOfBounds.accepted).toBe(false);
    if (!outOfBounds.accepted) {
      expect(outOfBounds.reason).toBe("out_of_bounds");
      expect(outOfBounds.correction).toEqual({
        x: 1,
        y: 0,
        z: 2,
        yaw: 0.5,
        reason: "out_of_bounds",
      });
    }

    const teleport = validateMovementStep({
      prevX: 1,
      prevY: 0,
      prevZ: 2,
      prevYaw: 0.5,
      nextX: 10,
      nextY: 0,
      nextZ: -5,
      nextYaw: 1.2,
      nowMs: t0 + 67,
      tracker,
    });

    expect(teleport.accepted).toBe(false);
    if (!teleport.accepted) {
      expect(teleport.reason).toBe("speed_exceeded");
      expect(teleport.correction).toEqual({
        x: 1,
        y: 0,
        z: 2,
        yaw: 0.5,
        reason: "speed_exceeded",
      });
    }
  });

  it("blocks packet-burst micro-teleport exploits", () => {
    let nowMs = 10000;
    let tracker = createInitialMovementTracker(nowMs);
    let x = 0;
    let rejectedCount = 0;

    for (let i = 0; i < 10; i += 1) {
      nowMs += 1;
      const result = validateMovementStep({
        prevX: x,
        prevY: 0,
        prevZ: 0,
        prevYaw: 0,
        nextX: x + 0.35,
        nextY: 0,
        nextZ: 0,
        nextYaw: 0,
        nowMs,
        tracker,
      });

      tracker = result.nextTracker;
      if (result.accepted) {
        x = result.position.x;
      } else {
        rejectedCount += 1;
      }
    }

    expect(rejectedCount).toBeGreaterThan(0);
    expect(x).toBeLessThan(1.0);
  });
});
