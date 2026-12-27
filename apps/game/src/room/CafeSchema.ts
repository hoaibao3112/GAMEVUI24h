import { schema, t, type SchemaType } from "@colyseus/schema";
import { DEFAULT_AVATAR_ID, MAX_CLIENTS_PER_ROOM } from "@quan-co/shared";

export const PlayerState = schema(
  {
    sessionId: t.string(),
    nickname: t.string(),
    avatarId: t.string().default(DEFAULT_AVATAR_ID),
    joinedAt: t.number(),
    x: t.float32().default(0),
    y: t.float32().default(0),
    z: t.float32().default(6.2),
    yaw: t.float32().default(0),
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
