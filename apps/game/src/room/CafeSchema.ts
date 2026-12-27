import { schema, t, type SchemaType } from "@colyseus/schema";
import { MAX_CLIENTS_PER_ROOM } from "@quan-co/shared";

export const PlayerState = schema(
  {
    sessionId: t.string(),
    nickname: t.string(),
    joinedAt: t.number(),
  },
  "PlayerState",
);

export type PlayerState = SchemaType<typeof PlayerState>;

export const CafeState = schema(
  {
    maxClients: t.uint8().default(MAX_CLIENTS_PER_ROOM),
    players: t.map(PlayerState),
  },
  "CafeState",
);

export type CafeState = SchemaType<typeof CafeState>;
