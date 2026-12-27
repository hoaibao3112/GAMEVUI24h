import { create } from "zustand";
import { MAX_CLIENTS_PER_ROOM, type PlayerSnapshot } from "@quan-co/shared";

export type ConnectionStatus = "idle" | "connecting" | "connected" | "error";
export type ServerHealth = "checking" | "online" | "offline";

export interface SessionConnectedPayload {
  readonly roomId: string;
  readonly sessionId: string;
  readonly nickname: string;
  readonly maxClients: number;
  readonly players: readonly PlayerSnapshot[];
}

export interface SessionState {
  readonly status: ConnectionStatus;
  readonly nickname: string;
  readonly roomId: string | null;
  readonly sessionId: string | null;
  readonly maxClients: number;
  readonly players: readonly PlayerSnapshot[];
  readonly errorMessage: string | null;
  readonly serverHealth: ServerHealth;
  setServerHealth: (health: ServerHealth) => void;
  setConnecting: (nickname: string) => void;
  setConnected: (payload: SessionConnectedPayload) => void;
  setPlayers: (players: readonly PlayerSnapshot[]) => void;
  setError: (message: string) => void;
  reset: () => void;
}

export const useSessionStore = create<SessionState>()((set) => ({
  status: "idle",
  nickname: "",
  roomId: null,
  sessionId: null,
  maxClients: MAX_CLIENTS_PER_ROOM,
  players: [],
  errorMessage: null,
  serverHealth: "checking",

  setServerHealth: (serverHealth) => set({ serverHealth }),

  setConnecting: (nickname) =>
    set({
      status: "connecting",
      nickname,
      errorMessage: null,
    }),

  setConnected: ({ roomId, sessionId, nickname, maxClients, players }) =>
    set({
      status: "connected",
      roomId,
      sessionId,
      nickname,
      maxClients,
      players,
      errorMessage: null,
      serverHealth: "online",
    }),

  setPlayers: (players) => set({ players }),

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
