"use client";

import { useEffect, useState } from "react";
import {
  MAP_HALF_DEPTH,
  MAP_HALF_WIDTH,
  TOWN_ZONES,
  countPlayersByZone,
  type TownZoneDefinition,
  type TownZoneId,
} from "@quan-co/shared";
import { readPlayerTransformFromRoom, type CafeClientRoom } from "@/lib/colyseusClient";

interface AreaMapModalProps {
  readonly isOpen: boolean;
  readonly room: CafeClientRoom;
  readonly currentZoneId: TownZoneId;
  readonly onlineCount: number;
  readonly maxClients: number;
  readonly onClose: () => void;
}

function readZoneCountsFromRoom(room: CafeClientRoom): Record<TownZoneId, number> {
  const positions: Array<{ readonly x: number; readonly z: number }> = [];
  const playersMap = room.state?.players;
  if (playersMap) {
    for (const sessionId of playersMap.keys()) {
      const pos = readPlayerTransformFromRoom(room, sessionId);
      if (pos) {
        positions.push({ x: pos.x, z: pos.z });
      }
    }
  }
  return countPlayersByZone(positions);
}

function toPercentX(worldX: number): number {
  return ((worldX + MAP_HALF_WIDTH) / (MAP_HALF_WIDTH * 2)) * 100;
}

function toPercentY(worldZ: number): number {
  return ((worldZ + MAP_HALF_DEPTH) / (MAP_HALF_DEPTH * 2)) * 100;
}

export function AreaMapModal({
  isOpen,
  room,
  currentZoneId,
  onlineCount,
  maxClients,
  onClose,
}: AreaMapModalProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<TownZoneId>(currentZoneId);
  const [zoneCounts, setZoneCounts] = useState<Record<TownZoneId, number>>(() =>
    readZoneCountsFromRoom(room),
  );

  useEffect(() => {
    if (!isOpen) return;

    setSelectedZoneId(currentZoneId);
    setZoneCounts(readZoneCountsFromRoom(room));

    const timer = setInterval(() => {
      setZoneCounts(readZoneCountsFromRoom(room));
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isOpen, room, currentZoneId]);

  if (!isOpen) {
    return null;
  }

  const selectedZone: TownZoneDefinition =
    TOWN_ZONES.find((zone) => zone.id === selectedZoneId) ?? TOWN_ZONES[0]!;
  const selectedZoneCount = zoneCounts[selectedZone.id] ?? 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="area-map-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/65 p-6"
    >
      <div className="w-full max-w-3xl rounded-3xl bg-cream text-on-cream border-2 border-b-4 border-dark-brown p-6 flex flex-col gap-5">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-xs font-extrabold uppercase tracking-wide text-secondary-30">
              Bản đồ thị trấn ven sông • 5 khu vực liên thông
            </span>
            <h2 id="area-map-title" className="font-display text-3xl font-extrabold">
              Phố Cờ Vỉa Hè ({onlineCount}/{maxClients} người)
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bản đồ"
            className="inline-flex items-center justify-center w-10 h-10 rounded-2xl bg-surface-container-low text-on-cream border-2 border-b-4 border-dark-brown font-extrabold text-lg hover:bg-primary-95 active:translate-y-0.5 active:border-b-2 transition-transform duration-100 cursor-pointer"
          >
            ✕
          </button>
        </header>

        {/* Interactive Schematic Map of the Real 108m × 92m Town */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-2 border-dark-brown bg-[#F4E3C3]">
          {/* River at South */}
          <div
            className="absolute inset-x-0 bottom-0 bg-[#3B7787] border-t-2 border-dark-brown/40"
            style={{ top: `${toPercentY(32)}%` }}
          />

          {/* Wooden Pier protruding into River */}
          <div
            className="absolute bg-[#8C593A] border-2 border-dark-brown rounded-b-lg"
            style={{
              left: `${toPercentX(14)}%`,
              width: `${toPercentX(32) - toPercentX(14)}%`,
              top: `${toPercentY(32)}%`,
              height: `${toPercentY(44.5) - toPercentY(32)}%`,
            }}
          />

          {/* Lotus Pond inside Park */}
          <div
            className="absolute bg-[#2E6B6B] border-2 border-dark-brown/50 rounded-xl"
            style={{
              left: `${toPercentX(-41)}%`,
              width: `${toPercentX(-14) - toPercentX(-41)}%`,
              top: `${toPercentY(20.5)}%`,
              height: `${toPercentY(29) - toPercentY(20.5)}%`,
            }}
          />

          {/* Old Quarter Road East-West */}
          <div
            className="absolute inset-x-0 bg-[#5B504A] border-y-2 border-dark-brown/30"
            style={{
              top: `${toPercentY(8)}%`,
              height: `${toPercentY(16) - toPercentY(8)}%`,
            }}
          >
            <div className="w-full h-0.5 border-t-2 border-dashed border-warm-yellow/75 mt-[4%]" />
          </div>

          {/* Zone Blocks & Clickable Pills with Live Player Counts */}
          {TOWN_ZONES.map((zone) => {
            const isSelected = zone.id === selectedZone.id;
            const isHere = zone.id === currentZoneId;
            const count = zoneCounts[zone.id] ?? 0;

            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZoneId(zone.id)}
                style={{
                  left: `${toPercentX(zone.center.x)}%`,
                  top: `${toPercentY(zone.center.z)}%`,
                }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-2xl border-2 border-b-4 border-dark-brown font-label text-xs font-extrabold shadow transition-transform duration-100 cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                  isSelected
                    ? "bg-warm-yellow text-on-warm-yellow scale-105 z-20"
                    : "bg-cream text-on-cream hover:bg-primary-95 z-10"
                }`}
              >
                {isHere ? (
                  <span
                    title="Vị trí của bạn"
                    className="w-2.5 h-2.5 rounded-full bg-brick-red border border-dark-brown shrink-0"
                  />
                ) : null}
                <span>{zone.shortLabel}</span>
                <span className="rounded-full bg-dark-brown text-cream px-1.5 py-0.5 text-[10px] font-mono tabular-nums">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-title text-lg font-extrabold">{selectedZone.name}</span>
              {selectedZone.id === currentZoneId ? (
                <span className="px-2.5 py-0.5 rounded-full bg-brick-red text-on-brick-red border border-dark-brown text-xs font-bold">
                  Bạn đang ở khu vực này
                </span>
              ) : null}
              <span className="px-2.5 py-0.5 rounded-full bg-leaf-green text-on-leaf-green border border-dark-brown text-xs font-bold tabular-nums">
                {selectedZoneCount} người đang có mặt
              </span>
            </div>
            <p className="text-sm font-semibold text-on-surface-variant">
              {selectedZone.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl bg-warm-yellow text-on-warm-yellow border-2 border-b-4 border-dark-brown px-5 py-2.5 text-sm font-extrabold hover:bg-primary-90 active:translate-y-0.5 active:border-b-2 transition-transform duration-100 cursor-pointer"
          >
            Đóng (ESC)
          </button>
        </footer>
      </div>
    </div>
  );
}
