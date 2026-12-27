import {
  ErrorCode,
  Room,
  ServerError,
  type AuthContext,
  type Client,
} from "colyseus";
import {
  MAX_CLIENTS_PER_ROOM,
  parseJoinCafeOptions,
} from "@quan-co/shared";
import { normalizeNickname, resolveUniqueNickname } from "../domain/nickname.js";
import { CafeState, PlayerState } from "./CafeSchema.js";

export interface CafeAuthData {
  readonly nickname: string;
}

export type CafeClient = Client<{
  auth: CafeAuthData;
}>;

export function authenticateJoinOptions(options: unknown): CafeAuthData {
  const parsed = parseJoinCafeOptions(options);
  if (!parsed.ok) {
    throw new ServerError(ErrorCode.AUTH_FAILED, parsed.error);
  }

  return {
    nickname: normalizeNickname(parsed.data.nickname),
  };
}

export class CafeRoom extends Room<{ state: CafeState; client: CafeClient }> {
  override maxClients = MAX_CLIENTS_PER_ROOM;

  override onCreate(): void {
    this.state = new CafeState({
      maxClients: this.maxClients,
    });
  }

  override onAuth(_client: Client, options: unknown, _context: AuthContext): CafeAuthData {
    return authenticateJoinOptions(options);
  }

  override onJoin(client: CafeClient, options: unknown, auth?: CafeAuthData): void {
    const requestedNickname = this.resolveRequestedNickname(options, auth);

    const existingNicknames: string[] = [];
    for (const player of this.state.players.values()) {
      existingNicknames.push(player.nickname);
    }

    const nickname = resolveUniqueNickname(requestedNickname, existingNicknames);
    const player = new PlayerState({
      sessionId: client.sessionId,
      nickname,
      joinedAt: Date.now(),
    });

    this.state.players.set(client.sessionId, player);
  }

  override onLeave(client: CafeClient): void {
    this.state.players.delete(client.sessionId);
  }

  private resolveRequestedNickname(options: unknown, auth?: CafeAuthData): string {
    if (auth) {
      const authParsed = parseJoinCafeOptions({ nickname: auth.nickname });
      if (authParsed.ok) {
        return authParsed.data.nickname;
      }
    }

    const optionsParsed = parseJoinCafeOptions(options);
    if (!optionsParsed.ok) {
      throw new ServerError(ErrorCode.APPLICATION_ERROR, optionsParsed.error);
    }

    return normalizeNickname(optionsParsed.data.nickname);
  }
}
