import {
  MAP_BOUNDS,
  PLAYER_WALK_SPEED,
  SERVER_BURST_DISTANCE_MARGIN,
  SERVER_MAX_VALID_DT_SEC,
  SERVER_SPEED_TOLERANCE_MULTIPLIER,
  type PositionCorrectionPayload,
  type PositionCorrectionReason,
} from "@quan-co/shared";

export interface SpawnPoint {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly yaw: number;
}

export interface MovementTrackerState {
  readonly lastAcceptedAtMs: number;
  readonly budgetMeters: number;
}

export interface ValidateMovementInput {
  readonly prevX: number;
  readonly prevY: number;
  readonly prevZ: number;
  readonly prevYaw: number;
  readonly nextX: number;
  readonly nextY: number;
  readonly nextZ: number;
  readonly nextYaw: number;
  readonly nowMs: number;
  readonly tracker: MovementTrackerState;
}

export type MovementValidationResult =
  | {
      readonly accepted: true;
      readonly position: SpawnPoint;
      readonly nextTracker: MovementTrackerState;
    }
  | {
      readonly accepted: false;
      readonly reason: PositionCorrectionReason;
      readonly correction: PositionCorrectionPayload;
      readonly nextTracker: MovementTrackerState;
    };

const SPAWN_COLUMNS = [-8.4, -6.0, -3.6, -1.2, 1.2, 3.6, 6.0, 8.4] as const;
const SPAWN_ROWS_Z = [3.6, 1.6, -0.4, -2.4, 5.6] as const;

export function getSpawnPointForSlot(slotIndex: number): SpawnPoint {
  const safeSlot = Math.max(0, Math.floor(slotIndex));
  const colCount = SPAWN_COLUMNS.length;
  const colIndex = safeSlot % colCount;
  const rowIndex = Math.floor(safeSlot / colCount) % SPAWN_ROWS_Z.length;

  const x = SPAWN_COLUMNS[colIndex] ?? -1.2;
  const z = SPAWN_ROWS_Z[rowIndex] ?? 3.6;

  return {
    x,
    y: 0,
    z,
    yaw: 0,
  };
}

export function normalizeYaw(yaw: number): number {
  let wrapped = yaw % (Math.PI * 2);
  if (wrapped > Math.PI) {
    wrapped -= Math.PI * 2;
  } else if (wrapped <= -Math.PI) {
    wrapped += Math.PI * 2;
  }
  return wrapped;
}

export function isWithinMapBounds(x: number, y: number, z: number): boolean {
  return (
    x >= MAP_BOUNDS.minX &&
    x <= MAP_BOUNDS.maxX &&
    y >= MAP_BOUNDS.minY &&
    y <= MAP_BOUNDS.maxY &&
    z >= MAP_BOUNDS.minZ &&
    z <= MAP_BOUNDS.maxZ
  );
}

export function clampToMapBounds(pos: {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}): { readonly x: number; readonly y: number; readonly z: number } {
  return {
    x: Math.min(MAP_BOUNDS.maxX, Math.max(MAP_BOUNDS.minX, pos.x)),
    y: Math.min(MAP_BOUNDS.maxY, Math.max(MAP_BOUNDS.minY, pos.y)),
    z: Math.min(MAP_BOUNDS.maxZ, Math.max(MAP_BOUNDS.minZ, pos.z)),
  };
}

export function createInitialMovementTracker(nowMs: number): MovementTrackerState {
  return {
    lastAcceptedAtMs: nowMs,
    budgetMeters: SERVER_BURST_DISTANCE_MARGIN,
  };
}

export function validateMovementStep(input: ValidateMovementInput): MovementValidationResult {
  const safePrev = clampToMapBounds({
    x: input.prevX,
    y: input.prevY,
    z: input.prevZ,
  });
  const safePrevYaw = normalizeYaw(input.prevYaw);

  if (!isWithinMapBounds(input.nextX, input.nextY, input.nextZ)) {
    return {
      accepted: false,
      reason: "out_of_bounds",
      correction: {
        x: safePrev.x,
        y: safePrev.y,
        z: safePrev.z,
        yaw: safePrevYaw,
        reason: "out_of_bounds",
      },
      nextTracker: input.tracker,
    };
  }

  const rawElapsedMs = Math.max(0, input.nowMs - input.tracker.lastAcceptedAtMs);
  const dtSec = Math.min(SERVER_MAX_VALID_DT_SEC, rawElapsedMs / 1000);
  const maxRateMetersPerSec = PLAYER_WALK_SPEED * SERVER_SPEED_TOLERANCE_MULTIPLIER;
  const earnedMeters = maxRateMetersPerSec * dtSec;
  const availableMeters = input.tracker.budgetMeters + earnedMeters;

  const dx = input.nextX - safePrev.x;
  const dy = input.nextY - safePrev.y;
  const dz = input.nextZ - safePrev.z;
  const distance = Math.hypot(dx, dy, dz);

  if (distance > availableMeters) {
    return {
      accepted: false,
      reason: "speed_exceeded",
      correction: {
        x: safePrev.x,
        y: safePrev.y,
        z: safePrev.z,
        yaw: safePrevYaw,
        reason: "speed_exceeded",
      },
      nextTracker: {
        lastAcceptedAtMs: input.tracker.lastAcceptedAtMs,
        budgetMeters: Math.min(SERVER_BURST_DISTANCE_MARGIN, input.tracker.budgetMeters),
      },
    };
  }

  const remainingBudget = Math.min(
    SERVER_BURST_DISTANCE_MARGIN,
    Math.max(0, availableMeters - distance),
  );

  return {
    accepted: true,
    position: {
      x: input.nextX,
      y: input.nextY,
      z: input.nextZ,
      yaw: normalizeYaw(input.nextYaw),
    },
    nextTracker: {
      lastAcceptedAtMs: input.nowMs,
      budgetMeters: remainingBudget,
    },
  };
}
