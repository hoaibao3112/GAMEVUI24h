import { CLIENT_MOVE_INTERVAL_MS, type PlayerSnapshot, type PlayerTransform } from "@quan-co/shared";

export function lerp(start: number, end: number, alpha: number): number {
  const clamped = Math.min(1, Math.max(0, alpha));
  return start + (end - start) * clamped;
}

export function normalizeAngleDiff(targetYaw: number, currentYaw: number): number {
  let diff = (targetYaw - currentYaw) % (Math.PI * 2);
  if (diff > Math.PI) {
    diff -= Math.PI * 2;
  } else if (diff <= -Math.PI) {
    diff += Math.PI * 2;
  }
  return diff;
}

export function lerpAngleShortest(
  currentYaw: number,
  targetYaw: number,
  alpha: number,
): number {
  const clamped = Math.min(1, Math.max(0, alpha));
  return currentYaw + normalizeAngleDiff(targetYaw, currentYaw) * clamped;
}

export function shouldSendMoveUpdate(
  lastSentAtMs: number,
  nowMs: number,
  minIntervalMs: number = CLIENT_MOVE_INTERVAL_MS,
): boolean {
  return nowMs - lastSentAtMs >= minIntervalMs;
}

export function hasTransformChanged(
  prev: PlayerTransform,
  next: PlayerTransform,
  posEpsilon = 0.004,
  yawEpsilon = 0.008,
): boolean {
  return (
    Math.abs(prev.x - next.x) > posEpsilon ||
    Math.abs(prev.y - next.y) > posEpsilon ||
    Math.abs(prev.z - next.z) > posEpsilon ||
    Math.abs(normalizeAngleDiff(next.yaw, prev.yaw)) > yawEpsilon
  );
}

export function hasRosterChanged(
  prev: readonly PlayerSnapshot[],
  next: readonly PlayerSnapshot[],
): boolean {
  if (prev.length !== next.length) {
    return true;
  }

  for (let i = 0; i < prev.length; i += 1) {
    const prevPlayer = prev[i];
    const nextPlayer = next[i];
    if (
      !prevPlayer ||
      !nextPlayer ||
      prevPlayer.sessionId !== nextPlayer.sessionId ||
      prevPlayer.nickname !== nextPlayer.nickname ||
      prevPlayer.avatarId !== nextPlayer.avatarId
    ) {
      return true;
    }
  }

  return false;
}
