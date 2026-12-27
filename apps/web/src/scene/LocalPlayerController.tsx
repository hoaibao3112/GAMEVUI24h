"use client";

import { PointerLockControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import {
  CapsuleCollider,
  RigidBody,
  useRapier,
  type RapierCollider,
  type RapierContext,
  type RapierRigidBody,
} from "@react-three/rapier";
import { useEffect, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import {
  PLAYER_CAPSULE_HALF_HEIGHT,
  PLAYER_EYE_HEIGHT,
  PLAYER_RADIUS,
  PLAYER_WALK_SPEED,
  SERVER_MESSAGE,
  getZoneAtPosition,
  positionCorrectionSchema,
  type PlayerTransform,
  type PositionCorrectionPayload,
  type TownZoneDefinition,
} from "@quan-co/shared";
import {
  readPlayerTransformFromRoom,
  sendMoveIntent,
  type CafeClientRoom,
} from "@/lib/colyseusClient";
import { hasTransformChanged, shouldSendMoveUpdate } from "@/scene/interpolation";

const PLAYER_CENTER_Y_OFFSET = PLAYER_CAPSULE_HALF_HEIGHT + PLAYER_RADIUS;
const UP_AXIS = new THREE.Vector3(0, 1, 0);

type CharacterController = ReturnType<RapierContext["world"]["createCharacterController"]>;

interface LocalPlayerControllerProps {
  readonly room: CafeClientRoom;
  readonly lockSelector: string;
  readonly localTransformRef: MutableRefObject<PlayerTransform>;
  readonly onLockChange: (locked: boolean) => void;
  readonly onZoneChange: (zone: TownZoneDefinition) => void;
  readonly onPositionCorrection: (correction: PositionCorrectionPayload) => void;
}

interface PressedKeys {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
}

function updateKeyFlag(keys: PressedKeys, code: string, pressed: boolean): void {
  switch (code) {
    case "KeyW":
    case "ArrowUp":
      keys.forward = pressed;
      break;
    case "KeyS":
    case "ArrowDown":
      keys.backward = pressed;
      break;
    case "KeyA":
    case "ArrowLeft":
      keys.left = pressed;
      break;
    case "KeyD":
    case "ArrowRight":
      keys.right = pressed;
      break;
    default:
      break;
  }
}

export function LocalPlayerController({
  room,
  lockSelector,
  localTransformRef,
  onLockChange,
  onZoneChange,
  onPositionCorrection,
}: LocalPlayerControllerProps) {
  const { camera } = useThree();
  const { world } = useRapier();

  const rigidBodyRef = useRef<RapierRigidBody | null>(null);
  const colliderRef = useRef<RapierCollider | null>(null);
  const controllerRef = useRef<CharacterController | null>(null);

  const isLockedRef = useRef(false);
  const hasInitializedSpawnRef = useRef(false);
  const pendingCorrectionRef = useRef<PositionCorrectionPayload | null>(null);
  const lastSentAtRef = useRef(0);
  const lastZoneIdRef = useRef(getZoneAtPosition(0, 3.6).id);
  const lastSentTransformRef = useRef<PlayerTransform>({
    x: 0,
    y: 0,
    z: 3.6,
    yaw: 0,
  });

  const keysRef = useRef<PressedKeys>({
    forward: false,
    backward: false,
    left: false,
    right: false,
  });

  const forwardVecRef = useRef(new THREE.Vector3());
  const rightVecRef = useRef(new THREE.Vector3());
  const moveDirRef = useRef(new THREE.Vector3());

  useEffect(() => {
    const controller = world.createCharacterController(0.02);
    controller.enableAutostep(0.3, 0.2, false);
    controller.enableSnapToGround(0.2);
    controller.setMaxSlopeClimbAngle((45 * Math.PI) / 180);
    controller.setMinSlopeSlideAngle((30 * Math.PI) / 180);
    controllerRef.current = controller;

    return () => {
      controllerRef.current = null;
      world.removeCharacterController(controller);
    };
  }, [world]);

  useEffect(() => {
    const resetKeys = (): void => {
      keysRef.current.forward = false;
      keysRef.current.backward = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (!isLockedRef.current) {
        return;
      }
      updateKeyFlag(keysRef.current, event.code, true);
    };

    const handleKeyUp = (event: KeyboardEvent): void => {
      updateKeyFlag(keysRef.current, event.code, false);
    };

    const handlePointerLockChange = (): void => {
      if (document.pointerLockElement === null) {
        isLockedRef.current = false;
        resetKeys();
        onLockChange(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", resetKeys);
    document.addEventListener("pointerlockchange", handlePointerLockChange);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", resetKeys);
      document.removeEventListener("pointerlockchange", handlePointerLockChange);
      resetKeys();
    };
  }, [onLockChange]);

  useEffect(() => {
    const unsubscribeCorrection = room.onMessage(
      SERVER_MESSAGE.POSITION_CORRECTION,
      (rawPayload: unknown) => {
        const parsed = positionCorrectionSchema.safeParse(rawPayload);
        if (!parsed.success) {
          return;
        }
        pendingCorrectionRef.current = parsed.data;
        onPositionCorrection(parsed.data);
      },
    );

    return () => {
      unsubscribeCorrection();
    };
  }, [room, onPositionCorrection]);

  useFrame((_state, delta) => {
    const rigidBody = rigidBodyRef.current;
    const collider = colliderRef.current;
    const controller = controllerRef.current;

    if (!rigidBody || !collider || !controller) {
      return;
    }

    if (!hasInitializedSpawnRef.current) {
      const serverSpawn = readPlayerTransformFromRoom(room, room.sessionId);
      if (serverSpawn) {
        hasInitializedSpawnRef.current = true;
        const centerY = serverSpawn.y + PLAYER_CENTER_Y_OFFSET;
        rigidBody.setTranslation({ x: serverSpawn.x, y: centerY, z: serverSpawn.z }, true);
        rigidBody.setNextKinematicTranslation({
          x: serverSpawn.x,
          y: centerY,
          z: serverSpawn.z,
        });
        camera.position.set(
          serverSpawn.x,
          serverSpawn.y + PLAYER_EYE_HEIGHT,
          serverSpawn.z,
        );
        camera.rotation.order = "YXZ";
        camera.rotation.y = serverSpawn.yaw;
        localTransformRef.current = serverSpawn;
        lastSentTransformRef.current = serverSpawn;
        lastSentAtRef.current = performance.now();
        const spawnZone = getZoneAtPosition(serverSpawn.x, serverSpawn.z);
        lastZoneIdRef.current = spawnZone.id;
        onZoneChange(spawnZone);
      }
      return;
    }

    const pendingCorrection = pendingCorrectionRef.current;
    if (pendingCorrection) {
      pendingCorrectionRef.current = null;
      const centerY = pendingCorrection.y + PLAYER_CENTER_Y_OFFSET;
      rigidBody.setTranslation(
        { x: pendingCorrection.x, y: centerY, z: pendingCorrection.z },
        true,
      );
      rigidBody.setNextKinematicTranslation({
        x: pendingCorrection.x,
        y: centerY,
        z: pendingCorrection.z,
      });
      camera.position.set(
        pendingCorrection.x,
        pendingCorrection.y + PLAYER_EYE_HEIGHT,
        pendingCorrection.z,
      );
      camera.rotation.order = "YXZ";
      camera.rotation.y = pendingCorrection.yaw;
      const correctedTransform: PlayerTransform = {
        x: pendingCorrection.x,
        y: pendingCorrection.y,
        z: pendingCorrection.z,
        yaw: pendingCorrection.yaw,
      };
      localTransformRef.current = correctedTransform;
      lastSentTransformRef.current = correctedTransform;
      lastSentAtRef.current = performance.now();
      const correctedZone = getZoneAtPosition(correctedTransform.x, correctedTransform.z);
      if (correctedZone.id !== lastZoneIdRef.current) {
        lastZoneIdRef.current = correctedZone.id;
        onZoneChange(correctedZone);
      }
      return;
    }

    const forwardVec = forwardVecRef.current;
    const rightVec = rightVecRef.current;
    const moveDir = moveDirRef.current;

    camera.getWorldDirection(forwardVec);
    forwardVec.y = 0;
    if (forwardVec.lengthSq() > 1e-6) {
      forwardVec.normalize();
    } else {
      forwardVec.set(0, 0, -1);
    }

    rightVec.crossVectors(forwardVec, UP_AXIS).normalize();
    const yaw = Math.atan2(-forwardVec.x, -forwardVec.z);

    moveDir.set(0, 0, 0);
    if (isLockedRef.current) {
      const keys = keysRef.current;
      if (keys.forward) moveDir.add(forwardVec);
      if (keys.backward) moveDir.sub(forwardVec);
      if (keys.right) moveDir.add(rightVec);
      if (keys.left) moveDir.sub(rightVec);
    }

    const clampedDt = Math.min(delta, 0.1);
    const currentPos = rigidBody.translation();
    let nextX = currentPos.x;
    let nextY = currentPos.y;
    let nextZ = currentPos.z;

    if (moveDir.lengthSq() > 1e-6) {
      moveDir.normalize().multiplyScalar(PLAYER_WALK_SPEED * clampedDt);
      controller.computeColliderMovement(collider, {
        x: moveDir.x,
        y: 0,
        z: moveDir.z,
      });
      const computed = controller.computedMovement();
      nextX = currentPos.x + computed.x;
      nextY = currentPos.y + computed.y;
      nextZ = currentPos.z + computed.z;
      rigidBody.setNextKinematicTranslation({ x: nextX, y: nextY, z: nextZ });
    }

    const feetY = nextY - PLAYER_CENTER_Y_OFFSET;
    camera.position.set(nextX, feetY + PLAYER_EYE_HEIGHT, nextZ);

    const nextTransform: PlayerTransform = {
      x: nextX,
      y: feetY,
      z: nextZ,
      yaw,
    };
    localTransformRef.current = nextTransform;

    const currentZone = getZoneAtPosition(nextX, nextZ);
    if (currentZone.id !== lastZoneIdRef.current) {
      lastZoneIdRef.current = currentZone.id;
      onZoneChange(currentZone);
    }

    const nowMs = performance.now();
    if (
      shouldSendMoveUpdate(lastSentAtRef.current, nowMs) &&
      hasTransformChanged(lastSentTransformRef.current, nextTransform)
    ) {
      sendMoveIntent(room, nextTransform);
      lastSentAtRef.current = nowMs;
      lastSentTransformRef.current = nextTransform;
    }
  });

  return (
    <>
      <PointerLockControls
        selector={lockSelector}
        onLock={() => {
          isLockedRef.current = true;
          onLockChange(true);
        }}
        onUnlock={() => {
          isLockedRef.current = false;
          onLockChange(false);
        }}
      />
      <RigidBody
        ref={rigidBodyRef}
        type="kinematicPosition"
        colliders={false}
        position={[0, PLAYER_CENTER_Y_OFFSET, 3.6]}
      >
        <CapsuleCollider
          ref={colliderRef}
          args={[PLAYER_CAPSULE_HALF_HEIGHT, PLAYER_RADIUS]}
        />
      </RigidBody>
    </>
  );
}
