import { create } from "zustand";
import {
  DEFAULT_AVATAR_ID,
  MAX_CLIENTS_PER_ROOM,
  type AvatarId,
  type PlayerSnapshot,
} from "@quan-co/shared";

export type ConnectionStatus = "idle" | "connecting" | "connected" | "error";
export type ServerHealth = "checking" | "online" | "offline";

export interface SessionConnectedPayload {
  readonly roomId: string;
  readonly sessionId: string;
  readonly nickname: string;
  readonly avatarId: AvatarId;
  readonly maxClients: number;
  readonly players: readonly PlayerSnapshot[];
}

export interface SessionState {
  readonly status: ConnectionStatus;
  readonly nickname: string;
  readonly avatarId: AvatarId;
  readonly roomId: string | null;
  readonly sessionId: string | null;
  readonly maxClients: number;
  readonly onlineCount: number;
  readonly players: readonly PlayerSnapshot[];
  readonly errorMessage: string | null;
  readonly serverHealth: ServerHealth;
  setServerHealth: (health: ServerHealth, onlineCount?: number) => void;
  setConnecting: (nickname: string, avatarId: AvatarId) => void;
  setConnected: (payload: SessionConnectedPayload) => void;
  setPlayers: (players: readonly PlayerSnapshot[]) => void;
  setError: (message: string) => void;
  reset: () => void;
}

export const useSessionStore = create<SessionState>()((set) => ({
  status: "idle",
  nickname: "",
  avatarId: DEFAULT_AVATAR_ID,
  roomId: null,
  sessionId: null,
  maxClients: MAX_CLIENTS_PER_ROOM,
  onlineCount: 0,
  players: [],
  errorMessage: null,
  serverHealth: "checking",

  setServerHealth: (serverHealth, onlineCount) =>
    set((prev) => ({
      serverHealth,
      onlineCount: onlineCount ?? prev.onlineCount,
    })),

  setConnecting: (nickname, avatarId) =>
    set({
      status: "connecting",
      nickname,
      avatarId,
      errorMessage: null,
    }),

  setConnected: ({ roomId, sessionId, nickname, avatarId, maxClients, players }) =>
    set({
      status: "connected",
      roomId,
      sessionId,
      nickname,
      avatarId,
      maxClients,
      onlineCount: players.length,
      players,
      errorMessage: null,
      serverHealth: "online",
    }),

  setPlayers: (players) => set({ players, onlineCount: players.length }),

  setError: (errorMessage) =>
    set({
      status: "error",
      roomId: null,
      sessionId: null,
      players: [],
      errorMessage,
    }),

  reset: () =>
    set({
      status: "idle",
      roomId: null,
      sessionId: null,
      maxClients: MAX_CLIENTS_PER_ROOM,
      players: [],
      errorMessage: null,
    }),
}));
