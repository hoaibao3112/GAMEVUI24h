export type TownZoneId = "crossroads" | "cafe" | "market" | "temple" | "lake" | "pier";

export interface TownZoneBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minZ: number;
  readonly maxZ: number;
}

export interface TownZoneDefinition {
  readonly id: TownZoneId;
  readonly name: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly accentHex: string;
  readonly center: { readonly x: number; readonly z: number };
  readonly bounds: TownZoneBounds;
}

const CROSSROADS_ZONE: TownZoneDefinition = {
  id: "crossroads",
  name: "Ngã tư phố cổ",
  shortLabel: "Ngã tư",
  description: "Quảng trường trung tâm với trụ biển gỗ chỉ lối đi 5 khu vực",
  accentHex: "#FFF6E5",
  center: { x: 0, z: 2 },
  bounds: { minX: -15, maxX: 15, minZ: -8, maxZ: 16 },
};

export const TOWN_ZONES: readonly TownZoneDefinition[] = [
  {
    id: "cafe",
    name: "Quán cờ vỉa hè",
    shortLabel: "Quán cờ",
    description: "Dãy nhà phố cổ 2 tầng, tán cây me rợp bóng và 10 bàn cờ vỉa hè",
    accentHex: "#F2B441",
    center: { x: -33, z: -18 },
    bounds: { minX: -52.5, maxX: -15, minZ: -44.5, maxZ: 16 },
  },
  {
    id: "temple",
    name: "Sân đình bàn cờ lớn",
    shortLabel: "Sân đình",
    description: "Cổng Tam Quan cổ kính và bàn cờ khổng lồ giữa sân đình",
    accentHex: "#D9822B",
    center: { x: 0, z: -26 },
    bounds: { minX: -15, maxX: 15, minZ: -44.5, maxZ: -8 },
  },
  {
    id: "market",
    name: "Phố chợ tấp nập",
    shortLabel: "Phố chợ",
    description: "Hàng quán mái bạt sọc, sạp hoa quả và tiếng rao hàng rong",
    accentHex: "#C4512D",
    center: { x: 34, z: -18 },
    bounds: { minX: 15, maxX: 52.5, minZ: -44.5, maxZ: 16 },
  },
  CROSSROADS_ZONE,
  {
    id: "lake",
    name: "Công viên hồ sen",
    shortLabel: "Hồ sen",
    description: "Cầu gỗ bắc qua hồ sen nở rộ, bãi cỏ thả diều và ghế đá hóng gió",
    accentHex: "#3F7D5A",
    center: { x: -24, z: 26 },
    bounds: { minX: -52.5, maxX: 6, minZ: 16, maxZ: 44.5 },
  },
  {
    id: "pier",
    name: "Bến tàu gỗ",
    shortLabel: "Bến gỗ",
    description: "Cầu tàu vươn ra sông hoàng hôn cùng thuyền gỗ dập dềnh sóng nước",
    accentHex: "#5C899D",
    center: { x: 24, z: 32 },
    bounds: { minX: 6, maxX: 52.5, minZ: 16, maxZ: 44.5 },
  },
] as const;

export function getZoneById(zoneId: TownZoneId): TownZoneDefinition {
  return TOWN_ZONES.find((zone) => zone.id === zoneId) ?? CROSSROADS_ZONE;
}

export function getZoneAtPosition(x: number, z: number): TownZoneDefinition {
  if (z >= 16) {
    return x < 6 ? getZoneById("lake") : getZoneById("pier");
  }
  if (x < -15) {
    return getZoneById("cafe");
  }
  if (x > 15) {
    return getZoneById("market");
  }
  if (z < -8) {
    return getZoneById("temple");
  }
  return getZoneById("crossroads");
}

export function countPlayersByZone(
  positions: Iterable<{ readonly x: number; readonly z: number }>,
): Record<TownZoneId, number> {
  const counts: Record<TownZoneId, number> = {
    cafe: 0,
    temple: 0,
    market: 0,
    crossroads: 0,
    lake: 0,
    pier: 0,
  };
  for (const pos of positions) {
    const zone = getZoneAtPosition(pos.x, pos.z);
    counts[zone.id] += 1;
  }
  return counts;
}
