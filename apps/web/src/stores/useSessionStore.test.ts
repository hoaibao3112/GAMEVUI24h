import { beforeEach, describe, expect, it } from "vitest";
import { extractCafeState, extractPlayersFromState } from "../lib/colyseusClient.js";
import { useSessionStore } from "./useSessionStore.js";

describe("useSessionStore", () => {
  beforeEach(() => {
    useSessionStore.getState().reset();
    useSessionStore.getState().setServerHealth("checking", 0);
  });

  it("tracks connection lifecycle and avatarId cleanly", () => {
    useSessionStore.getState().setServerHealth("online", 3);
    expect(useSessionStore.getState().onlineCount).toBe(3);

    useSessionStore.getState().setConnecting("Minh Khôi", "elder");
    expect(useSessionStore.getState().status).toBe("connecting");
    expect(useSessionStore.getState().nickname).toBe("Minh Khôi");
    expect(useSessionStore.getState().avatarId).toBe("elder");

    useSessionStore.getState().setConnected({
      roomId: "cafe-01",
      sessionId: "sess-1",
      nickname: "Minh Khôi",
      avatarId: "elder",
      maxClients: 40,
      players: [
        { sessionId: "sess-1", nickname: "Minh Khôi", avatarId: "elder", joinedAt: 100 },
      ],
    });

    const connected = useSessionStore.getState();
    expect(connected.status).toBe("connected");
    expect(connected.roomId).toBe("cafe-01");
    expect(connected.players).toHaveLength(1);
    expect(connected.onlineCount).toBe(1);
    expect(connected.serverHealth).toBe("online");

    useSessionStore.getState().setError("Mất kết nối máy chủ");
    const errored = useSessionStore.getState();
    expect(errored.status).toBe("error");
    expect(errored.roomId).toBeNull();
    expect(errored.errorMessage).toBe("Mất kết nối máy chủ");
  });
});

describe("extractCafeState and extractPlayersFromState", () => {
  it("extracts maxClients, avatarId, and sorts valid player snapshots", () => {
    const mapState = {
      maxClients: 40,
      players: new Map<string, unknown>([
        ["s2", { sessionId: "s2", nickname: "Minh Khôi 2", avatarId: "girl", joinedAt: 200 }],
        ["bad", { sessionId: "", nickname: "Invalid" }],
        ["s1", { sessionId: "s1", nickname: "Lão sư Bảo", avatarId: "elder", joinedAt: 100 }],
      ]),
    };

    expect(extractCafeState(mapState)).toEqual({
      maxClients: 40,
      players: [
        { sessionId: "s1", nickname: "Lão sư Bảo", avatarId: "elder", joinedAt: 100 },
        { sessionId: "s2", nickname: "Minh Khôi 2", avatarId: "girl", joinedAt: 200 },
      ],
    });
  });

  it("returns safe defaults for malformed state", () => {
    expect(extractPlayersFromState(null)).toEqual([]);
    expect(extractCafeState({})).toEqual({
      maxClients: 40,
      players: [],
    });
  });
});
