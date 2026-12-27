"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import type * as THREE from "three";
import { useHumanAssets } from "@/scene/humanoid/HumanAssetsContext";
import {
  getHumanVisualConfig,
  type HumanVisualConfig,
  type HumanVisualId,
} from "@/scene/humanoid/humanoidConfigs";

export interface HumanRigHandles {
  readonly hip: THREE.Group | null;
  readonly torso: THREE.Group | null;
  readonly head: THREE.Group | null;
  readonly leftEyelid: THREE.Mesh | null;
  readonly rightEyelid: THREE.Mesh | null;
  readonly leftShoulder: THREE.Group | null;
  readonly leftElbow: THREE.Group | null;
  readonly rightShoulder: THREE.Group | null;
  readonly rightElbow: THREE.Group | null;
  readonly leftHip: THREE.Group | null;
  readonly leftKnee: THREE.Group | null;
  readonly rightHip: THREE.Group | null;
  readonly rightKnee: THREE.Group | null;
}

function isLongSleeve(cfg: HumanVisualConfig): boolean {
  return (
    cfg.id === "girl" ||
    cfg.id === "elder" ||
    cfg.id === "driver" ||
    cfg.id === "grandma"
  );
}

function isShortPants(cfg: HumanVisualConfig): boolean {
  return cfg.id === "youth";
}

export interface HumanAnimState {
  walkCycle: number;
  walkBlend: number;
}

/**
 * Pure joint-animation updater called inside existing `useFrame` loops.
 * Avoids extra `useFrame` hooks and per-frame allocations.
 */
export function updateHumanRigAnimation(
  rig: HumanRigHandles,
  animState: HumanAnimState,
  speedMetersPerSec: number,
  dtSec: number,
  elapsedSec: number,
  seed: number,
  hasPropRightArm: boolean,
): void {
  const targetBlend = Math.min(1, Math.max(0, speedMetersPerSec / 2.2));
  animState.walkBlend += (targetBlend - animState.walkBlend) * Math.min(1, dtSec * 10);

  if (animState.walkBlend > 0.02) {
    const cadence = Math.max(4.5, speedMetersPerSec * 2.4);
    animState.walkCycle += dtSec * cadence;
  }

  const blend = animState.walkBlend;
  const phase = animState.walkCycle;
  const stride = Math.sin(phase);
  const absCos = Math.abs(Math.cos(phase));

  // Hip vertical bounce while walking + gentle idle breathing
  const breath = Math.sin(elapsedSec * 2.1 + seed) * 0.008;
  if (rig.hip) {
    rig.hip.position.y = 0.78 + absCos * 0.032 * blend + breath * 0.5;
    rig.hip.rotation.y = Math.cos(phase) * 0.05 * blend;
  }

  if (rig.torso) {
    rig.torso.rotation.x = 0.04 * blend;
    rig.torso.rotation.y = -Math.cos(phase) * 0.06 * blend;
    rig.torso.position.y = 0.04 + breath;
  }

  // Subtle head scan & blink
  if (rig.head) {
    rig.head.rotation.y = Math.sin(elapsedSec * 0.7 + seed * 1.3) * 0.07 * (1 - blend * 0.6);
    rig.head.rotation.x = Math.sin(elapsedSec * 1.2 + seed) * 0.03;
  }

  const blinkPeriod = 4.2 + (seed % 1.6);
  const blinkPos = (elapsedSec + seed * 0.7) % blinkPeriod;
  const eyelidScaleY = blinkPos < 0.13 ? 1.0 : 0.05;
  if (rig.leftEyelid && rig.rightEyelid) {
    rig.leftEyelid.scale.y = eyelidScaleY;
    rig.rightEyelid.scale.y = eyelidScaleY;
  }

  // Legs: +X rotation swings leg forward (-Z), knee bends backward (-X)
  const thighAmp = 0.56 * blend;
  if (rig.leftHip && rig.rightHip) {
    rig.leftHip.rotation.x = stride * thighAmp;
    rig.rightHip.rotation.x = -stride * thighAmp;
  }
  if (rig.leftKnee && rig.rightKnee) {
    rig.leftKnee.rotation.x = -Math.max(0, -stride * 0.72 + 0.12) * blend;
    rig.rightKnee.rotation.x = -Math.max(0, stride * 0.72 + 0.12) * blend;
  }

  // Arms swing opposite legs; keep right arm carrying prop steady if holding tray/pole/fan
  const armAmp = 0.48 * blend;
  if (rig.leftShoulder) {
    rig.leftShoulder.rotation.x = -stride * armAmp;
    rig.leftShoulder.rotation.z = -0.08;
  }
  if (rig.leftElbow) {
    rig.leftElbow.rotation.x = 0.15 + Math.max(0, -stride) * 0.35 * blend;
  }

  if (rig.rightShoulder) {
    if (hasPropRightArm) {
      rig.rightShoulder.rotation.x = 0.48 + Math.sin(elapsedSec * 1.8 + seed) * 0.05;
      rig.rightShoulder.rotation.z = 0.06;
    } else {
      rig.rightShoulder.rotation.x = stride * armAmp;
      rig.rightShoulder.rotation.z = 0.08;
    }
  }
  if (rig.rightElbow) {
    rig.rightElbow.rotation.x = hasPropRightArm
      ? 0.92
      : 0.15 + Math.max(0, stride) * 0.35 * blend;
  }
}

interface StylizedHumanProps {
  readonly visualId: HumanVisualId;
  readonly carryShoulderPole?: boolean;
}

export const StylizedHuman = forwardRef<HumanRigHandles, StylizedHumanProps>(
  function StylizedHuman({ visualId, carryShoulderPole = false }, ref) {
    const { geometries, textures } = useHumanAssets();
    const cfg = getHumanVisualConfig(visualId);

    const hipRef = useRef<THREE.Group | null>(null);
    const torsoRef = useRef<THREE.Group | null>(null);
    const headRef = useRef<THREE.Group | null>(null);
    const leftEyelidRef = useRef<THREE.Mesh | null>(null);
    const rightEyelidRef = useRef<THREE.Mesh | null>(null);
    const leftShoulderRef = useRef<THREE.Group | null>(null);
    const leftElbowRef = useRef<THREE.Group | null>(null);
    const rightShoulderRef = useRef<THREE.Group | null>(null);
    const rightElbowRef = useRef<THREE.Group | null>(null);
    const leftHipRef = useRef<THREE.Group | null>(null);
    const leftKneeRef = useRef<THREE.Group | null>(null);
    const rightHipRef = useRef<THREE.Group | null>(null);
    const rightKneeRef = useRef<THREE.Group | null>(null);

    useImperativeHandle(
      ref,
      () => ({
        get hip() {
          return hipRef.current;
        },
        get torso() {
          return torsoRef.current;
        },
        get head() {
          return headRef.current;
        },
        get leftEyelid() {
          return leftEyelidRef.current;
        },
        get rightEyelid() {
          return rightEyelidRef.current;
        },
        get leftShoulder() {
          return leftShoulderRef.current;
        },
        get leftElbow() {
          return leftElbowRef.current;
        },
        get rightShoulder() {
          return rightShoulderRef.current;
        },
        get rightElbow() {
          return rightElbowRef.current;
        },
        get leftHip() {
          return leftHipRef.current;
        },
        get leftKnee() {
          return leftKneeRef.current;
        },
        get rightHip() {
          return rightHipRef.current;
        },
        get rightKnee() {
          return rightKneeRef.current;
        },
      }),
      [],
    );

    const longSleeves = isLongSleeve(cfg);
    const shortPants = isShortPants(cfg);
    const forearmColor = longSleeves ? cfg.shirtColor : cfg.skinColor;
    const calfColor = shortPants ? cfg.skinColor : cfg.pantsColor;
    const handColor = cfg.id === "driver" ? "#2E2826" : cfg.skinColor;

    return (
      <group scale={[cfg.heightScale, cfg.heightScale, cfg.heightScale]}>
        <group ref={hipRef} position={[0, 0.78, 0]}>
          {/* Pelvis / Shorts */}
          <mesh geometry={geometries.pelvis} castShadow>
            <meshStandardMaterial color={cfg.pantsColor} roughness={0.82} />
          </mesh>

          {/* Upper Body / Torso */}
          <group ref={torsoRef} position={[0, 0.04, 0]}>
            <mesh geometry={geometries.torso} position={[0, 0.24, 0]} castShadow>
              <meshStandardMaterial map={textures.shirtById[visualId]} roughness={0.82} />
            </mesh>

            {/* Shirt Collar */}
            <mesh geometry={geometries.collar} position={[0, 0.5, 0]} castShadow>
              <meshStandardMaterial color={cfg.shirtColor} roughness={0.8} />
            </mesh>

            {/* Owner Kitchen Apron */}
            {cfg.hasApron ? (
              <group position={[0, 0.16, -0.145]}>
                <mesh castShadow>
                  <boxGeometry args={[0.29, 0.5, 0.03]} />
                  <meshStandardMaterial color="#27201E" roughness={0.88} />
                </mesh>
                <mesh position={[0, -0.05, -0.018]}>
                  <boxGeometry args={[0.17, 0.12, 0.015]} />
                  <meshStandardMaterial color="#3A302C" roughness={0.85} />
                </mesh>
              </group>
            ) : null}

            {/* Student Backpack */}
            {cfg.hasBackpack ? (
              <group>
                <mesh position={[0, 0.26, 0.165]} castShadow>
                  <boxGeometry args={[0.26, 0.34, 0.12]} />
                  <meshStandardMaterial color="#2A3E63" roughness={0.8} />
                </mesh>
                <mesh position={[-0.095, 0.28, -0.115]} castShadow>
                  <boxGeometry args={[0.042, 0.34, 0.045]} />
                  <meshStandardMaterial color="#253659" />
                </mesh>
                <mesh position={[0.095, 0.28, -0.115]} castShadow>
                  <boxGeometry args={[0.042, 0.34, 0.045]} />
                  <meshStandardMaterial color="#253659" />
                </mesh>
              </group>
            ) : null}

            {/* Office ID Lanyard */}
            {cfg.hasLanyard ? (
              <group position={[0, 0.28, -0.145]}>
                <mesh position={[-0.038, 0.1, 0]} rotation={[0, 0, -0.3]}>
                  <boxGeometry args={[0.02, 0.22, 0.012]} />
                  <meshStandardMaterial color="#2E4361" />
                </mesh>
                <mesh position={[0.038, 0.1, 0]} rotation={[0, 0, 0.3]}>
                  <boxGeometry args={[0.02, 0.22, 0.012]} />
                  <meshStandardMaterial color="#2E4361" />
                </mesh>
                <mesh position={[0, -0.02, -0.008]} castShadow>
                  <boxGeometry args={[0.068, 0.09, 0.012]} />
                  <meshStandardMaterial color="#FFF6E5" />
                </mesh>
              </group>
            ) : null}

            {/* Grandma Checkered Scarf (Khăn rằn) */}
            {cfg.hasScarf ? (
              <group>
                <mesh position={[0, 0.47, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <torusGeometry args={[0.105, 0.03, 8, 16]} />
                  <meshStandardMaterial color="#D8BC95" roughness={0.9} />
                </mesh>
                <mesh position={[0.04, 0.26, -0.15]} rotation={[0, 0, -0.08]}>
                  <boxGeometry args={[0.085, 0.36, 0.022]} />
                  <meshStandardMaterial color="#2E2019" roughness={0.9} />
                </mesh>
              </group>
            ) : null}

            {/* Neck & Sculpted Facial Head */}
            <mesh geometry={geometries.neck} position={[0, 0.54, 0]} castShadow>
              <meshStandardMaterial color={cfg.skinColor} roughness={0.75} />
            </mesh>

            <group ref={headRef} position={[0, 0.66, 0]}>
              <mesh geometry={geometries.head} castShadow>
                <meshStandardMaterial map={textures.faceById[visualId]} roughness={0.72} />
              </mesh>
              <mesh
                geometry={geometries.nose}
                position={[0, -0.012, -0.154]}
                castShadow
              >
                <meshStandardMaterial color={cfg.skinShadow} roughness={0.75} />
              </mesh>
              <mesh geometry={geometries.ear} position={[-0.142, -0.004, 0.01]}>
                <meshStandardMaterial color={cfg.skinColor} roughness={0.75} />
              </mesh>
              <mesh geometry={geometries.ear} position={[0.142, -0.004, 0.01]}>
                <meshStandardMaterial color={cfg.skinColor} roughness={0.75} />
              </mesh>

              {/* Blinking Eyelids */}
              <mesh
                ref={leftEyelidRef}
                geometry={geometries.eyelid}
                position={[-0.052, 0.025, -0.145]}
                scale={[1, 0.05, 1]}
              >
                <meshStandardMaterial color={cfg.skinShadow} roughness={0.75} />
              </mesh>
              <mesh
                ref={rightEyelidRef}
                geometry={geometries.eyelid}
                position={[0.052, 0.025, -0.145]}
                scale={[1, 0.05, 1]}
              >
                <meshStandardMaterial color={cfg.skinShadow} roughness={0.75} />
              </mesh>

              {/* Sculpted Hair Volume */}
              <mesh geometry={geometries.hairByStyle[cfg.hairStyle]} castShadow>
                <meshStandardMaterial color={cfg.hairColor} roughness={0.85} />
              </mesh>

              {/* Elder 3D Chin Beard */}
              {cfg.beard3D ? (
                <mesh position={[0, -0.145, -0.105]} castShadow>
                  <coneGeometry args={[0.044, 0.12, 8]} />
                  <meshStandardMaterial color={cfg.hairColor} roughness={0.85} />
                </mesh>
              ) : null}

              {/* Black Spectacles (Office persona) */}
              {cfg.hasGlasses ? (
                <group position={[0, 0.024, -0.156]}>
                  {[-0.048, 0.048].map((lx) => (
                    <group key={`lens-${lx}`} position={[lx, 0, 0]}>
                      <mesh position={[0, 0.017, 0]}>
                        <boxGeometry args={[0.056, 0.007, 0.012]} />
                        <meshStandardMaterial color="#1A1512" />
                      </mesh>
                      <mesh position={[0, -0.017, 0]}>
                        <boxGeometry args={[0.056, 0.007, 0.012]} />
                        <meshStandardMaterial color="#1A1512" />
                      </mesh>
                      <mesh position={[-0.025, 0, 0]}>
                        <boxGeometry args={[0.007, 0.036, 0.012]} />
                        <meshStandardMaterial color="#1A1512" />
                      </mesh>
                      <mesh position={[0.025, 0, 0]}>
                        <boxGeometry args={[0.007, 0.036, 0.012]} />
                        <meshStandardMaterial color="#1A1512" />
                      </mesh>
                    </group>
                  ))}
                  <mesh>
                    <boxGeometry args={[0.034, 0.008, 0.01]} />
                    <meshStandardMaterial color="#1A1512" />
                  </mesh>
                </group>
              ) : null}

              {/* Nón Lá + Plum Chin Strap */}
              {cfg.hatStyle === "non_la" ? (
                <group position={[0, 0.125, 0.015]}>
                  <mesh geometry={geometries.nonLa} castShadow>
                    <meshStandardMaterial color="#E7C88B" roughness={0.76} />
                  </mesh>
                  <mesh geometry={geometries.nonLaChinStrap} position={[0, -0.09, 0]}>
                    <meshStandardMaterial color="#9E4770" roughness={0.8} />
                  </mesh>
                </group>
              ) : null}

              {/* Commuter Helmet (Driver) */}
              {cfg.hatStyle === "driver_helmet" ? (
                <mesh geometry={geometries.helmet} castShadow>
                  <meshStandardMaterial color="#2B8C4E" roughness={0.35} metalness={0.1} />
                </mesh>
              ) : null}
            </group>

            {/* Left Arm */}
            <group ref={leftShoulderRef} position={[-0.215, 0.44, 0]}>
              <mesh geometry={geometries.upperArm} castShadow>
                <meshStandardMaterial color={cfg.shirtColor} roughness={0.82} />
              </mesh>
              <group ref={leftElbowRef} position={[0, -0.26, 0]}>
                <mesh geometry={geometries.forearm} castShadow>
                  <meshStandardMaterial color={forearmColor} roughness={0.78} />
                </mesh>
                <mesh geometry={geometries.hand} position={[0, -0.23, 0]} castShadow>
                  <meshStandardMaterial color={handColor} roughness={0.75} />
                </mesh>
              </group>
            </group>

            {/* Right Arm + Hand Props */}
            <group ref={rightShoulderRef} position={[0.215, 0.44, 0]}>
              <mesh geometry={geometries.upperArm} castShadow>
                <meshStandardMaterial color={cfg.shirtColor} roughness={0.82} />
              </mesh>
              <group ref={rightElbowRef} position={[0, -0.26, 0]}>
                <mesh geometry={geometries.forearm} castShadow>
                  <meshStandardMaterial color={forearmColor} roughness={0.78} />
                </mesh>
                <mesh geometry={geometries.hand} position={[0, -0.23, 0]} castShadow>
                  <meshStandardMaterial color={handColor} roughness={0.75} />
                </mesh>

                {cfg.handProp === "fan" ? (
                  <mesh
                    geometry={geometries.paperFan}
                    position={[0.02, -0.28, -0.09]}
                    rotation={[0.4, 0.25, -0.3]}
                    castShadow
                  >
                    <meshStandardMaterial color="#E7C88B" roughness={0.75} />
                  </mesh>
                ) : null}

                {cfg.handProp === "coffee_tray" ? (
                  <group position={[-0.04, -0.26, -0.18]}>
                    <mesh castShadow>
                      <cylinderGeometry args={[0.16, 0.14, 0.022, 14]} />
                      <meshStandardMaterial color="#2E2019" roughness={0.45} />
                    </mesh>
                    <mesh position={[0, 0.08, 0]} castShadow>
                      <cylinderGeometry args={[0.04, 0.032, 0.13, 8]} />
                      <meshStandardMaterial color="#8B5A2B" roughness={0.25} />
                    </mesh>
                  </group>
                ) : null}
              </group>
            </group>

            {/* Optional Street Vendor Shoulder Pole (Quang gánh) */}
            {carryShoulderPole ? (
              <group position={[0.23, 0.49, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.055, 0.045, 1.75]} />
                  <meshStandardMaterial color="#8B5A2B" roughness={0.85} />
                </mesh>
                <mesh position={[0, -0.45, -0.78]} castShadow>
                  <cylinderGeometry args={[0.26, 0.18, 0.28, 10]} />
                  <meshStandardMaterial color="#D99B52" roughness={0.9} />
                </mesh>
                <mesh position={[0, -0.45, 0.78]} castShadow>
                  <cylinderGeometry args={[0.26, 0.18, 0.28, 10]} />
                  <meshStandardMaterial color="#D99B52" roughness={0.9} />
                </mesh>
              </group>
            ) : null}
          </group>

          {/* Left Leg */}
          <group ref={leftHipRef} position={[-0.088, -0.02, 0]}>
            <mesh geometry={geometries.thigh} castShadow>
              <meshStandardMaterial color={cfg.pantsColor} roughness={0.85} />
            </mesh>
            <group ref={leftKneeRef} position={[0, -0.35, 0]}>
              <mesh geometry={geometries.calf} castShadow>
                <meshStandardMaterial color={calfColor} roughness={0.84} />
              </mesh>
              <group position={[0, -0.41, 0]}>
                <mesh geometry={geometries.shoe} castShadow>
                  <meshStandardMaterial
                    color={cfg.shoeStyle === "sneakers" ? cfg.shoeColor : cfg.skinColor}
                    roughness={0.75}
                  />
                </mesh>
                {cfg.shoeStyle !== "sneakers" ? (
                  <mesh geometry={geometries.sandalStrap} castShadow>
                    <meshStandardMaterial color={cfg.shoeColor} roughness={0.7} />
                  </mesh>
                ) : null}
              </group>
            </group>
          </group>

          {/* Right Leg */}
          <group ref={rightHipRef} position={[0.088, -0.02, 0]}>
            <mesh geometry={geometries.thigh} castShadow>
              <meshStandardMaterial color={cfg.pantsColor} roughness={0.85} />
            </mesh>
            <group ref={rightKneeRef} position={[0, -0.35, 0]}>
              <mesh geometry={geometries.calf} castShadow>
                <meshStandardMaterial color={calfColor} roughness={0.84} />
              </mesh>
              <group position={[0, -0.41, 0]}>
                <mesh geometry={geometries.shoe} castShadow>
                  <meshStandardMaterial
                    color={cfg.shoeStyle === "sneakers" ? cfg.shoeColor : cfg.skinColor}
                    roughness={0.75}
                  />
                </mesh>
                {cfg.shoeStyle !== "sneakers" ? (
                  <mesh geometry={geometries.sandalStrap} castShadow>
                    <meshStandardMaterial color={cfg.shoeColor} roughness={0.7} />
                  </mesh>
                ) : null}
              </group>
            </group>
          </group>
        </group>
      </group>
    );
  },
);
