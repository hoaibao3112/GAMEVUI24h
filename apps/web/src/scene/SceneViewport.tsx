"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  getZoneAtPosition,
  type PlayerSnapshot,
  type PlayerTransform,
  type PositionCorrectionPayload,
  type TownZoneDefinition,
} from "@quan-co/shared";
import { AreaMapModal } from "@/features/lobby/AreaMapModal";
import { MiniMapHud } from "@/features/lobby/MiniMapHud";
import type { CafeClientRoom } from "@/lib/colyseusClient";
import { getAvatarPreset } from "@/scene/avatars";
import {
  ScenePerfHud,
  useScenePerfTelemetry,
} from "@/scene/ScenePerfMonitor";

const POINTER_LOCK_TARGET_ID = "cafe-play-surface";

const DynamicCafeSceneCanvas = dynamic(
  () => import("@/scene/CafeSceneCanvas").then((mod) => mod.CafeSceneCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center bg-dark-brown text-cream">
        <div className="rounded-2xl bg-cream text-on-cream border-2 border-b-4 border-dark-brown px-6 py-4 font-bold">
          Đang tải không gian 3D phố cổ ven sông...
        </div>
      </div>
    ),
  },
);

interface SceneViewportProps {
  readonly room: CafeClientRoom;
  readonly nickname: string;
  readonly players: readonly PlayerSnapshot[];
  readonly maxClients: number;
  readonly onLeaveRoom: () => Promise<void>;
}

export function SceneViewport({
  room,
  nickname,
  players,
  maxClients,
  onLeaveRoom,
}: SceneViewportProps) {
  const [isPointerLocked, setIsPointerLocked] = useState(false);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [currentZone, setCurrentZone] = useState<TownZoneDefinition>(() =>
    getZoneAtPosition(0, 3.6),
  );
  const [correctionNotice, setCorrectionNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const localTransformRef = useRef<PlayerTransform>({ x: 0, y: 0, z: 3.6, yaw: 0 });
  const {
    visible: perfVisible,
    channel: perfChannel,
  } = useScenePerfTelemetry();

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current) {
        clearTimeout(noticeTimerRef.current);
      }
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }
    };
  }, []);

  const openFullMap = useCallback(() => {
    if (document.pointerLockElement) {
      document.exitPointerLock();
    }
    setIsMapOpen(true);
  }, []);

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent): void => {
      if (event.code === "KeyM") {
        setIsMapOpen((prev) => {
          const next = !prev;
          if (next && document.pointerLockElement) {
            document.exitPointerLock();
          }
          return next;
        });
      } else if (event.code === "Escape") {
        setIsMapOpen(false);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, []);

  const handleLockChange = useCallback((locked: boolean) => {
    setIsPointerLocked(locked);
  }, []);

  const handlePositionCorrection = useCallback((correction: PositionCorrectionPayload) => {
    const label =
      correction.reason === "out_of_bounds"
        ? "Đã chạm biên khu vực — máy chủ giữ lại trong phố."
        : "Tốc độ di chuyển bất thường — máy chủ đã đưa về vị trí hợp lệ.";

    setCorrectionNotice(label);
    if (noticeTimerRef.current) {
      clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = setTimeout(() => {
      setCorrectionNotice(null);
    }, 2500);
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-dark-brown">
      {/* Clickable 3D Canvas Target */}
      <div id={POINTER_LOCK_TARGET_ID} className="absolute inset-0">
        <DynamicCafeSceneCanvas
          room={room}
          players={players}
          lockSelector={`#${POINTER_LOCK_TARGET_ID}`}
          localTransformRef={localTransformRef}
          perfEnabled={perfVisible}
          perfChannel={perfChannel}
          onLockChange={handleLockChange}
          onZoneChange={setCurrentZone}
          onPositionCorrection={handlePositionCorrection}
        />
      </div>

      {/* Center Crosshair */}
      <div className="pointer-events-none fixed inset-0 z-20 flex items-center justify-center">
        <div
          className={`w-3 h-3 rounded-full border-2 border-dark-brown transition-transform duration-100 ${
            isPointerLocked ? "bg-cream/95 scale-100" : "bg-cream/65 scale-75"
          }`}
        />
      </div>

      {/* Top Left HUD: Dynamic Zone pill + Player badge */}
      <div className="pointer-events-none absolute top-5 left-5 z-20 flex flex-col gap-2 max-w-lg">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-cream text-on-cream border-2 border-b-4 border-dark-brown px-4 py-1.5 text-sm font-extrabold">
            <span
              className="w-2.5 h-2.5 rounded-full border border-dark-brown"
              style={{ backgroundColor: currentZone.accentHex }}
            />
            <span>{currentZone.name}</span>
          </div>

          <div className="inline-flex items-center gap-3 rounded-full bg-cream/95 text-on-cream border-2 border-b-4 border-dark-brown px-4 py-1.5">
            <span className="font-title text-sm font-extrabold truncate max-w-36">
              {nickname}
            </span>
            <button
              type="button"
              onClick={() => {
                if (document.pointerLockElement) {
                  document.exitPointerLock();
                }
                void onLeaveRoom();
              }}
              className="rounded-full bg-brick-red text-on-brick-red border-2 border-dark-brown px-3 py-0.5 text-xs font-extrabold hover:opacity-95 active:translate-y-0.5 transition-transform duration-100 cursor-pointer"
            >
              Rời phố
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-dark-brown/85 text-cream border-2 border-cream/75 px-3 py-1.5 text-xs font-semibold w-fit">
          {isPointerLocked
            ? "WASD / Mũi tên đi lại • M mở bản đồ • ESC thả chuột"
            : "Nhấn vào sân 3D để đi lại (WASD) • Phím M xem bản đồ"}
        </div>
      </div>

      {/* Top Right HUD: Online count + Full Map button */}
      <div className="pointer-events-none absolute top-5 right-5 z-20 flex items-center gap-2.5">
        <div
          role="status"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream text-on-cream border-2 border-b-4 border-dark-brown font-label text-sm font-extrabold tabular-nums"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-leaf-green border border-dark-brown" />
          <span>
            {players.length}/{maxClients} trực tuyến
          </span>
        </div>

        <button
          type="button"
          onClick={openFullMap}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-warm-yellow text-on-warm-yellow border-2 border-b-4 border-dark-brown font-label text-sm font-extrabold hover:bg-primary-90 active:translate-y-0.5 active:border-b-2 transition-transform duration-100 cursor-pointer"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="w-4 h-4 fill-none stroke-current"
            strokeWidth="2.2"
          >
            <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
            <line x1="9" x2="9" y1="3" y2="18" />
            <line x1="15" x2="15" y1="6" y2="21" />
          </svg>
          <span>Bản đồ</span>
        </button>
      </div>

      {/* Server Correction Toast */}
      {correctionNotice ? (
        <div
          role="status"
          className="pointer-events-none absolute top-20 left-1/2 -translate-x-1/2 z-30 rounded-2xl bg-brick-red text-on-brick-red border-2 border-b-4 border-dark-brown px-4 py-2 text-xs font-extrabold shadow"
        >
          {correctionNotice}
        </div>
      ) : null}

      {/* Bottom Left HUD: Compact Roster */}
      <aside className="pointer-events-none absolute bottom-5 left-5 z-20 w-64 rounded-2xl bg-cream/95 text-on-cream border-2 border-b-4 border-dark-brown p-3 flex flex-col gap-2">
        <div className="flex items-center justify-between border-b border-outline-variant pb-1.5">
          <span className="text-xs font-extrabold uppercase tracking-wide text-on-surface-variant">
            Khách trong phố
          </span>
          <span className="font-mono text-xs font-bold text-secondary-30 tabular-nums">
            {players.length}/{maxClients}
          </span>
        </div>
        <ul className="flex flex-col gap-1 max-h-28 overflow-y-auto pr-1">
          {players.map((player) => {
            const preset = getAvatarPreset(player.avatarId);
            return (
              <li
                key={player.sessionId}
                className="flex items-center justify-between gap-2 text-xs font-bold"
              >
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-leaf-green shrink-0" />
                  <span className="truncate">
                    {player.nickname}
                    {player.sessionId === room.sessionId ? " (Bạn)" : ""}
                  </span>
                </span>
                <span className="text-[11px] font-semibold text-on-surface-variant shrink-0">
                  {preset.label}
                </span>
              </li>
            );
          })}
        </ul>
      </aside>

      {/* Bottom Right HUD: Real-time Canvas Mini-map */}
      <div className="pointer-events-none absolute bottom-5 right-5 z-20">
        <MiniMapHud
          room={room}
          localTransformRef={localTransformRef}
          onOpenFullMap={openFullMap}
        />
      </div>

      <ScenePerfHud visible={perfVisible} channel={perfChannel} />

      <AreaMapModal
        isOpen={isMapOpen}
        room={room}
        currentZoneId={currentZone.id}
        onlineCount={players.length}
        maxClients={maxClients}
        onClose={() => setIsMapOpen(false)}
      />
    </main>
  );
}
