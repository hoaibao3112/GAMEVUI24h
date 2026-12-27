import { describe, expect, it, vi } from "vitest";
import { ALL_HUMAN_VISUAL_IDS, getHumanVisualConfig } from "./humanoidConfigs";
import {
  buildSculptedHeadGeometry,
  createHumanoidGeometryPool,
} from "./humanoidGeometry";

describe("humanoid geometries and configs", () => {
  it("provides valid configs for all 8 Vietnamese town personas", () => {
    expect(ALL_HUMAN_VISUAL_IDS).toHaveLength(8);
    for (const id of ALL_HUMAN_VISUAL_IDS) {
      const cfg = getHumanVisualConfig(id);
      expect(cfg.id).toBe(id);
      expect(cfg.skinColor.startsWith("#")).toBe(true);
      expect(cfg.heightScale).toBeGreaterThan(0.8);
      expect(cfg.heightScale).toBeLessThan(1.2);
    }
  });

  it("maps front -Z head vertices onto portrait UV region inside [0, 1] without NaN", () => {
    const head = buildSculptedHeadGeometry();
    const pos = head.getAttribute("position");
    const uv = head.getAttribute("uv");

    let frontCount = 0;
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const u = uv.getX(i);
      const v = uv.getY(i);

      expect(Number.isFinite(x)).toBe(true);
      expect(Number.isFinite(y)).toBe(true);
      expect(Number.isFinite(z)).toBe(true);
      expect(u).toBeGreaterThanOrEqual(0);
      expect(u).toBeLessThanOrEqual(1);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);

      if (z < -0.02) {
        frontCount += 1;
        expect(u).toBeGreaterThanOrEqual(0.08);
        expect(u).toBeLessThanOrEqual(0.92);
        expect(v).toBeGreaterThanOrEqual(0.08);
        expect(v).toBeLessThanOrEqual(0.92);
      }
    }

    expect(frontCount).toBeGreaterThan(50);
    head.dispose();
  });

  it("creates and cleanly disposes all cached geometries in HumanoidGeometryPool", () => {
    const pool = createHumanoidGeometryPool();
    const spies = [
      vi.spyOn(pool.head, "dispose"),
      vi.spyOn(pool.torso, "dispose"),
      vi.spyOn(pool.upperArm, "dispose"),
      vi.spyOn(pool.thigh, "dispose"),
      vi.spyOn(pool.nonLa, "dispose"),
      vi.spyOn(pool.hairByStyle.spiky, "dispose"),
    ];

    pool.dispose();

    for (const spy of spies) {
      expect(spy).toHaveBeenCalledTimes(1);
    }
  });
});
