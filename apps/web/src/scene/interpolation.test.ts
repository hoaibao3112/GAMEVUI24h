import { describe, expect, it } from "vitest";
import { CLIENT_MOVE_INTERVAL_MS } from "@quan-co/shared";
import {
  hasRosterChanged,
  hasTransformChanged,
  lerp,
  lerpAngleShortest,
  normalizeAngleDiff,
  shouldSendMoveUpdate,
} from "./interpolation.js";

describe("scene interpolation and throttling helpers", () => {
  it("interpolates scalars and shortest yaw wrap across -PI/+PI seam", () => {
    expect(lerp(0, 10, 0.25)).toBeCloseTo(2.5, 6);
    expect(lerp(0, 10, 2)).toBe(10);

    const diff = normalizeAngleDiff(-Math.PI + 0.1, Math.PI - 0.1);
    expect(diff).toBeCloseTo(0.2, 5);

    const stepped = lerpAngleShortest(Math.PI - 0.1, -Math.PI + 0.1, 0.5);
    expect(stepped).toBeCloseTo(Math.PI, 5);
  });

  it("enforces max 15Hz move update interval", () => {
    expect(shouldSendMoveUpdate(1000, 1000 + CLIENT_MOVE_INTERVAL_MS - 1)).toBe(false);
    expect(shouldSendMoveUpdate(1000, 1000 + CLIENT_MOVE_INTERVAL_MS)).toBe(true);
  });

  it("detects meaningful transform deltas and roster changes", () => {
    const base = { x: 1, y: 0, z: 2, yaw: 0.5 };
    expect(hasTransformChanged(base, { x: 1.001, y: 0, z: 2, yaw: 0.501 })).toBe(false);
    expect(hasTransformChanged(base, { x: 1.05, y: 0, z: 2, yaw: 0.5 })).toBe(true);
    expect(hasTransformChanged(base, { x: 1, y: 0, z: 2, yaw: 0.6 })).toBe(true);

    expect(
      hasRosterChanged(
        [{ sessionId: "a", nickname: "Minh Khôi", avatarId: "youth", joinedAt: 1 }],
        [{ sessionId: "a", nickname: "Minh Khôi", avatarId: "youth", joinedAt: 1 }],
      ),
    ).toBe(false);

    expect(
      hasRosterChanged(
        [{ sessionId: "a", nickname: "Minh Khôi", avatarId: "youth", joinedAt: 1 }],
        [
          { sessionId: "a", nickname: "Minh Khôi", avatarId: "youth", joinedAt: 1 },
          { sessionId: "b", nickname: "Lan Anh", avatarId: "girl", joinedAt: 2 },
        ],
      ),
    ).toBe(true);
  });
});
