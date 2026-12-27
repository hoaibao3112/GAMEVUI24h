import { z } from "zod";
import {
  AVATAR_IDS,
  DEFAULT_AVATAR_ID,
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
} from "./constants.js";

export const avatarIdSchema = z.enum(AVATAR_IDS);
export type AvatarId = z.infer<typeof avatarIdSchema>;

export const nicknameSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/\s+/g, " "))
  .pipe(
    z
      .string()
      .min(NICKNAME_MIN_LENGTH, `Biệt danh phải có ít nhất ${NICKNAME_MIN_LENGTH} ký tự`)
      .max(NICKNAME_MAX_LENGTH, `Biệt danh tối đa ${NICKNAME_MAX_LENGTH} ký tự`)
      .regex(
        /^[\p{L}\p{N}_\-\s]+$/u,
        "Biệt danh chỉ được chứa chữ cái, số, khoảng trắng, dấu gạch ngang hoặc gạch dưới",
      ),
  );

export const joinCafeOptionsSchema = z.object({
  nickname: nicknameSchema,
  avatarId: avatarIdSchema.default(DEFAULT_AVATAR_ID),
});

export type JoinCafeOptions = z.infer<typeof joinCafeOptionsSchema>;

export const playerSnapshotSchema = z.object({
  sessionId: z.string().min(1),
  nickname: nicknameSchema,
  avatarId: avatarIdSchema.default(DEFAULT_AVATAR_ID),
  joinedAt: z.number().int().nonnegative(),
});

export type PlayerSnapshot = z.infer<typeof playerSnapshotSchema>;

export const playerTransformSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
  z: z.number().finite(),
  yaw: z.number().finite(),
});

export type PlayerTransform = z.infer<typeof playerTransformSchema>;

export const moveIntentSchema = z.object({
  x: z.number().finite().min(-1000).max(1000),
  y: z.number().finite().min(-100).max(100),
  z: z.number().finite().min(-1000).max(1000),
  yaw: z
    .number()
    .finite()
    .min(-Math.PI * 4)
    .max(Math.PI * 4),
});

export type MoveIntentPayload = z.infer<typeof moveIntentSchema>;

export const positionCorrectionReasonSchema = z.enum(["out_of_bounds", "speed_exceeded"]);
export type PositionCorrectionReason = z.infer<typeof positionCorrectionReasonSchema>;

export const positionCorrectionSchema = z.object({
  x: z.number().finite(),
  y: z.number().finite(),
  z: z.number().finite(),
  yaw: z.number().finite(),
  reason: positionCorrectionReasonSchema,
});

export type PositionCorrectionPayload = z.infer<typeof positionCorrectionSchema>;

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  room: z.string().min(1),
  maxClients: z.number().int().positive(),
  onlineCount: z.number().int().nonnegative(),
});

export type HealthResponse = z.infer<typeof healthResponseSchema>;

export type ValidationResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: string };

export function parseJoinCafeOptions(input: unknown): ValidationResult<JoinCafeOptions> {
  const result = joinCafeOptionsSchema.safeParse(input);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return {
      ok: false,
      error: firstIssue?.message ?? "Dữ liệu vào phòng không hợp lệ",
    };
  }
  return {
    ok: true,
    data: result.data,
  };
}

export function parseMoveIntent(input: unknown): ValidationResult<MoveIntentPayload> {
  const result = moveIntentSchema.safeParse(input);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    return {
      ok: false,
      error: firstIssue?.message ?? "Tọa độ di chuyển không hợp lệ",
    };
  }
  return {
    ok: true,
    data: result.data,
  };
}
