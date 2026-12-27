"use client";

import { Canvas } from "@react-three/fiber";
import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier";
import { useEffect, useMemo, type MutableRefObject } from "react";
import {
  PLAYER_EYE_HEIGHT,
  type PlayerSnapshot,
  type PlayerTransform,
  type PositionCorrectionPayload,
  type TownZoneDefinition,
} from "@quan-co/shared";
import type { CafeClientRoom } from "@/lib/colyseusClient";
import { AmbientWorld } from "@/scene/AmbientWorld";
import { BOUNDARY_COLLIDERS, PROP_COLLIDERS } from "@/scene/cafeLayout";
import { HumanAssetsProvider } from "@/scene/humanoid/HumanAssetsContext";
import { LocalPlayerController } from "@/scene/LocalPlayerController";
import { RemotePlayersLayer } from "@/scene/RemotePlayersLayer";
import { SkyDome } from "@/scene/SkyDome";
import { createCafeTextureSet } from "@/scene/proceduralTextures";
import {
  MainCrossroadsLandmarks,
  MarketStreetZone,
} from "@/scene/zones/MarketAndCrossroads";
import { SidewalkChessCafeZone } from "@/scene/zones/OldQuarterArchitecture";
import { TempleCourtyardZone } from "@/scene/zones/TempleCourtyardZone";
import {
  LakeParkAndPierProps,
  OldTownGroundAndRoad,
} from "@/scene/zones/WaterfrontZone";

function OldTownWorld() {
  const textures = useMemo(() => createCafeTextureSet(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  return (
    <group>
      {BOUNDARY_COLLIDERS.map((wall) => (
        <RigidBody key={wall.id} type="fixed" colliders={false} position={wall.position}>
          <CuboidCollider args={wall.halfExtents} />
        </RigidBody>
      ))}

      {PROP_COLLIDERS.map((prop) => (
        <RigidBody key={prop.id} type="fixed" colliders={false} position={prop.position}>
          <CuboidCollider args={prop.halfExtents} />
        </RigidBody>
      ))}

      <OldTownGroundAndRoad textures={textures} />
      <MainCrossroadsLandmarks textures={textures} />
      <SidewalkChessCafeZone textures={textures} />
      <TempleCourtyardZone textures={textures} />
      <MarketStreetZone textures={textures} />
      <LakeParkAndPierProps textures={textures} />
      <AmbientWorld />
    </group>
  );
}

export interface CafeSceneCanvasProps {
  readonly room: CafeClientRoom;
  readonly players: readonly PlayerSnapshot[];
  readonly lockSelector: string;
  readonly localTransformRef: MutableRefObject<PlayerTransform>;
  readonly onLockChange: (locked: boolean) => void;
  readonly onZoneChange: (zone: TownZoneDefinition) => void;
  readonly onPositionCorrection: (correction: PositionCorrectionPayload) => void;
}

export function CafeSceneCanvas({
  room,
  players,
  lockSelector,
  localTransformRef,
  onLockChange,
  onZoneChange,
  onPositionCorrection,
}: CafeSceneCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 70, near: 0.1, far: 280, position: [0, PLAYER_EYE_HEIGHT, 3.6] }}
    >
      <color attach="background" args={["#EDAD73"]} />
      <fog attach="fog" args={["#EDAD73", 54, 174]} />

      <ambientLight intensity={0.6} color="#FFF0D6" />
      <hemisphereLight args={["#FFD494", "#5A3E2B", 0.76]} />
      <directionalLight
        position={[-34, 34, 28]}
        intensity={1.8}
        color="#FFDA9E"
        castShadow
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-52}
        shadow-camera-right={52}
        shadow-camera-top={52}
        shadow-camera-bottom={-52}
        shadow-camera-near={1}
        shadow-camera-far={150}
      />

      <SkyDome />

      <HumanAssetsProvider>
        <Physics gravity={[0, 0, 0]}>
          <OldTownWorld />
          <LocalPlayerController
            room={room}
            lockSelector={lockSelector}
            localTransformRef={localTransformRef}
            onLockChange={onLockChange}
            onZoneChange={onZoneChange}
            onPositionCorrection={onPositionCorrection}
          />
        </Physics>

        <RemotePlayersLayer room={room} players={players} selfSessionId={room.sessionId} />
      </HumanAssetsProvider>
    </Canvas>
  );
}
