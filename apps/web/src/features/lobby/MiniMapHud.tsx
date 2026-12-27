"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import {
  MAP_HALF_DEPTH,
  MAP_HALF_WIDTH,
  TOWN_ZONES,
  type PlayerTransform,
} from "@quan-co/shared";
import { readPlayerTransformFromRoom, type CafeClientRoom } from "@/lib/colyseusClient";

interface MiniMapHudProps {
  readonly room: CafeClientRoom;
  readonly localTransformRef: MutableRefObject<PlayerTransform>;
  readonly onOpenFullMap: () => void;
}

const CANVAS_W = 192;
const CANVAS_H = 164;
const CANVAS_DPR = 2;

function toCanvasX(worldX: number): number {
  return ((worldX + MAP_HALF_WIDTH) / (MAP_HALF_WIDTH * 2)) * CANVAS_W;
}

function toCanvasY(worldZ: number): number {
  return ((worldZ + MAP_HALF_DEPTH) / (MAP_HALF_DEPTH * 2)) * CANVAS_H;
}

export function MiniMapHud({ room, localTransformRef, onOpenFullMap }: MiniMapHudProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let rafId = 0;
    let lastDrawMs = 0;

    const drawFrame = (nowMs: number): void => {
      rafId = requestAnimationFrame(drawFrame);
      if (nowMs - lastDrawMs < 50) {
        return;
      }
      lastDrawMs = nowMs;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.setTransform(CANVAS_DPR, 0, 0, CANVAS_DPR, 0, 0);

      // Base warm parchment background
      ctx.fillStyle = "#F5E5C6";
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Draw zone tint footprints
      for (const zone of TOWN_ZONES) {
        const x1 = toCanvasX(zone.bounds.minX);
        const y1 = toCanvasY(zone.bounds.minZ);
        const w = toCanvasX(zone.bounds.maxX) - x1;
        const h = toCanvasY(zone.bounds.maxZ) - y1;
        ctx.fillStyle = `${zone.accentHex}38`;
        ctx.fillRect(x1, y1, w, h);
        ctx.strokeStyle = "rgba(46, 32, 25, 0.22)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x1, y1, w, h);
      }

      // Draw River South of z = 32
      const riverTopY = toCanvasY(32);
      ctx.fillStyle = "#458191";
      ctx.fillRect(0, riverTopY, CANVAS_W, CANVAS_H - riverTopY);

      // Draw Wooden Pier protruding over river
      const pierX = toCanvasX(14);
      const pierW = toCanvasX(32) - pierX;
      const pierH = toCanvasY(44.5) - riverTopY;
      ctx.fillStyle = "#8C593A";
      ctx.fillRect(pierX, riverTopY, pierW, pierH);
      ctx.strokeStyle = "#2E2019";
      ctx.lineWidth = 1;
      ctx.strokeRect(pierX, riverTopY, pierW, pierH);

      // Draw Lotus Pond inside Park
      const pondX = toCanvasX(-41);
      const pondY = toCanvasY(20.5);
      const pondW = toCanvasX(-14) - pondX;
      const pondH = toCanvasY(29) - pondY;
      ctx.fillStyle = "#2E6B6B";
      ctx.fillRect(pondX, pondY, pondW, pondH);

      // Draw Bridge across Lotus Pond
      const brX = toCanvasX(-29.5);
      const brW = toCanvasX(-25.5) - brX;
      ctx.fillStyle = "#C4512D";
      ctx.fillRect(brX, pondY - 2, brW, pondH + 4);

      // Draw Old Quarter Boulevard (z ∈ [8, 16])
      const roadY = toCanvasY(8);
      const roadH = toCanvasY(16) - roadY;
      ctx.fillStyle = "#5B504A";
      ctx.fillRect(0, roadY, CANVAS_W, roadH);
      ctx.strokeStyle = "#F2B441";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, roadY + roadH * 0.5);
      ctx.lineTo(CANVAS_W, roadY + roadH * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Giant Chessboard square in Temple Courtyard
      const gbX = toCanvasX(-4.4);
      const gbY = toCanvasY(-29.9);
      const gbW = toCanvasX(4.4) - gbX;
      const gbH = toCanvasY(-21.1) - gbY;
      ctx.fillStyle = "#7C4D30";
      ctx.fillRect(gbX, gbY, gbW, gbH);

      // Zone compact labels
      ctx.font = "bold 9px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = "rgba(255, 246, 229, 0.9)";
      ctx.fillStyle = "#2E2019";
      for (const zone of TOWN_ZONES) {
        if (zone.id === "crossroads") continue;
        const lx = toCanvasX(zone.center.x);
        const ly = toCanvasY(zone.center.z);
        ctx.strokeText(zone.shortLabel, lx, ly);
        ctx.fillText(zone.shortLabel, lx, ly);
      }

      // Remote players as green dots
      const playersMap = room.state?.players;
      if (playersMap) {
        for (const sessionId of playersMap.keys()) {
          if (sessionId === room.sessionId) continue;
          const pos = readPlayerTransformFromRoom(room, sessionId);
          if (!pos) continue;
          ctx.fillStyle = "#3F7D5A";
          ctx.strokeStyle = "#FFF6E5";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(toCanvasX(pos.x), toCanvasY(pos.z), 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Local player arrow + view cone
      const self = localTransformRef.current;
      const sx = toCanvasX(self.x);
      const sy = toCanvasY(self.z);
      const dirX = -Math.sin(self.yaw);
      const dirY = -Math.cos(self.yaw);
      const angle = Math.atan2(dirY, dirX);

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(angle);

      // Field of view cone
      ctx.fillStyle = "rgba(242, 180, 65, 0.34)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 18, -0.45, 0.45);
      ctx.closePath();
      ctx.fill();

      // Player triangle marker pointing right (along rotated +X)
      ctx.fillStyle = "#F2B441";
      ctx.strokeStyle = "#2E2019";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-4.5, -4.5);
      ctx.lineTo(-2.5, 0);
      ctx.lineTo(-4.5, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [room, localTransformRef]);

  return (
    <div className="pointer-events-auto flex flex-col gap-1.5 rounded-2xl bg-cream/95 text-on-cream border-2 border-b-4 border-dark-brown p-2.5 shadow-sm">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <span className="text-[11px] font-extrabold uppercase tracking-wide text-on-surface-variant">
          Bản đồ nhỏ
        </span>
        <button
          type="button"
          onClick={onOpenFullMap}
          className="rounded-lg bg-warm-yellow text-on-warm-yellow border border-dark-brown px-1.5 py-0.5 text-[10px] font-extrabold hover:bg-primary-90 cursor-pointer"
          title="Mở bản đồ đầy đủ (phím M)"
        >
          Mở (M)
        </button>
      </div>

      <button
        type="button"
        onClick={onOpenFullMap}
        aria-label="Mở bản đồ toàn thị trấn"
        className="relative overflow-hidden rounded-xl border-2 border-dark-brown cursor-pointer block"
      >
        <span
          aria-hidden="true"
          className="absolute top-1 left-1/2 -translate-x-1/2 z-10 rounded bg-dark-brown/85 px-1.5 text-[9px] font-extrabold text-cream"
        >
          Bắc
        </span>
        <canvas
          ref={canvasRef}
          width={CANVAS_W * CANVAS_DPR}
          height={CANVAS_H * CANVAS_DPR}
          style={{ width: CANVAS_W, height: CANVAS_H }}
          className="block"
        />
      </button>
    </div>
  );
}
