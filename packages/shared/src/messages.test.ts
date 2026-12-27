import { describe, expect, it } from "vitest";
import {
  healthResponseSchema,
  parseJoinCafeOptions,
  playerSnapshotSchema,
} from "./messages.js";

describe("parseJoinCafeOptions", () => {
  it("accepts valid Vietnamese nicknames and normalizes whitespace", () => {
    const result = parseJoinCafeOptions({ nickname: "  Lão   sư   Bảo  " });
    expect(result).toEqual({
      ok: true,
      data: { nickname: "Lão sư Bảo" },
    });
  });

  it("accepts minimum and maximum boundary lengths", () => {
    expect(parseJoinCafeOptions({ nickname: "An" })).toEqual({
      ok: true,
      data: { nickname: "An" },
    });
    expect(parseJoinCafeOptions({ nickname: "Nguyen Van Hung1" })).toEqual({
      ok: true,
      data: { nickname: "Nguyen Van Hung1" },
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

describe("shared snapshot and health schemas", () => {
  it("validates player snapshots and health response payloads", () => {
    expect(
      playerSnapshotSchema.parse({
        sessionId: "abc123",
        nickname: "Minh Khôi",
        joinedAt: 1700000000,
      }),
    ).toEqual({
      sessionId: "abc123",
      nickname: "Minh Khôi",
      joinedAt: 1700000000,
    });

    expect(
      healthResponseSchema.parse({
        status: "ok",
        room: "quan_co_via_he",
        maxClients: 40,
      }),
    ).toEqual({
      status: "ok",
      room: "quan_co_via_he",
      maxClients: 40,
    });
  });
});
