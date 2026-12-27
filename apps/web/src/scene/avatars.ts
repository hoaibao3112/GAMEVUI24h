import type { AvatarId } from "@quan-co/shared";

export interface AvatarPreset {
  readonly id: AvatarId;
  readonly label: string;
  readonly subtitle: string;
  readonly imageSrc: string;
}

export const AVATAR_PRESETS: readonly AvatarPreset[] = [
  {
    id: "youth",
    label: "Thanh niên",
    subtitle: "Áo thun • Dép lào",
    imageSrc: "/images/avatars/youth.png",
  },
  {
    id: "girl",
    label: "Cô gái",
    subtitle: "Nón lá duyên dáng",
    imageSrc: "/images/avatars/girl.png",
  },
  {
    id: "elder",
    label: "Lão sư",
    subtitle: "Tóc bạc • Quạt giấy",
    imageSrc: "/images/avatars/elder.png",
  },
  {
    id: "owner",
    label: "Chủ quán",
    subtitle: "Khay cà phê đá",
    imageSrc: "/images/avatars/owner.png",
  },
] as const;

export function getAvatarPreset(avatarId: AvatarId): AvatarPreset {
  return AVATAR_PRESETS.find((preset) => preset.id === avatarId) ?? AVATAR_PRESETS[0]!;
}
