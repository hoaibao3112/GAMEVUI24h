export const CAFE_ROOM_NAME = "quan_co_via_he" as const;

export const MAX_CLIENTS_PER_ROOM = 40 as const;

export const NICKNAME_MIN_LENGTH = 2 as const;
export const NICKNAME_MAX_LENGTH = 16 as const;

export const AVATAR_IDS = ["youth", "girl", "elder", "owner"] as const;
export const DEFAULT_AVATAR_ID = "youth" as const;

export const DEFAULT_GAME_PORT = 2567 as const;
export const DEFAULT_GAME_WS_URL = "ws://localhost:2567" as const;
export const DEFAULT_GAME_HTTP_URL = "http://localhost:2567" as const;
export const DEFAULT_CORS_ORIGIN = "http://localhost:3000" as const;

export const MAP_HALF_WIDTH = 54 as const;
export const MAP_HALF_DEPTH = 46 as const;
export const MAP_BOUNDS = {
  minX: -52.5,
  maxX: 52.5,
  minZ: -44.5,
  maxZ: 44.5,
  minY: -0.2,
  maxY: 3.5,
} as const;

export const PLAYER_RADIUS = 0.35 as const;
export const PLAYER_CAPSULE_HALF_HEIGHT = 0.5 as const;
export const PLAYER_EYE_HEIGHT = 1.58 as const;
export const PLAYER_WALK_SPEED = 4.5 as const;

export const CLIENT_MOVE_HZ = 15 as const;
export const CLIENT_MOVE_INTERVAL_MS = 1000 / CLIENT_MOVE_HZ;

export const SERVER_PATCH_RATE_MS = 50 as const;
export const SERVER_SPEED_TOLERANCE_MULTIPLIER = 1.35 as const;
export const SERVER_BURST_DISTANCE_MARGIN = 0.65 as const;
export const SERVER_MAX_VALID_DT_SEC = 0.5 as const;
export const SERVER_MIN_MOVE_PACKET_INTERVAL_MS = 40 as const;

export const CLIENT_MESSAGE = {
  MOVE: "cafe:move",
} as const;

export const SERVER_MESSAGE = {
  POSITION_CORRECTION: "cafe:position_correction",
} as const;
