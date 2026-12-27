import { NICKNAME_MAX_LENGTH } from "@quan-co/shared";

export function normalizeNickname(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export function resolveUniqueNickname(
  requestedNickname: string,
  existingNicknames: Iterable<string>,
): string {
  const normalizedBase = normalizeNickname(requestedNickname);
  const taken = new Set<string>();
  for (const name of existingNicknames) {
    taken.add(normalizeNickname(name).toLocaleLowerCase("vi-VN"));
  }

  if (!taken.has(normalizedBase.toLocaleLowerCase("vi-VN"))) {
    return normalizedBase;
  }

  let index = 2;
  while (index < 1000) {
    const suffix = ` ${index}`;
    const maxBaseLen = Math.max(1, NICKNAME_MAX_LENGTH - suffix.length);
    const trimmedBase = normalizedBase.slice(0, maxBaseLen).trimEnd();
    const candidate = `${trimmedBase}${suffix}`;
    if (!taken.has(candidate.toLocaleLowerCase("vi-VN"))) {
      return candidate;
    }
    index += 1;
  }

  return normalizedBase.slice(0, NICKNAME_MAX_LENGTH);
}

export function canJoinCafeRoom(currentClientCount: number, maxClients: number): boolean {
  return currentClientCount >= 0 && maxClients > 0 && currentClientCount < maxClients;
}
