"use client";

import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import type { AvatarId, PlayerSnapshot } from "@quan-co/shared";
import { readPlayerTransformFromRoom, type CafeClientRoom } from "@/lib/colyseusClient";
import { lerp, lerpAngleShortest } from "@/scene/interpolation";

function getAvatarColors(avatarId: AvatarId): {
  readonly shirt: string;
  readonly pants: string;
  readonly hasNonLa: boolean;
  readonly hasElderBeard: boolean;
  readonly hasApron: boolean;
  readonly hair: string;
} {
  switch (avatarId) {
    case "girl":
      return {
        shirt: "#3F7D5A",
        pants: "#2E2019",
        hasNonLa: true,
        hasElderBeard: false,
        hasApron: false,
        hair: "#2E2019",
      };
    case "elder":
      return {
        shirt: "#7A4E32",
        pants: "#2E2019",
        hasNonLa: false,
        hasElderBeard: true,
        hasApron: false,
        hair: "#EFEAE1",
      };
    case "owner":
      return {
        shirt: "#4E7A96",
        pants: "#3C2D26",
        hasNonLa: true,
        hasElderBeard: false,
        hasApron: true,
        hair: "#2E2019",
      };
    case "youth":
    default:
      return {
        shirt: "#FFF6E5",
        pants: "#2B4570",
        hasNonLa: false,
        hasElderBeard: false,
        hasApron: false,
        hair: "#231A16",
      };
  }
}

interface RemotePlayerAvatarProps {
  readonly room: CafeClientRoom;
  readonly player: PlayerSnapshot;
}

function RemotePlayerAvatar({ room, player }: RemotePlayerAvatarProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const hasInitializedRef = useRef(false);
  const look = getAvatarColors(player.avatarId);

  useFrame((_state, delta) => {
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

    group.position.set(
      lerp(group.position.x, remote.x, alpha),
      lerp(group.position.y, remote.y, alpha),
      lerp(group.position.z, remote.z, alpha),
    );
    group.rotation.y = lerpAngleShortest(group.rotation.y, remote.yaw, alpha);
  });

  return (
    <group ref={groupRef} position={[0, 0, 6.2]}>
      {/* Legs */}
      <mesh position={[-0.12, 0.35, 0]} castShadow>
        <boxGeometry args={[0.17, 0.7, 0.19]} />
        <meshStandardMaterial color={look.pants} />
      </mesh>
      <mesh position={[0.12, 0.35, 0]} castShadow>
        <boxGeometry args={[0.17, 0.7, 0.19]} />
        <meshStandardMaterial color={look.pants} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 1.0, 0]} castShadow>
        <boxGeometry args={[0.48, 0.62, 0.28]} />
        <meshStandardMaterial color={look.shirt} />
      </mesh>

      {/* Optional Apron (Owner) */}
      {look.hasApron ? (
        <mesh position={[0, 0.88, -0.15]} castShadow>
          <boxGeometry args={[0.42, 0.64, 0.04]} />
          <meshStandardMaterial color="#2E2019" />
        </mesh>
      ) : null}

      {/* Arms */}
      <mesh position={[-0.31, 0.98, 0]} castShadow>
        <boxGeometry args={[0.13, 0.52, 0.15]} />
        <meshStandardMaterial color={look.shirt} />
      </mesh>
      <mesh position={[0.31, 0.98, 0]} castShadow>
        <boxGeometry args={[0.13, 0.52, 0.15]} />
        <meshStandardMaterial color={look.shirt} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.5, 0]} castShadow>
        <boxGeometry args={[0.36, 0.36, 0.36]} />
        <meshStandardMaterial color="#F3C69F" />
      </mesh>

      {/* Hair cap */}
      <mesh position={[0, 1.66, 0.02]} castShadow>
        <boxGeometry args={[0.38, 0.12, 0.38]} />
        <meshStandardMaterial color={look.hair} />
      </mesh>

      {/* Optional Nón Lá */}
      {look.hasNonLa ? (
        <mesh position={[0, 1.82, 0]} castShadow>
          <coneGeometry args={[0.38, 0.22, 14]} />
          <meshStandardMaterial color="#E7C88B" roughness={0.75} />
        </mesh>
      ) : null}

      {/* Optional Elder Beard & Paper Fan */}
      {look.hasElderBeard ? (
        <>
          <mesh position={[0, 1.33, -0.18]} castShadow>
            <boxGeometry args={[0.14, 0.14, 0.08]} />
            <meshStandardMaterial color="#EFEAE1" />
          </mesh>
          <mesh position={[0.32, 0.86, -0.22]} rotation={[0.5, 0, 0.2]} castShadow>
            <boxGeometry args={[0.24, 0.22, 0.03]} />
            <meshStandardMaterial color="#E7C88B" />
          </mesh>
        </>
      ) : null}

      {/* Eyes facing -Z to match Three.js forward */}
      <mesh position={[-0.08, 1.52, -0.185]}>
        <boxGeometry args={[0.05, 0.05, 0.02]} />
        <meshStandardMaterial color="#2E2019" />
      </mesh>
      <mesh position={[0.08, 1.52, -0.185]}>
        <boxGeometry args={[0.05, 0.05, 0.02]} />
        <meshStandardMaterial color="#2E2019" />
      </mesh>

      {/* Name tag floating above head */}
      <Html position={[0, look.hasNonLa ? 2.18 : 2.02, 0]} center distanceFactor={9} occlude>
        <div className="pointer-events-none select-none inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dark-brown/90 text-cream border-2 border-warm-yellow shadow-sm whitespace-nowrap">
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
