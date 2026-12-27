"use client";

import Image from "next/image";
import { useState } from "react";

interface ZoneItem {
  readonly id: "cafe" | "sidewalk" | "lake";
  readonly name: string;
  readonly description: string;
  readonly positionClass: string;
  readonly availableNow: boolean;
}

const ZONES: readonly ZoneItem[] = [
  {
    id: "cafe",
    name: "Quán cờ",
    description: "Phòng vỉa hè phố cổ hiện tại • Tự do đi lại và xem các bàn cờ",
    positionClass: "top-[42%] left-[31%]",
    availableNow: true,
  },
  {
    id: "sidewalk",
    name: "Vỉa hè phố cổ",
    description: "Khu vỉa hè mở rộng quanh hàng phở (Mở ở Phase sau)",
    positionClass: "top-[48%] left-[50%]",
    availableNow: false,
  },
  {
    id: "lake",
    name: "Công viên bờ hồ",
    description: "Bàn cờ khổng lồ và ghế đá ven hồ sen (Mở ở Phase 11)",
    positionClass: "top-[64%] left-[67%]",
    availableNow: false,
  },
] as const;

interface AreaMapModalProps {
  readonly isOpen: boolean;
  readonly onlineCount: number;
  readonly maxClients: number;
  readonly onClose: () => void;
}

export function AreaMapModal({
  isOpen,
  onlineCount,
  maxClients,
  onClose,
}: AreaMapModalProps) {
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneItem["id"]>("cafe");

  if (!isOpen) {
    return null;
  }

  const selectedZone = ZONES.find((zone) => zone.id === selectedZoneId) ?? ZONES[0]!;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="area-map-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-dark-brown/65 p-6"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-cream text-on-cream border-2 border-b-4 border-dark-brown p-6 flex flex-col gap-5">
        <header className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-xs font-extrabold uppercase tracking-wide text-secondary-30">
              Bản đồ khu vực
            </span>
            <h2 id="area-map-title" className="font-display text-3xl font-extrabold">
              Phố Cờ Vỉa Hè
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

        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border-2 border-dark-brown bg-surface-container-low">
          <Image
            src="/images/area-map.png"
            alt="Bản đồ minh họa khu vực Phố Cờ Vỉa Hè"
            fill
            className="object-cover"
          />

          {ZONES.map((zone) => {
            const isSelected = zone.id === selectedZone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedZoneId(zone.id)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 rounded-full border-2 border-dark-brown font-label text-xs font-extrabold shadow transition-transform duration-100 cursor-pointer ${zone.positionClass} ${
                  isSelected
                    ? "bg-warm-yellow text-on-warm-yellow scale-105"
                    : "bg-cream text-on-cream hover:bg-primary-95"
                }`}
              >
                {zone.name}
              </button>
            );
          })}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-title text-lg font-extrabold">{selectedZone.name}</span>
              {selectedZone.availableNow ? (
                <span className="px-2.5 py-0.5 rounded-full bg-leaf-green text-on-leaf-green border border-dark-brown text-xs font-bold tabular-nums">
                  Đang ở đây • {onlineCount}/{maxClients}
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface-variant border border-dark-brown text-xs font-bold">
                  Mở khóa ở Phase sau
                </span>
              )}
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
            Đóng
          </button>
        </footer>
      </div>
    </div>
  );
}
