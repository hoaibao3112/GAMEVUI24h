"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { useHumanAssets } from "@/scene/humanoid/HumanAssetsContext";
import {
  getHumanVisualConfig,
  type HumanVisualConfig,
  type HumanVisualId,
} from "@/scene/humanoid/humanoidConfigs";

export interface HumanRigHandles {
  readonly root: THREE.Group | null;
  readonly hip: THREE.Group | null;
  readonly torso: THREE.Group | null;
  readonly head: THREE.Group | null;
  readonly headDetail: THREE.Group | null;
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

export interface HumanLodState {
  detailVisible: boolean;
  shadowsEnabled: boolean;
}

const SHADOW_ELIGIBLE_KEY = "humanShadowEligible";

/**
 * Updates distant human LOD (fine facial/accessory visibility & shadow casting)
 * only when state transitions, avoiding per-frame scene-graph traversal.
 */
export function applyHumanDistanceLod(
  rig: HumanRigHandles,
  lodState: HumanLodState,
  distanceMeters: number,
  detailMaxDistance = 28,
  shadowMaxDistance = 42,
): void {
  const wantDetail = distanceMeters <= detailMaxDistance;
  if (lodState.detailVisible !== wantDetail) {
    lodState.detailVisible = wantDetail;
    if (rig.headDetail) {
      rig.headDetail.visible = wantDetail;
    }
  }

  const wantShadows = distanceMeters <= shadowMaxDistance;
  if (lodState.shadowsEnabled !== wantShadows) {
    lodState.shadowsEnabled = wantShadows;
    if (rig.root) {
      rig.root.traverse((obj) => {
        if (obj instanceof THREE.Mesh && obj.userData[SHADOW_ELIGIBLE_KEY] === true) {
          obj.castShadow = wantShadows;
        }
      });
    }
  }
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

  if (rig.headDetail === null || rig.headDetail.visible) {
    const blinkPeriod = 4.2 + (seed % 1.6);
    const blinkPos = (elapsedSec + seed * 0.7) % blinkPeriod;
    const eyelidScaleY = blinkPos < 0.13 ? 1.0 : 0.05;
    if (rig.leftEyelid && rig.rightEyelid) {
      rig.leftEyelid.scale.y = eyelidScaleY;
      rig.rightEyelid.scale.y = eyelidScaleY;
    }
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

const SHADOW_USER_DATA = { [SHADOW_ELIGIBLE_KEY]: true } as const;

export const StylizedHuman = forwardRef<HumanRigHandles, StylizedHumanProps>(
  function StylizedHuman({ visualId, carryShoulderPole = false }, ref) {
    const { geometries, extraGeometries, textures, materials } = useHumanAssets();
    const cfg = getHumanVisualConfig(visualId);

    const rootRef = useRef<THREE.Group | null>(null);
    const hipRef = useRef<THREE.Group | null>(null);
    const torsoRef = useRef<THREE.Group | null>(null);
    const headRef = useRef<THREE.Group | null>(null);
    const headDetailRef = useRef<THREE.Group | null>(null);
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
        get root() {
          return rootRef.current;
        },
        get hip() {
          return hipRef.current;
        },
        get torso() {
          return torsoRef.current;
        },
        get head() {
          return headRef.current;
        },
        get headDetail() {
          return headDetailRef.current;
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

    const matSet = useMemo(
      () => ({
        pants: materials.getStandard({ color: cfg.pantsColor, roughness: 0.82 }),
        calf: materials.getStandard({ color: calfColor, roughness: 0.84 }),
        shirtTex: materials.getStandard({ map: textures.shirtById[visualId], roughness: 0.82 }),
        shirtSolid: materials.getStandard({ color: cfg.shirtColor, roughness: 0.82 }),
        collar: materials.getStandard({ color: cfg.shirtColor, roughness: 0.8 }),
        forearm: materials.getStandard({ color: forearmColor, roughness: 0.78 }),
        hand: materials.getStandard({ color: handColor, roughness: 0.75 }),
        skin: materials.getStandard({ color: cfg.skinColor, roughness: 0.75 }),
        skinShadow: materials.getStandard({ color: cfg.skinShadow, roughness: 0.75 }),
        face: materials.getStandard({ map: textures.faceById[visualId], roughness: 0.72 }),
        hair: materials.getStandard({ color: cfg.hairColor, roughness: 0.85 }),
        shoe: materials.getStandard({
          color: cfg.shoeStyle === "sneakers" ? cfg.shoeColor : cfg.skinColor,
          roughness: 0.75,
        }),
        sandalStrap: materials.getStandard({ color: cfg.shoeColor, roughness: 0.7 }),
        apronBody: materials.getStandard({ color: "#27201E", roughness: 0.88 }),
        apronPocket: materials.getStandard({ color: "#3A302C", roughness: 0.85 }),
        backpackBody: materials.getStandard({ color: "#2A3E63", roughness: 0.8 }),
        backpackStraps: materials.getStandard({ color: "#253659", roughness: 0.82 }),
        lanyardRibbon: materials.getStandard({ color: "#2E4361", roughness: 0.82 }),
        lanyardBadge: materials.getStandard({ color: "#FFF6E5", roughness: 0.7 }),
        scarfCollar: materials.getStandard({ color: "#D8BC95", roughness: 0.9 }),
        scarfTail: materials.getStandard({ color: "#2E2019", roughness: 0.9 }),
        glasses: materials.getStandard({ color: "#1A1512", roughness: 0.45 }),
        nonLa: materials.getStandard({ color: "#E7C88B", roughness: 0.76 }),
        nonLaStrap: materials.getStandard({ color: "#9E4770", roughness: 0.8 }),
        helmet: materials.getStandard({ color: "#2B8C4E", roughness: 0.35, metalness: 0.1 }),
        fan: materials.getStandard({ color: "#E7C88B", roughness: 0.75 }),
        tray: materials.getStandard({ color: "#2E2019", roughness: 0.45 }),
        coffee: materials.getStandard({ color: "#8B5A2B", roughness: 0.25 }),
        pole: materials.getStandard({ color: "#8B5A2B", roughness: 0.85 }),
        basket: materials.getStandard({ color: "#D99B52", roughness: 0.9 }),
      }),
      [materials, textures, visualId, cfg, calfColor, forearmColor, handColor],
    );

    const accGeom = useMemo(
      () => ({
        apronBody: extraGeometries.box(0.29, 0.5, 0.03),
        apronPocket: extraGeometries.box(0.17, 0.12, 0.015),
        backpackBody: extraGeometries.box(0.26, 0.34, 0.12),
        lanyardBadge: extraGeometries.box(0.068, 0.09, 0.012),
        scarfTorus: extraGeometries.getOrCreate(
          "human:scarfTorus",
          () => new THREE.TorusGeometry(0.105, 0.03, 8, 16),
        ),
        scarfTail: extraGeometries.box(0.085, 0.36, 0.022),
        beard: extraGeometries.cone(0.044, 0.12, 8),
        tray: extraGeometries.cylinder(0.16, 0.14, 0.022, 14),
        coffeeCup: extraGeometries.cylinder(0.04, 0.032, 0.13, 8),
        poleBeam: extraGeometries.box(0.055, 0.045, 1.75),
        poleBasket: extraGeometries.cylinder(0.26, 0.18, 0.28, 10),
      }),
      [extraGeometries],
    );

    return (
      <group ref={rootRef} scale={[cfg.heightScale, cfg.heightScale, cfg.heightScale]}>
        <group ref={hipRef} position={[0, 0.78, 0]}>
          {/* Pelvis / Shorts */}
          <mesh
            geometry={geometries.pelvis}
            material={matSet.pants}
            castShadow
            userData={SHADOW_USER_DATA}
          />

          {/* Upper Body / Torso */}
          <group ref={torsoRef} position={[0, 0.04, 0]}>
            <mesh
              geometry={geometries.torso}
              material={matSet.shirtTex}
              position={[0, 0.24, 0]}
              castShadow
              userData={SHADOW_USER_DATA}
            />

            {/* Shirt Collar */}
            <mesh
              geometry={geometries.collar}
              material={matSet.collar}
              position={[0, 0.5, 0]}
            />

            {/* Owner Kitchen Apron */}
            {cfg.hasApron ? (
              <group position={[0, 0.16, -0.145]}>
                <mesh
                  geometry={accGeom.apronBody}
                  material={matSet.apronBody}
                  castShadow
                  userData={SHADOW_USER_DATA}
                />
                <mesh
                  geometry={accGeom.apronPocket}
                  material={matSet.apronPocket}
                  position={[0, -0.05, -0.018]}
                />
              </group>
            ) : null}

            {/* Student Backpack */}
            {cfg.hasBackpack ? (
              <group>
                <mesh
                  geometry={accGeom.backpackBody}
                  material={matSet.backpackBody}
                  position={[0, 0.26, 0.165]}
                  castShadow
                  userData={SHADOW_USER_DATA}
                />
                <mesh
                  geometry={geometries.backpackStraps}
                  material={matSet.backpackStraps}
                />
              </group>
            ) : null}

            {/* Office ID Lanyard */}
            {cfg.hasLanyard ? (
              <group position={[0, 0.28, -0.145]}>
                <mesh
                  geometry={geometries.lanyardStraps}
                  material={matSet.lanyardRibbon}
                />
                <mesh
                  geometry={accGeom.lanyardBadge}
                  material={matSet.lanyardBadge}
                  position={[0, -0.02, -0.008]}
                />
              </group>
            ) : null}

            {/* Grandma Checkered Scarf (Khăn rằn) */}
            {cfg.hasScarf ? (
              <group>
                <mesh
                  geometry={accGeom.scarfTorus}
                  material={matSet.scarfCollar}
                  position={[0, 0.47, 0]}
                  rotation={[Math.PI / 2, 0, 0]}
                />
                <mesh
                  geometry={accGeom.scarfTail}
                  material={matSet.scarfTail}
                  position={[0.04, 0.26, -0.15]}
                  rotation={[0, 0, -0.08]}
                />
              </group>
            ) : null}

            {/* Neck & Sculpted Facial Head */}
            <mesh geometry={geometries.neck} material={matSet.skin} position={[0, 0.54, 0]} />

            <group ref={headRef} position={[0, 0.66, 0]}>
              <mesh
                geometry={geometries.head}
                material={matSet.face}
                castShadow
                userData={SHADOW_USER_DATA}
              />

              {/* Fine facial details hidden automatically when far away */}
              <group ref={headDetailRef}>
                <mesh
                  geometry={geometries.nose}
                  material={matSet.skinShadow}
                  position={[0, -0.012, -0.154]}
                />
                <mesh geometry={geometries.ears} material={matSet.skin} />

                {/* Blinking Eyelids */}
                <mesh
                  ref={leftEyelidRef}
                  geometry={geometries.eyelid}
                  material={matSet.skinShadow}
                  position={[-0.052, 0.025, -0.145]}
                  scale={[1, 0.05, 1]}
                />
                <mesh
                  ref={rightEyelidRef}
                  geometry={geometries.eyelid}
                  material={matSet.skinShadow}
                  position={[0.052, 0.025, -0.145]}
                  scale={[1, 0.05, 1]}
                />

                {/* Elder 3D Chin Beard */}
                {cfg.beard3D ? (
                  <mesh
                    geometry={accGeom.beard}
                    material={matSet.hair}
                    position={[0, -0.145, -0.105]}
                  />
                ) : null}

                {/* Black Spectacles (Office persona) */}
                {cfg.hasGlasses ? (
                  <mesh
                    geometry={geometries.glassesFrame}
                    material={matSet.glasses}
                    position={[0, 0.024, -0.156]}
                  />
                ) : null}
              </group>

              {/* Sculpted Hair Volume */}
              <mesh
                geometry={geometries.hairByStyle[cfg.hairStyle]}
                material={matSet.hair}
                castShadow
                userData={SHADOW_USER_DATA}
              />

              {/* Nón Lá + Plum Chin Strap */}
              {cfg.hatStyle === "non_la" ? (
                <group position={[0, 0.125, 0.015]}>
                  <mesh
                    geometry={geometries.nonLa}
                    material={matSet.nonLa}
                    castShadow
                    userData={SHADOW_USER_DATA}
                  />
                  <mesh
                    geometry={geometries.nonLaChinStrap}
                    material={matSet.nonLaStrap}
                    position={[0, -0.09, 0]}
                  />
                </group>
              ) : null}

              {/* Commuter Helmet (Driver) */}
              {cfg.hatStyle === "driver_helmet" ? (
                <mesh
                  geometry={geometries.helmet}
                  material={matSet.helmet}
                  castShadow
                  userData={SHADOW_USER_DATA}
                />
              ) : null}
            </group>

            {/* Left Arm */}
            <group ref={leftShoulderRef} position={[-0.215, 0.44, 0]}>
              <mesh
                geometry={geometries.upperArm}
                material={matSet.shirtSolid}
                castShadow
                userData={SHADOW_USER_DATA}
              />
              <group ref={leftElbowRef} position={[0, -0.26, 0]}>
                <mesh
                  geometry={geometries.forearm}
                  material={matSet.forearm}
                  castShadow
                  userData={SHADOW_USER_DATA}
                />
                <mesh
                  geometry={geometries.hand}
                  material={matSet.hand}
                  position={[0, -0.23, 0]}
                />
              </group>
            </group>

            {/* Right Arm + Hand Props */}
            <group ref={rightShoulderRef} position={[0.215, 0.44, 0]}>
              <mesh
                geometry={geometries.upperArm}
                material={matSet.shirtSolid}
                castShadow
                userData={SHADOW_USER_DATA}
              />
              <group ref={rightElbowRef} position={[0, -0.26, 0]}>
                <mesh
                  geometry={geometries.forearm}
                  material={matSet.forearm}
                  castShadow
                  userData={SHADOW_USER_DATA}
                />
                <mesh
                  geometry={geometries.hand}
                  material={matSet.hand}
                  position={[0, -0.23, 0]}
                />

                {cfg.handProp === "fan" ? (
                  <mesh
                    geometry={geometries.paperFan}
                    material={matSet.fan}
                    position={[0.02, -0.28, -0.09]}
                    rotation={[0.4, 0.25, -0.3]}
                  />
                ) : null}

                {cfg.handProp === "coffee_tray" ? (
                  <group position={[-0.04, -0.26, -0.18]}>
                    <mesh geometry={accGeom.tray} material={matSet.tray} />
                    <mesh
                      geometry={accGeom.coffeeCup}
                      material={matSet.coffee}
                      position={[0, 0.08, 0]}
                    />
                  </group>
                ) : null}
              </group>
            </group>

            {/* Optional Street Vendor Shoulder Pole (Quang gánh) */}
            {carryShoulderPole ? (
              <group position={[0.23, 0.49, 0]}>
                <mesh
                  geometry={accGeom.poleBeam}
                  material={matSet.pole}
                  castShadow
                  userData={SHADOW_USER_DATA}
                />
                <mesh
                  geometry={accGeom.poleBasket}
                  material={matSet.basket}
                  position={[0, -0.45, -0.78]}
                  castShadow
                  userData={SHADOW_USER_DATA}
                />
                <mesh
                  geometry={accGeom.poleBasket}
                  material={matSet.basket}
                  position={[0, -0.45, 0.78]}
                  castShadow
                  userData={SHADOW_USER_DATA}
                />
              </group>
            ) : null}
          </group>

          {/* Left Leg */}
          <group ref={leftHipRef} position={[-0.088, -0.02, 0]}>
            <mesh
              geometry={geometries.thigh}
              material={matSet.pants}
              castShadow
              userData={SHADOW_USER_DATA}
            />
            <group ref={leftKneeRef} position={[0, -0.35, 0]}>
              <mesh
                geometry={geometries.calf}
                material={matSet.calf}
                castShadow
                userData={SHADOW_USER_DATA}
              />
              <group position={[0, -0.41, 0]}>
                <mesh
                  geometry={geometries.shoe}
                  material={matSet.shoe}
                  castShadow
                  userData={SHADOW_USER_DATA}
                />
                {cfg.shoeStyle !== "sneakers" ? (
                  <mesh geometry={geometries.sandalStrap} material={matSet.sandalStrap} />
                ) : null}
              </group>
            </group>
          </group>

          {/* Right Leg */}
          <group ref={rightHipRef} position={[0.088, -0.02, 0]}>
            <mesh
              geometry={geometries.thigh}
              material={matSet.pants}
              castShadow
              userData={SHADOW_USER_DATA}
            />
            <group ref={rightKneeRef} position={[0, -0.35, 0]}>
              <mesh
                geometry={geometries.calf}
                material={matSet.calf}
                castShadow
                userData={SHADOW_USER_DATA}
              />
              <group position={[0, -0.41, 0]}>
                <mesh
                  geometry={geometries.shoe}
                  material={matSet.shoe}
                  castShadow
                  userData={SHADOW_USER_DATA}
                />
                {cfg.shoeStyle !== "sneakers" ? (
                  <mesh geometry={geometries.sandalStrap} material={matSet.sandalStrap} />
                ) : null}
              </group>
            </group>
          </group>
        </group>
      </group>
    );
  },
);
