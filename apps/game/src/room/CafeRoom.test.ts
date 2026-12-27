import { afterEach, describe, expect, it } from "vitest";
import { Client } from "@colyseus/sdk";
import { ServerError } from "colyseus";
import {
  CAFE_ROOM_NAME,
  CLIENT_MESSAGE,
  MAP_BOUNDS,
  MAX_CLIENTS_PER_ROOM,
  SERVER_MESSAGE,
  healthResponseSchema,
  positionCorrectionSchema,
  type PositionCorrectionPayload,
} from "@quan-co/shared";
import { createCafeGameServer } from "../server.js";
import { CafeRoom, authenticateJoinOptions } from "./CafeRoom.js";
import { CafeState, PlayerState } from "./CafeSchema.js";

describe("CafeSchema and CafeRoom", () => {
  it("initializes CafeState with MapSchema of PlayerState including avatarId and transforms", () => {
    const state = new CafeState();
    expect(state.players.size).toBe(0);

    const player = new PlayerState({
      sessionId: "sess-1",
      nickname: "Minh Khôi",
      avatarId: "elder",
      joinedAt: 1700000000,
      x: 1.5,
      y: 0,
      z: 6.2,
      yaw: 0.4,
    });
    state.players.set("sess-1", player);

    expect(state.players.get("sess-1")?.nickname).toBe("Minh Khôi");
    expect(state.players.get("sess-1")?.avatarId).toBe("elder");
    expect(state.players.get("sess-1")?.x).toBeCloseTo(1.5, 4);
    state.players.delete("sess-1");
    expect(state.players.size).toBe(0);
  });

  it("configures maxClients to 40 and creates initial state in onCreate", () => {
    const room = new CafeRoom();
    expect(room.maxClients).toBe(MAX_CLIENTS_PER_ROOM);

    room.onCreate();
    expect(room.state.players.size).toBe(0);
  });

  it("validates join options and avatarId at runtime before allowing entry", () => {
    expect(() => authenticateJoinOptions(null)).toThrowError(ServerError);
    expect(() => authenticateJoinOptions({ nickname: "A" })).toThrowError(ServerError);
    expect(() => authenticateJoinOptions({ nickname: "<b>" })).toThrowError(ServerError);
    expect(() =>
      authenticateJoinOptions({ nickname: "Lan Anh", avatarId: "unknown" }),
    ).toThrowError(ServerError);

    expect(
      authenticateJoinOptions({ nickname: "  Lan   Anh ", avatarId: "girl" }),
    ).toEqual({
      nickname: "Lan Anh",
      avatarId: "girl",
    });
  });
});

describe("CafeRoom movement authority integration", () => {
  let activeServer: ReturnType<typeof createCafeGameServer> | null = null;

  afterEach(async () => {
    if (activeServer) {
      await activeServer.gracefullyShutdown(false);
      activeServer = null;
    }
  });

  it("syncs avatarId, accepts valid movement, rejects teleports, and reports onlineCount", async () => {
    activeServer = createCafeGameServer(["http://localhost:3000"]);
    await activeServer.listen(0);

    const address = activeServer.transport.server?.address();
    if (!address || typeof address === "string") {
      throw new Error("Expected ephemeral TCP port for test server");
    }

    const endpoint = `ws://127.0.0.1:${address.port}`;
    const httpBase = `http://127.0.0.1:${address.port}`;
    const client1 = new Client(endpoint);
    const client2 = new Client(endpoint);

    const room1 = await client1.joinOrCreate(CAFE_ROOM_NAME, {
      nickname: "Minh Khôi",
      avatarId: "youth",
    });
    const room2 = await client2.joinOrCreate(CAFE_ROOM_NAME, {
      nickname: "Lan Anh",
      avatarId: "girl",
    });

    const corrections: PositionCorrectionPayload[] = [];
    room1.onMessage(SERVER_MESSAGE.POSITION_CORRECTION, (payload: unknown) => {
      const parsed = positionCorrectionSchema.safeParse(payload);
      if (parsed.success) {
        corrections.push(parsed.data);
      }
    });

    await new Promise((resolve) => setTimeout(resolve, 150));

    const healthJson: unknown = await (await fetch(`${httpBase}/health`)).json();
    expect(healthResponseSchema.parse(healthJson).onlineCount).toBe(2);

    const startPlayer = room1.state.players.get(room1.sessionId);
    expect(startPlayer).toBeDefined();
    expect(room2.state.players.get(room2.sessionId)?.avatarId).toBe("girl");
    const startX = Number(startPlayer?.x ?? 0);
    const startY = Number(startPlayer?.y ?? 0);
    const startZ = Number(startPlayer?.z ?? 6.2);

    room1.send(CLIENT_MESSAGE.MOVE, {
      x: startX + 0.25,
      y: startY,
      z: startZ - 0.25,
      yaw: 0.5,
    });

    await new Promise((resolve) => setTimeout(resolve, 150));
    const syncedOnClient2 = room2.state.players.get(room1.sessionId);
    expect(Number(syncedOnClient2?.x)).toBeCloseTo(startX + 0.25, 2);
    expect(Number(syncedOnClient2?.z)).toBeCloseTo(startZ - 0.25, 2);
    expect(corrections).toHaveLength(0);

    room1.send(CLIENT_MESSAGE.MOVE, {
      x: startX + 9,
      y: 0,
      z: startZ - 9,
      yaw: 1.1,
    });

    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(corrections.length).toBeGreaterThanOrEqual(1);
    expect(corrections[0]?.reason).toBe("speed_exceeded");
    expect(Number(room2.state.players.get(room1.sessionId)?.x)).toBeCloseTo(startX + 0.25, 2);

    room1.send(CLIENT_MESSAGE.MOVE, {
      x: MAP_BOUNDS.maxX + 3,
      y: 0,
      z: 0,
      yaw: 0,
    });

    await new Promise((resolve) => setTimeout(resolve, 150));
    expect(corrections.some((entry) => entry.reason === "out_of_bounds")).toBe(true);

    await room1.leave(true);
    await room2.leave(true);
  });
});
