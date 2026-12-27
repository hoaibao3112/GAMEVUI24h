import {
  ErrorCode,
  Room,
  ServerError,
  type AuthContext,
  type Client,
} from "colyseus";
import {
  CLIENT_MESSAGE,
  MAX_CLIENTS_PER_ROOM,
  SERVER_MESSAGE,
  SERVER_PATCH_RATE_MS,
  parseJoinCafeOptions,
  parseMoveIntent,
  type AvatarId,
  type PositionCorrectionPayload,
} from "@quan-co/shared";
import {
  createInitialMovementTracker,
  getSpawnPointForSlot,
  validateMovementStep,
  type MovementTrackerState,
} from "../domain/movement.js";
import { normalizeNickname, resolveUniqueNickname } from "../domain/nickname.js";
import { CafeState, PlayerState } from "./CafeSchema.js";

export interface CafeAuthData {
  readonly nickname: string;
  readonly avatarId: AvatarId;
}

export interface CafeServerMessages {
  [SERVER_MESSAGE.POSITION_CORRECTION]: PositionCorrectionPayload;
}

export type CafeClient = Client<{
  auth: CafeAuthData;
  messages: CafeServerMessages;
}>;

export function authenticateJoinOptions(options: unknown): CafeAuthData {
  const parsed = parseJoinCafeOptions(options);
  if (!parsed.ok) {
    throw new ServerError(ErrorCode.AUTH_FAILED, parsed.error);
  }

  return {
    nickname: normalizeNickname(parsed.data.nickname),
    avatarId: parsed.data.avatarId,
  };
}

export class CafeRoom extends Room<{ state: CafeState; client: CafeClient }> {
  override maxClients = MAX_CLIENTS_PER_ROOM;
  override patchRate = SERVER_PATCH_RATE_MS;

  private readonly movementTrackers = new Map<string, MovementTrackerState>();
  private spawnCounter = 0;

  override onCreate(): void {
    this.state = new CafeState({
      maxClients: this.maxClients,
    });

    this.onMessage(CLIENT_MESSAGE.MOVE, (client: CafeClient, rawPayload: unknown) => {
      this.handleMoveMessage(client, rawPayload);
    });
  }

  override onAuth(_client: Client, options: unknown, _context: AuthContext): CafeAuthData {
    return authenticateJoinOptions(options);
  }

  override onJoin(client: CafeClient, options: unknown, auth?: CafeAuthData): void {
    const resolved = this.resolveJoinIdentity(options, auth);

    const existingNicknames: string[] = [];
    for (const player of this.state.players.values()) {
      existingNicknames.push(player.nickname);
    }

    const nickname = resolveUniqueNickname(resolved.nickname, existingNicknames);
    const spawn = getSpawnPointForSlot(this.spawnCounter);
    this.spawnCounter += 1;

    const player = new PlayerState({
      sessionId: client.sessionId,
      nickname,
      avatarId: resolved.avatarId,
      joinedAt: Date.now(),
      x: spawn.x,
      y: spawn.y,
      z: spawn.z,
      yaw: spawn.yaw,
    });

    this.state.players.set(client.sessionId, player);
    this.movementTrackers.set(client.sessionId, createInitialMovementTracker(Date.now()));
  }

  override onLeave(client: CafeClient): void {
    this.state.players.delete(client.sessionId);
    this.movementTrackers.delete(client.sessionId);
  }

  override onDispose(): void {
    this.movementTrackers.clear();
  }

  private handleMoveMessage(client: CafeClient, rawPayload: unknown): void {
    const parsed = parseMoveIntent(rawPayload);
    if (!parsed.ok) {
      return;
    }

    const player = this.state.players.get(client.sessionId);
    if (!player) {
      return;
    }

    const nowMs = Date.now();
    const tracker =
      this.movementTrackers.get(client.sessionId) ?? createInitialMovementTracker(nowMs);

    const result = validateMovementStep({
      prevX: player.x,
      prevY: player.y,
      prevZ: player.z,
      prevYaw: player.yaw,
      nextX: parsed.data.x,
      nextY: parsed.data.y,
      nextZ: parsed.data.z,
      nextYaw: parsed.data.yaw,
      nowMs,
      tracker,
    });

    this.movementTrackers.set(client.sessionId, result.nextTracker);

    if (!result.accepted) {
      client.send(SERVER_MESSAGE.POSITION_CORRECTION, result.correction);
      return;
    }

    player.x = result.position.x;
    player.y = result.position.y;
    player.z = result.position.z;
    player.yaw = result.position.yaw;
  }

  private resolveJoinIdentity(options: unknown, auth?: CafeAuthData): CafeAuthData {
    if (auth) {
      const authParsed = parseJoinCafeOptions({
        nickname: auth.nickname,
        avatarId: auth.avatarId,
      });
      if (authParsed.ok) {
        return authParsed.data;
      }
    }

    const optionsParsed = parseJoinCafeOptions(options);
    if (!optionsParsed.ok) {
      throw new ServerError(ErrorCode.APPLICATION_ERROR, optionsParsed.error);
    }

    return {
      nickname: normalizeNickname(optionsParsed.data.nickname),
      avatarId: optionsParsed.data.avatarId,
    };
  }
}
