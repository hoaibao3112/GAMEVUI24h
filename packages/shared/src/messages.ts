import { z } from "zod";
import { NICKNAME_MAX_LENGTH, NICKNAME_MIN_LENGTH } from "./constants.js";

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
});

export type JoinCafeOptions = z.infer<typeof joinCafeOptionsSchema>;

export const playerSnapshotSchema = z.object({
  sessionId: z.string().min(1),
  nickname: nicknameSchema,
  joinedAt: z.number().int().nonnegative(),
});

export type PlayerSnapshot = z.infer<typeof playerSnapshotSchema>;

export const healthResponseSchema = z.object({
  status: z.literal("ok"),
  room: z.string().min(1),
  maxClients: z.number().int().positive(),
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
