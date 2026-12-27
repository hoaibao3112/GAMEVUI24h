import { describe, expect, it } from "vitest";
import {
  healthResponseSchema,
  parseJoinCafeOptions,
  parseMoveIntent,
  playerSnapshotSchema,
  playerTransformSchema,
  positionCorrectionSchema,
} from "./messages.js";

describe("parseJoinCafeOptions", () => {
  it("accepts valid Vietnamese nicknames, normalizes whitespace, and defaults avatarId", () => {
    const result = parseJoinCafeOptions({ nickname: "  Lão   sư   Bảo  " });
    expect(result).toEqual({
      ok: true,
      data: { nickname: "Lão sư Bảo", avatarId: "youth" },
    });
  });

  it("accepts explicit avatarId choices and rejects invalid avatarId", () => {
    expect(parseJoinCafeOptions({ nickname: "Lan Anh", avatarId: "girl" })).toEqual({
      ok: true,
      data: { nickname: "Lan Anh", avatarId: "girl" },
    });
    expect(parseJoinCafeOptions({ nickname: "Lan Anh", avatarId: "robot" }).ok).toBe(false);
  });

  it("accepts minimum and maximum boundary lengths", () => {
    expect(parseJoinCafeOptions({ nickname: "An" })).toEqual({
      ok: true,
      data: { nickname: "An", avatarId: "youth" },
    });
    expect(parseJoinCafeOptions({ nickname: "Nguyen Van Hung1" })).toEqual({
      ok: true,
      data: { nickname: "Nguyen Van Hung1", avatarId: "youth" },
    });
  });

  it("rejects empty, too short, and too long nicknames", () => {
    expect(parseJoinCafeOptions({ nickname: "   " }).ok).toBe(false);
    expect(parseJoinCafeOptions({ nickname: "A" }).ok).toBe(false);
    expect(parseJoinCafeOptions({ nickname: "12345678901234567" }).ok).toBe(false);
  });

  it("rejects unsafe characters and invalid payload shapes", () => {
    expect(parseJoinCafeOptions({ nickname: "<script>" }).ok).toBe(false);
    expect(parseJoinCafeOptions(null).ok).toBe(false);
    expect(parseJoinCafeOptions({}).ok).toBe(false);
    expect(parseJoinCafeOptions({ nickname: 123 }).ok).toBe(false);
  });
});

describe("parseMoveIntent", () => {
  it("accepts finite coordinates and yaw", () => {
    expect(parseMoveIntent({ x: 1.5, y: 0, z: -2.25, yaw: 0.75 })).toEqual({
      ok: true,
      data: { x: 1.5, y: 0, z: -2.25, yaw: 0.75 },
    });
  });

  it("rejects NaN, Infinity, non-numeric, and malformed payloads", () => {
    expect(parseMoveIntent({ x: Number.NaN, y: 0, z: 0, yaw: 0 }).ok).toBe(false);
    expect(parseMoveIntent({ x: Number.POSITIVE_INFINITY, y: 0, z: 0, yaw: 0 }).ok).toBe(false);
    expect(parseMoveIntent({ x: "1", y: 0, z: 0, yaw: 0 }).ok).toBe(false);
    expect(parseMoveIntent(null).ok).toBe(false);
    expect(parseMoveIntent({ x: 0, y: 0, z: 0 }).ok).toBe(false);
  });
});

describe("shared snapshot, transform, correction, and health schemas", () => {
  it("validates player snapshots, transforms, position corrections, and health payloads", () => {
    expect(
      playerSnapshotSchema.parse({
        sessionId: "abc123",
        nickname: "Minh Khôi",
        avatarId: "elder",
        joinedAt: 1700000000,
      }),
    ).toEqual({
      sessionId: "abc123",
      nickname: "Minh Khôi",
      avatarId: "elder",
      joinedAt: 1700000000,
    });

    expect(playerTransformSchema.parse({ x: 0, y: 0, z: 5, yaw: 0 })).toEqual({
      x: 0,
      y: 0,
      z: 5,
      yaw: 0,
    });

    expect(
      positionCorrectionSchema.parse({
        x: 0,
        y: 0,
        z: 5,
        yaw: 0,
        reason: "speed_exceeded",
      }),
    ).toEqual({
      x: 0,
      y: 0,
      z: 5,
      yaw: 0,
      reason: "speed_exceeded",
    });

    expect(
      healthResponseSchema.parse({
        status: "ok",
        room: "quan_co_via_he",
        maxClients: 40,
        onlineCount: 2,
      }),
    ).toEqual({
      status: "ok",
      room: "quan_co_via_he",
      maxClients: 40,
      onlineCount: 2,
    });
  });
});
