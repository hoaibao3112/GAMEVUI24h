"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";

export interface ScenePerfSnapshot {
  readonly fps: number;
  readonly frameTimeMs: number;
  readonly drawCalls: number;
  readonly triangles: number;
  readonly geometries: number;
  readonly textures: number;
}

const EMPTY_PERF_SNAPSHOT: ScenePerfSnapshot = {
  fps: 0,
  frameTimeMs: 0,
  drawCalls: 0,
  triangles: 0,
  geometries: 0,
  textures: 0,
};

export interface ScenePerfChannel {
  publish: (snapshot: ScenePerfSnapshot) => void;
  subscribe: (listener: (snapshot: ScenePerfSnapshot) => void) => () => void;
  getLatest: () => ScenePerfSnapshot;
}

export function createScenePerfChannel(): ScenePerfChannel {
  let latest = EMPTY_PERF_SNAPSHOT;
  const listeners = new Set<(snapshot: ScenePerfSnapshot) => void>();

  return {
    publish: (snapshot) => {
      latest = snapshot;
      for (const listener of listeners) {
        listener(snapshot);
      }
    },
    subscribe: (listener) => {
      listeners.add(listener);
      listener(latest);
      return () => {
        listeners.delete(listener);
      };
    },
    getLatest: () => latest,
  };
}

export interface ScenePerfProbeProps {
  readonly enabled: boolean;
  readonly channel: ScenePerfChannel;
}

/**
 * Samples WebGLRenderer `gl.info` and rolling FPS at 2Hz without triggering
 * React re-renders inside the R3F canvas or SceneViewport tree.
 */
export function ScenePerfProbe({ enabled, channel }: ScenePerfProbeProps) {
  const { gl } = useThree();
  const frameCountRef = useRef(0);
  const lastReportMsRef = useRef(0);

  useEffect(() => {
    frameCountRef.current = 0;
    lastReportMsRef.current = performance.now();
  }, [enabled]);

  useFrame(() => {
    if (!enabled) {
      return;
    }

    frameCountRef.current += 1;
    const nowMs = performance.now();
    const wallElapsedMs = nowMs - lastReportMsRef.current;
    if (wallElapsedMs < 500) {
      return;
    }

    const frames = frameCountRef.current;
    const avgFrameMs = frames > 0 ? wallElapsedMs / frames : 0;
    const fps = wallElapsedMs > 0 ? (frames * 1000) / wallElapsedMs : 0;

    frameCountRef.current = 0;
    lastReportMsRef.current = nowMs;

    channel.publish({
      fps: Math.round(fps),
      frameTimeMs: Number(avgFrameMs.toFixed(1)),
      drawCalls: gl.info.render.calls,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
    });
  });

  return null;
}

interface ScenePerfHudProps {
  readonly visible: boolean;
  readonly channel: ScenePerfChannel;
}

export function ScenePerfHud({ visible, channel }: ScenePerfHudProps) {
  const [snapshot, setSnapshot] = useState<ScenePerfSnapshot>(() => channel.getLatest());

  useEffect(() => {
    if (!visible) {
      return;
    }
    return channel.subscribe(setSnapshot);
  }, [visible, channel]);

  if (!visible) {
    return null;
  }

  return (
    <aside
      aria-label="Thông số hiệu năng 3D"
      className="pointer-events-none fixed top-20 right-5 z-30 w-56 rounded-2xl bg-dark-brown/90 text-cream border-2 border-warm-yellow px-3.5 py-2.5 shadow-sm font-mono text-xs tabular-nums"
    >
      <div className="flex items-center justify-between border-b border-cream/20 pb-1 mb-1.5 font-label">
        <span className="font-extrabold uppercase tracking-wide text-warm-yellow">
          Hiệu năng 3D (F3)
        </span>
        <span
          data-testid="perf-fps"
          className={`font-extrabold ${
            snapshot.fps >= 55
              ? "text-tertiary-95"
              : snapshot.fps >= 35
                ? "text-warm-yellow"
                : "text-secondary-95"
          }`}
        >
          {snapshot.fps} FPS
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-y-1 text-[11px]">
        <dt className="text-cream/75">Frame time</dt>
        <dd data-testid="perf-frametime" className="text-right font-bold">
          {snapshot.frameTimeMs.toFixed(1)} ms
        </dd>
        <dt className="text-cream/75">Draw calls</dt>
        <dd data-testid="perf-calls" className="text-right font-bold text-warm-yellow">
          {snapshot.drawCalls}
        </dd>
        <dt className="text-cream/75">Triangles</dt>
        <dd data-testid="perf-triangles" className="text-right font-bold">
          {snapshot.triangles.toLocaleString("en-US")}
        </dd>
        <dt className="text-cream/75">Geometries</dt>
        <dd data-testid="perf-geometries" className="text-right font-bold">
          {snapshot.geometries}
        </dd>
        <dt className="text-cream/75">Textures</dt>
        <dd data-testid="perf-textures" className="text-right font-bold">
          {snapshot.textures}
        </dd>
      </dl>
    </aside>
  );
}

export function useScenePerfTelemetry() {
  const [visible, setVisible] = useState(false);
  const channel = useMemo(() => createScenePerfChannel(), []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("perf") === "1") {
      setVisible(true);
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.code === "F3") {
        event.preventDefault();
        setVisible((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return {
    visible,
    channel,
  };
}
