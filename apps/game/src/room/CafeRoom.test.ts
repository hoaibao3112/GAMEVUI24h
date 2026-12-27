import { describe, expect, it } from "vitest";
import { ServerError } from "colyseus";
import { MAX_CLIENTS_PER_ROOM } from "@quan-co/shared";
import { CafeRoom, authenticateJoinOptions } from "./CafeRoom.js";
import { CafeState, PlayerState } from "./CafeSchema.js";

describe("CafeSchema and CafeRoom", () => {
  it("initializes CafeState with MapSchema of PlayerState", () => {
    const state = new CafeState();
    expect(state.players.size).toBe(0);

    const player = new PlayerState({
      sessionId: "sess-1",
      nickname: "Minh Khôi",
      joinedAt: 1700000000,
    });
    state.players.set("sess-1", player);

    expect(state.players.get("sess-1")?.nickname).toBe("Minh Khôi");
    state.players.delete("sess-1");
    expect(state.players.size).toBe(0);
  });

  it("configures maxClients to 40 and creates initial state in onCreate", () => {
    const room = new CafeRoom();
    expect(room.maxClients).toBe(MAX_CLIENTS_PER_ROOM);

    room.onCreate();
    expect(room.state.players.size).toBe(0);
  });

  it("validates join options at runtime before allowing entry", () => {
    expect(() => authenticateJoinOptions(null)).toThrowError(ServerError);
    expect(() => authenticateJoinOptions({ nickname: "A" })).toThrowError(ServerError);
    expect(() => authenticateJoinOptions({ nickname: "<b>" })).toThrowError(ServerError);

    expect(authenticateJoinOptions({ nickname: "  Lan   Anh " })).toEqual({
      nickname: "Lan Anh",
    });
  });
});
