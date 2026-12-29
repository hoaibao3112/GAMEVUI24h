"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

const SUN_OFFSET = new THREE.Vector3(-34, 34, 28);
const SHADOW_FRUSTUM_HALF = 44;
const SHADOW_MAP_SIZE = 2048;
const TEXEL_WORLD_SIZE = (SHADOW_FRUSTUM_HALF * 2) / SHADOW_MAP_SIZE;

const UP_AXIS = new THREE.Vector3(0, 1, 0);
const LIGHT_FORWARD = SUN_OFFSET.clone().negate().normalize();
const LIGHT_RIGHT = new THREE.Vector3().crossVectors(LIGHT_FORWARD, UP_AXIS).normalize();
const LIGHT_UP = new THREE.Vector3().crossVectors(LIGHT_RIGHT, LIGHT_FORWARD).normalize();

/**
 * Golden-hour directional sun light whose shadow frustum follows the camera
 * with light-space texel snapping to eliminate shadow edge shimmer.
 */
export function FollowSunLight() {
  const { scene } = useThree();
  const lightRef = useRef<THREE.DirectionalLight | null>(null);
  const scratchTargetRef = useRef(new THREE.Vector3());

  useEffect(() => {
    const light = lightRef.current;
    if (!light) {
      return;
    }
    scene.add(light.target);
    return () => {
      scene.remove(light.target);
    };
  }, [scene]);

  useFrame(({ camera }) => {
    const light = lightRef.current;
    if (!light) {
      return;
    }

    const rawPos = scratchTargetRef.current.set(camera.position.x, 0, camera.position.z);
    const projRight = rawPos.dot(LIGHT_RIGHT);
    const projUp = rawPos.dot(LIGHT_UP);
    const projForward = rawPos.dot(LIGHT_FORWARD);

    const snappedRight = Math.round(projRight / TEXEL_WORLD_SIZE) * TEXEL_WORLD_SIZE;
    const snappedUp = Math.round(projUp / TEXEL_WORLD_SIZE) * TEXEL_WORLD_SIZE;

    light.target.position
      .set(0, 0, 0)
      .addScaledVector(LIGHT_RIGHT, snappedRight)
      .addScaledVector(LIGHT_UP, snappedUp)
      .addScaledVector(LIGHT_FORWARD, projForward);

    light.position.copy(light.target.position).add(SUN_OFFSET);
    light.target.updateMatrixWorld();
  });

  return (
    <directionalLight
      ref={lightRef}
      position={[-34, 34, 28]}
      intensity={1.8}
      color="#FFDA9E"
      castShadow
      shadow-bias={-0.0005}
      shadow-normalBias={0.02}
      shadow-mapSize-width={SHADOW_MAP_SIZE}
      shadow-mapSize-height={SHADOW_MAP_SIZE}
      shadow-camera-left={-SHADOW_FRUSTUM_HALF}
      shadow-camera-right={SHADOW_FRUSTUM_HALF}
      shadow-camera-top={SHADOW_FRUSTUM_HALF}
      shadow-camera-bottom={-SHADOW_FRUSTUM_HALF}
      shadow-camera-near={1}
      shadow-camera-far={150}
    />
  );
}
