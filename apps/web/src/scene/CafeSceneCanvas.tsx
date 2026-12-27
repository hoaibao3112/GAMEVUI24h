"use client";

import { Canvas } from "@react-three/fiber";
import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier";
import { useEffect, useMemo } from "react";
import {
  PLAYER_EYE_HEIGHT,
  type PlayerSnapshot,
  type PositionCorrectionPayload,
} from "@quan-co/shared";
import type { CafeClientRoom } from "@/lib/colyseusClient";
import {
  BOUNDARY_COLLIDERS,
  FLOOR_HALF_DEPTH,
  FLOOR_HALF_WIDTH,
  PROP_COLLIDERS,
} from "@/scene/cafeLayout";
import {
  ChessTableClusters,
  OldQuarterArchitecture,
  OppositeStreetBackdrop,
} from "@/scene/CafeProps";
import { LocalPlayerController } from "@/scene/LocalPlayerController";
import { RemotePlayersLayer } from "@/scene/RemotePlayersLayer";
import { createCafeTextureSet } from "@/scene/proceduralTextures";

function CafeBoxWorld() {
  const textures = useMemo(() => createCafeTextureSet(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  return (
    <group>
      {/* Sidewalk tiled floor (top surface at y = 0) */}
      <RigidBody type="fixed" colliders="cuboid" position={[0, -0.1, 0]}>
        <mesh receiveShadow>
          <boxGeometry args={[FLOOR_HALF_WIDTH * 2, 0.2, FLOOR_HALF_DEPTH * 2]} />
          <meshStandardMaterial map={textures.sidewalkTile} roughness={0.88} />
        </mesh>
      </RigidBody>

      {/* Invisible boundary walls around MAP_BOUNDS */}
      {BOUNDARY_COLLIDERS.map((wall) => (
        <RigidBody key={wall.id} type="fixed" colliders={false} position={wall.position}>
          <CuboidCollider args={wall.halfExtents} />
        </RigidBody>
      ))}

      {/* Prop colliders (counter, tamarind trunk, scooters, cart, planters, curb posts) */}
      {PROP_COLLIDERS.map((prop) => (
        <RigidBody key={prop.id} type="fixed" colliders={false} position={prop.position}>
          <CuboidCollider args={prop.halfExtents} />
        </RigidBody>
      ))}

      <OldQuarterArchitecture textures={textures} />
      <ChessTableClusters textures={textures} />
      <OppositeStreetBackdrop textures={textures} />
    </group>
  );
}

export interface CafeSceneCanvasProps {
  readonly room: CafeClientRoom;
  readonly players: readonly PlayerSnapshot[];
  readonly lockSelector: string;
  readonly onLockChange: (locked: boolean) => void;
  readonly onPositionCorrection: (correction: PositionCorrectionPayload) => void;
}

export function CafeSceneCanvas({
  room,
  players,
  lockSelector,
  onLockChange,
  onPositionCorrection,
}: CafeSceneCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 70, near: 0.1, far: 140, position: [0, PLAYER_EYE_HEIGHT, 6.2] }}
    >
      <color attach="background" args={["#EDAD73"]} />
      <fog attach="fog" args={["#EDAD73", 22, 62]} />

      <ambientLight intensity={0.62} color="#FFF0D6" />
      <hemisphereLight args={["#FFD494", "#5A3E2B", 0.72]} />
      <directionalLight
        position={[-16, 16, 14]}
        intensity={1.75}
        color="#FFDA9E"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      <Physics gravity={[0, 0, 0]}>
        <CafeBoxWorld />
        <LocalPlayerController
          room={room}
          lockSelector={lockSelector}
          onLockChange={onLockChange}
          onPositionCorrection={onPositionCorrection}
        />
      </Physics>

      <RemotePlayersLayer room={room} players={players} selfSessionId={room.sessionId} />
    </Canvas>
  );
}
