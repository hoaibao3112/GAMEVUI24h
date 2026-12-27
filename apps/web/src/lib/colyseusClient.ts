import { Client, type Room } from "@colyseus/sdk";
import {
  CAFE_ROOM_NAME,
  CLIENT_MESSAGE,
  DEFAULT_AVATAR_ID,
  DEFAULT_GAME_HTTP_URL,
  DEFAULT_GAME_WS_URL,
  MAX_CLIENTS_PER_ROOM,
  healthResponseSchema,
  parseJoinCafeOptions,
  playerSnapshotSchema,
  playerTransformSchema,
  type AvatarId,
  type HealthResponse,
  type MoveIntentPayload,
  type PlayerSnapshot,
  type PlayerTransform,
} from "@quan-co/shared";

export interface CafeClientState {
  readonly maxClients?: number;
  readonly players?: ReadonlyMap<string, unknown>;
}

export type CafeClientRoom = Room<unknown, CafeClientState>;

export interface CafeStateSnapshot {
  readonly maxClients: number;
  readonly players: PlayerSnapshot[];
}

export function getGameWsUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_GAME_WS_URL?.trim();
  return envUrl && envUrl.length > 0 ? envUrl : DEFAULT_GAME_WS_URL;
}

export function getGameHttpUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_GAME_HTTP_URL?.trim();
  return envUrl && envUrl.length > 0 ? envUrl : DEFAULT_GAME_HTTP_URL;
}

export async function checkGameServerHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const response = await fetch(`${getGameHttpUrl()}/health`, {
    method: "GET",
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Máy chủ phản hồi mã lỗi HTTP ${response.status}`);
  }

  const json: unknown = await response.json();
  return healthResponseSchema.parse(json);
}

export function extractPlayersFromState(state: unknown): PlayerSnapshot[] {
  if (typeof state !== "object" || state === null || !("players" in state)) {
    return [];
  }

  const rawPlayers = state.players;
  if (typeof rawPlayers !== "object" || rawPlayers === null) {
    return [];
  }

  const snapshots: PlayerSnapshot[] = [];

  if ("forEach" in rawPlayers && typeof rawPlayers.forEach === "function") {
    rawPlayers.forEach((value: unknown) => {
      const parsed = playerSnapshotSchema.safeParse(value);
      if (parsed.success) {
        snapshots.push(parsed.data);
      }
    });
  } else {
    for (const value of Object.values(rawPlayers)) {
      const parsed = playerSnapshotSchema.safeParse(value);
      if (parsed.success) {
        snapshots.push(parsed.data);
      }
    }
  }

  return snapshots.sort((a, b) => {
    if (a.joinedAt !== b.joinedAt) {
      return a.joinedAt - b.joinedAt;
    }
    return a.sessionId.localeCompare(b.sessionId);
  });
}

export function extractCafeState(state: unknown): CafeStateSnapshot {
  let maxClients: number = MAX_CLIENTS_PER_ROOM;

  if (
    typeof state === "object" &&
    state !== null &&
    "maxClients" in state &&
    typeof state.maxClients === "number" &&
    Number.isInteger(state.maxClients) &&
    state.maxClients > 0
  ) {
    maxClients = state.maxClients;
  }

  return {
    maxClients,
    players: extractPlayersFromState(state),
  };
}

export function readPlayerTransformFromRoom(
  room: CafeClientRoom,
  sessionId: string,
): PlayerTransform | null {
  const playersMap = room.state?.players;
  if (!playersMap || typeof playersMap.get !== "function") {
    return null;
  }

  const rawPlayer = playersMap.get(sessionId);
  if (!rawPlayer) {
    return null;
  }

  const parsed = playerTransformSchema.safeParse(rawPlayer);
  return parsed.success ? parsed.data : null;
}

export function sendMoveIntent(room: CafeClientRoom, payload: MoveIntentPayload): void {
  room.send(CLIENT_MESSAGE.MOVE, payload);
}

export async function joinCafeRoom(
  rawNickname: string,
  avatarId: AvatarId = DEFAULT_AVATAR_ID,
): Promise<CafeClientRoom> {
  const parsed = parseJoinCafeOptions({ nickname: rawNickname, avatarId });
  if (!parsed.ok) {
    throw new Error(parsed.error);
  }

  const client = new Client(getGameWsUrl());
  return client.joinOrCreate<CafeClientState>(CAFE_ROOM_NAME, {
    nickname: parsed.data.nickname,
    avatarId: parsed.data.avatarId,
  });
}
