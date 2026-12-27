import { describe, expect, it } from "vitest";
import { NICKNAME_MAX_LENGTH, nicknameSchema } from "@quan-co/shared";
import { canJoinCafeRoom, normalizeNickname, resolveUniqueNickname } from "./nickname.js";

describe("nickname domain rules", () => {
  it("normalizes surrounding and repeated whitespace", () => {
    expect(normalizeNickname("   Minh   Khôi   ")).toBe("Minh Khôi");
  });

  it("returns original normalized nickname when not taken", () => {
    expect(resolveUniqueNickname("Minh Khôi", ["Lan Anh", "Lão sư Bảo"])).toBe("Minh Khôi");
  });

  it("disambiguates duplicate nicknames case-insensitively and preserves schema validity", () => {
    const second = resolveUniqueNickname("Minh Khôi", ["minh khôi"]);
    expect(second).toBe("Minh Khôi 2");
    expect(nicknameSchema.safeParse(second).success).toBe(true);

    const third = resolveUniqueNickname("Minh Khôi", ["Minh Khôi", "Minh Khôi 2"]);
    expect(third).toBe("Minh Khôi 3");
    expect(nicknameSchema.safeParse(third).success).toBe(true);

    const maxLengthName = "Nguyen Van Hung1";
    expect(maxLengthName.length).toBe(NICKNAME_MAX_LENGTH);
    const resolved = resolveUniqueNickname(maxLengthName, [maxLengthName]);
    expect(resolved.length).toBeLessThanOrEqual(NICKNAME_MAX_LENGTH);
    expect(resolved.endsWith(" 2")).toBe(true);
    expect(nicknameSchema.safeParse(resolved).success).toBe(true);
  });

  it("checks room capacity boundaries", () => {
    expect(canJoinCafeRoom(0, 40)).toBe(true);
    expect(canJoinCafeRoom(39, 40)).toBe(true);
    expect(canJoinCafeRoom(40, 40)).toBe(false);
    expect(canJoinCafeRoom(-1, 40)).toBe(false);
  });
});
