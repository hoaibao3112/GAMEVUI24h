import { existsSync } from "node:fs";
import path from "node:path";
import {
  WebSocketTransport,
  createEndpoint,
  createRouter,
  defineRoom,
  defineServer,
  matchMaker,
} from "colyseus";
import { z } from "zod";
import {
  CAFE_ROOM_NAME,
  DEFAULT_CORS_ORIGIN,
  DEFAULT_GAME_PORT,
  MAX_CLIENTS_PER_ROOM,
  type HealthResponse,
} from "@quan-co/shared";
import { CafeRoom } from "./room/CafeRoom.js";

const gameEnvSchema = z.object({
  GAME_PORT: z.coerce.number().int().min(0).max(65535).default(DEFAULT_GAME_PORT),
  CORS_ORIGIN: z.string().min(1).default(DEFAULT_CORS_ORIGIN),
});

export interface GameEnvConfig {
  readonly port: number;
  readonly corsOrigins: readonly string[];
}

export function loadWorkspaceEnv(): void {
  const candidates = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), "../../.env"),
  ];

  for (const envPath of candidates) {
    if (existsSync(envPath)) {
      process.loadEnvFile(envPath);
      return;
    }
  }
}

export function parseGameEnv(rawEnv: Record<string, string | undefined>): GameEnvConfig {
  const parsed = gameEnvSchema.parse(rawEnv);
  const corsOrigins = parsed.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  return {
    port: parsed.GAME_PORT,
    corsOrigins: corsOrigins.length > 0 ? corsOrigins : [DEFAULT_CORS_ORIGIN],
  };
}

export function createCafeGameServer(corsOrigins: readonly string[]) {
  matchMaker.controller.getCorsHeaders = (headers: Headers) => {
    const requestOrigin = headers.get("origin");
    const fallbackOrigin = corsOrigins[0] ?? DEFAULT_CORS_ORIGIN;
    const allowedOrigin =
      requestOrigin && corsOrigins.includes(requestOrigin) ? requestOrigin : fallbackOrigin;

    return {
      "Access-Control-Allow-Origin": allowedOrigin,
    };
  };

  const healthEndpoint = createEndpoint("/health", { method: "GET" }, async () => {
    const rooms = await matchMaker.query({ name: CAFE_ROOM_NAME });
    const onlineCount = rooms.reduce((sum, room) => sum + room.clients, 0);

    const payload: HealthResponse = {
      status: "ok",
      room: CAFE_ROOM_NAME,
      maxClients: MAX_CLIENTS_PER_ROOM,
      onlineCount,
    };
    return Response.json(payload);
  });

  return defineServer({
    transport: new WebSocketTransport(),
    rooms: {
      [CAFE_ROOM_NAME]: defineRoom(CafeRoom),
    },
    routes: createRouter({
      health: healthEndpoint,
    }),
  });
}
