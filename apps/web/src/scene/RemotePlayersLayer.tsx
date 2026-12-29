"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import type * as THREE from "three";
import type { PlayerSnapshot } from "@quan-co/shared";
import { readPlayerTransformFromRoom, type CafeClientRoom } from "@/lib/colyseusClient";
import {
  StylizedHuman,
  applyHumanDistanceLod,
  updateHumanRigAnimation,
  type HumanAnimState,
  type HumanLodState,
  type HumanRigHandles,
} from "@/scene/humanoid/StylizedHuman";
import { getHumanVisualConfig } from "@/scene/humanoid/humanoidConfigs";
import { lerp, lerpAngleShortest } from "@/scene/interpolation";

const REMOTE_PLAYER_CULL_METERS = 215;
const REMOTE_NAMETAG_MAX_METERS = 55;

function hashSessionSeed(sessionId: string): number {
  let acc = 0;
  for (let i = 0; i < sessionId.length; i += 1) {
    acc = (acc * 31 + sessionId.charCodeAt(i)) % 1000;
  }
  return acc * 0.01;
}

interface RemotePlayerAvatarProps {
  readonly room: CafeClientRoom;
  readonly player: PlayerSnapshot;
}

function RemotePlayerAvatar({ room, player }: RemotePlayerAvatarProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const rigRef = useRef<HumanRigHandles | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const animStateRef = useRef<HumanAnimState>({ walkCycle: 0, walkBlend: 0 });
  const lodStateRef = useRef<HumanLodState>({
    detailVisible: true,
    shadowsEnabled: true,
  });
  const tagVisibleRef = useRef(true);
  const hasInitializedRef = useRef(false);
  const seed = useMemo(() => hashSessionSeed(player.sessionId), [player.sessionId]);
  const cfg = getHumanVisualConfig(player.avatarId);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    const remote = readPlayerTransformFromRoom(room, player.sessionId);
    if (!remote) {
      return;
    }

    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      group.position.set(remote.x, remote.y, remote.z);
      group.rotation.y = remote.yaw;
      return;
    }

    const clampedDt = Math.min(delta, 0.1);
    const alpha = 1 - Math.exp(-14 * clampedDt);

    const prevX = group.position.x;
    const prevZ = group.position.z;
    const nextX = lerp(prevX, remote.x, alpha);
    const nextY = lerp(group.position.y, remote.y, alpha);
    const nextZ = lerp(prevZ, remote.z, alpha);

    group.position.set(nextX, nextY, nextZ);
    group.rotation.y = lerpAngleShortest(group.rotation.y, remote.yaw, alpha);

    const cam = state.camera.position;
    const distToCamera = Math.hypot(nextX - cam.x, nextZ - cam.z);

    const shouldBeVisible = distToCamera <= REMOTE_PLAYER_CULL_METERS;
    if (group.visible !== shouldBeVisible) {
      group.visible = shouldBeVisible;
    }

    const showTag = distToCamera <= REMOTE_NAMETAG_MAX_METERS;
    if (tagVisibleRef.current !== showTag) {
      tagVisibleRef.current = showTag;
      if (badgeRef.current) {
        badgeRef.current.style.display = showTag ? "inline-flex" : "none";
      }
    }

    if (!shouldBeVisible) {
      return;
    }

    const rig = rigRef.current;
    if (rig) {
      applyHumanDistanceLod(rig, lodStateRef.current, distToCamera, 32, 44);
      const movedMeters = Math.hypot(nextX - prevX, nextZ - prevZ);
      const speedMetersPerSec = clampedDt > 0.0005 ? movedMeters / clampedDt : 0;
      updateHumanRigAnimation(
        rig,
        animStateRef.current,
        speedMetersPerSec,
        clampedDt,
        state.clock.elapsedTime,
        seed,
        cfg.handProp !== "none",
      );
    }
  });

  const tagHeight = cfg.hatStyle !== "none" ? 2.16 : 2.0;

  return (
    <group ref={groupRef} position={[0, 0, 3.6]}>
      <StylizedHuman ref={rigRef} visualId={player.avatarId} />

      {/* Floating player nametag (without per-frame full-scene occlude raycast) */}
      <Html position={[0, tagHeight, 0]} center distanceFactor={9}>
        <div
          ref={badgeRef}
          className="pointer-events-none select-none inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-brown/90 text-cream border-2 border-warm-yellow shadow-sm whitespace-nowrap"
        >
          <span className="w-2 h-2 rounded-full bg-leaf-green shrink-0" />
          <span className="font-label text-xs font-bold">{player.nickname}</span>
        </div>
      </Html>
    </group>
  );
}

interface RemotePlayersLayerProps {
  readonly room: CafeClientRoom;
  readonly players: readonly PlayerSnapshot[];
  readonly selfSessionId: string;
}

export function RemotePlayersLayer({
  room,
  players,
  selfSessionId,
}: RemotePlayersLayerProps) {
  const remotePlayers = players.filter((player) => player.sessionId !== selfSessionId);

  return (
    <>
      {remotePlayers.map((player) => (
        <RemotePlayerAvatar key={player.sessionId} room={room} player={player} />
      ))}
    </>
  );
}
