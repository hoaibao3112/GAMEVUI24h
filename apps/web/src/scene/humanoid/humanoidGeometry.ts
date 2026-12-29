import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { HairStyle } from "@/scene/humanoid/humanoidConfigs";

export interface HumanoidGeometryPool {
  readonly head: THREE.BufferGeometry;
  readonly nose: THREE.BufferGeometry;
  readonly ears: THREE.BufferGeometry;
  readonly eyelid: THREE.BufferGeometry;
  readonly glassesFrame: THREE.BufferGeometry;
  readonly backpackStraps: THREE.BufferGeometry;
  readonly lanyardStraps: THREE.BufferGeometry;
  readonly neck: THREE.BufferGeometry;
  readonly torso: THREE.BufferGeometry;
  readonly pelvis: THREE.BufferGeometry;
  readonly collar: THREE.BufferGeometry;
  readonly upperArm: THREE.BufferGeometry;
  readonly forearm: THREE.BufferGeometry;
  readonly hand: THREE.BufferGeometry;
  readonly thigh: THREE.BufferGeometry;
  readonly calf: THREE.BufferGeometry;
  readonly shoe: THREE.BufferGeometry;
  readonly sandalStrap: THREE.BufferGeometry;
  readonly nonLa: THREE.BufferGeometry;
  readonly nonLaChinStrap: THREE.BufferGeometry;
  readonly helmet: THREE.BufferGeometry;
  readonly hairByStyle: Record<HairStyle, THREE.BufferGeometry>;
  readonly paperFan: THREE.BufferGeometry;
  dispose: () => void;
}

export function mergeNormalizedParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const nonIndexed = parts.map((part) => {
    const clean = part.index ? part.toNonIndexed() : part.clone();
    if (!clean.getAttribute("uv")) {
      const count = clean.getAttribute("position").count;
      clean.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    }
    if (!clean.getAttribute("normal")) {
      clean.computeVertexNormals();
    }
    return clean;
  });

  const merged = mergeGeometries(nonIndexed, false);
  for (const part of parts) {
    part.dispose();
  }
  for (const clean of nonIndexed) {
    clean.dispose();
  }
  return merged;
}

/**
 * Sculpts an anatomical low-poly head facing `-Z` with tapered jawline, rounded skull,
 * and dedicated planar-front UV mapping (`[0.16..0.84]` in UV space) on the `-Z` hemisphere.
 */
export function buildSculptedHeadGeometry(): THREE.BufferGeometry {
  const geom = new THREE.SphereGeometry(0.155, 22, 18);
  const posAttr = geom.getAttribute("position");
  const uvAttr = geom.getAttribute("uv");

  for (let i = 0; i < posAttr.count; i += 1) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);

    // Taper chin narrower & slightly longer down; subtly flatten sides at temples
    if (y < 0) {
      const jawFactor = Math.min(1, Math.abs(y) / 0.155);
      x *= 1 - jawFactor * 0.24;
      z *= 1 - jawFactor * 0.12;
      y *= 1.08;
    } else {
      x *= 0.94;
      y *= 1.02;
    }

    // Cheek prominence & flatter forehead facing -Z
    if (z < 0) {
      const frontWeight = Math.min(1, Math.abs(z) / 0.155);
      if (y < -0.02 && y > -0.1) {
        z -= 0.01 * frontWeight;
      }
    }

    posAttr.setXYZ(i, x, y, z);

    // Map front hemisphere (-Z) cleanly onto center portrait region of 512x512 face texture.
    // Looking at the face (+Z view direction): character's +X is on viewer's left -> lower U.
    if (z < 0) {
      const u = THREE.MathUtils.clamp(0.5 - (x / 0.145) * 0.42, 0.08, 0.92);
      const v = THREE.MathUtils.clamp(0.5 + (y / 0.168) * 0.42, 0.08, 0.92);
      uvAttr.setXY(i, u, v);
    } else {
      // Back hemisphere transitions smoothly to the pure-skin side/top edges (never crosses face center)
      const sideEdgeU = x < 0 ? 0.96 : 0.04;
      const sideEdgeV = THREE.MathUtils.clamp(0.5 + (y / 0.168) * 0.42, 0.04, 0.96);
      uvAttr.setXY(i, sideEdgeU, sideEdgeV);
    }
  }

  posAttr.needsUpdate = true;
  uvAttr.needsUpdate = true;
  geom.computeVertexNormals();
  return geom;
}

function buildNoseGeometry(): THREE.BufferGeometry {
  const geom = new THREE.ConeGeometry(0.02, 0.048, 8);
  geom.rotateX(-Math.PI / 2.35);
  return geom;
}

function buildEarsGeometry(): THREE.BufferGeometry {
  const left = new THREE.SphereGeometry(0.032, 10, 8);
  left.scale(0.32, 0.95, 0.58);
  left.translate(-0.142, -0.004, 0.01);
  const right = new THREE.SphereGeometry(0.032, 10, 8);
  right.scale(0.32, 0.95, 0.58);
  right.translate(0.142, -0.004, 0.01);
  return mergeNormalizedParts([left, right]);
}

function buildGlassesFrameGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  for (const lx of [-0.048, 0.048]) {
    const topBar = new THREE.BoxGeometry(0.056, 0.007, 0.012);
    topBar.translate(lx, 0.017, 0);
    const botBar = new THREE.BoxGeometry(0.056, 0.007, 0.012);
    botBar.translate(lx, -0.017, 0);
    const leftBar = new THREE.BoxGeometry(0.007, 0.036, 0.012);
    leftBar.translate(lx - 0.025, 0, 0);
    const rightBar = new THREE.BoxGeometry(0.007, 0.036, 0.012);
    rightBar.translate(lx + 0.025, 0, 0);
    parts.push(topBar, botBar, leftBar, rightBar);
  }
  const bridge = new THREE.BoxGeometry(0.034, 0.008, 0.01);
  parts.push(bridge);
  return mergeNormalizedParts(parts);
}

function buildBackpackStrapsGeometry(): THREE.BufferGeometry {
  const left = new THREE.BoxGeometry(0.042, 0.34, 0.045);
  left.translate(-0.095, 0.28, -0.115);
  const right = new THREE.BoxGeometry(0.042, 0.34, 0.045);
  right.translate(0.095, 0.28, -0.115);
  return mergeNormalizedParts([left, right]);
}

function buildLanyardStrapsGeometry(): THREE.BufferGeometry {
  const left = new THREE.BoxGeometry(0.02, 0.22, 0.012);
  left.rotateZ(-0.3);
  left.translate(-0.038, 0.1, 0);
  const right = new THREE.BoxGeometry(0.02, 0.22, 0.012);
  right.rotateZ(0.3);
  right.translate(0.038, 0.1, 0);
  return mergeNormalizedParts([left, right]);
}

function buildEyelidGeometry(): THREE.BufferGeometry {
  const geom = new THREE.BoxGeometry(0.036, 0.022, 0.01);
  return geom;
}

function buildTorsoGeometry(): THREE.BufferGeometry {
  // Lathe profile around Y from waist (y = -0.24) to shoulders/neck base (y = +0.28)
  const profile = [
    new THREE.Vector2(0.001, -0.24),
    new THREE.Vector2(0.138, -0.23),
    new THREE.Vector2(0.144, -0.1),
    new THREE.Vector2(0.168, 0.05),
    new THREE.Vector2(0.188, 0.19),
    new THREE.Vector2(0.155, 0.25),
    new THREE.Vector2(0.068, 0.275),
    new THREE.Vector2(0.001, 0.275),
  ];
  const geom = new THREE.LatheGeometry(profile, 14);
  geom.scale(1.06, 1.0, 0.68);
  geom.computeVertexNormals();
  return geom;
}

function buildHandGeometry(): THREE.BufferGeometry {
  const palm = new THREE.SphereGeometry(0.04, 10, 8);
  palm.scale(0.68, 1.15, 0.85);
  const thumb = new THREE.CapsuleGeometry(0.014, 0.032, 3, 6);
  thumb.rotateX(0.4);
  thumb.translate(0.018, -0.01, -0.026);
  return mergeNormalizedParts([palm, thumb]);
}

function buildShoeGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.046, -0.075);
  shape.quadraticCurveTo(-0.052, 0.02, -0.042, 0.105);
  shape.quadraticCurveTo(0, 0.13, 0.042, 0.105);
  shape.quadraticCurveTo(0.052, 0.02, 0.046, -0.075);
  shape.quadraticCurveTo(0, -0.09, -0.046, -0.075);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 2,
    curveSegments: 8,
  });
  // Rotate so sole rests cleanly on y = 0 and toe points toward -Z
  geom.rotateX(Math.PI / 2);
  geom.rotateY(Math.PI);
  geom.translate(0, 0.062, -0.025);
  geom.computeVertexNormals();
  return geom;
}

function buildNonLaGeometry(): THREE.BufferGeometry {
  // Traditional concave-slope conical profile
  const profile = [
    new THREE.Vector2(0.001, 0.21),
    new THREE.Vector2(0.08, 0.155),
    new THREE.Vector2(0.18, 0.095),
    new THREE.Vector2(0.28, 0.04),
    new THREE.Vector2(0.365, -0.015),
    new THREE.Vector2(0.352, -0.022),
    new THREE.Vector2(0.16, 0.085),
    new THREE.Vector2(0.001, 0.19),
  ];
  const geom = new THREE.LatheGeometry(profile, 24);
  geom.computeVertexNormals();
  return geom;
}

function buildNonLaChinStrapGeometry(): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.145, 0.05, 0.01),
    new THREE.Vector3(-0.11, -0.09, -0.04),
    new THREE.Vector3(0, -0.175, -0.075),
    new THREE.Vector3(0.11, -0.09, -0.04),
    new THREE.Vector3(0.145, 0.05, 0.01),
  ]);
  return new THREE.TubeGeometry(curve, 16, 0.006, 6, false);
}

function buildHelmetGeometry(): THREE.BufferGeometry {
  const shell = new THREE.SphereGeometry(0.182, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58);
  shell.translate(0, 0.02, 0.01);
  const visor = new THREE.BoxGeometry(0.22, 0.08, 0.02);
  visor.rotateX(-0.2);
  visor.translate(0, 0.02, -0.165);
  return mergeNormalizedParts([shell, visor]);
}

function buildHairByStyle(): Record<HairStyle, THREE.BufferGeometry> {
  // 1. Spiky youth hair
  const spikyParts: THREE.BufferGeometry[] = [];
  const cap = new THREE.SphereGeometry(0.165, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
  cap.translate(0, 0.015, 0.018);
  spikyParts.push(cap);
  for (let i = 0; i < 6; i += 1) {
    const spike = new THREE.ConeGeometry(0.045, 0.09, 6);
    spike.rotateX(-0.7 + (i % 2) * 0.25);
    spike.rotateZ((i - 2.5) * 0.28);
    spike.translate((i - 2.5) * 0.042, 0.145, -0.085);
    spikyParts.push(spike);
  }
  const backHair = new THREE.SphereGeometry(0.158, 14, 10, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.45);
  backHair.translate(0, -0.01, 0.042);
  spikyParts.push(backHair);

  // 2. Bun (Girl/Owner/Grandma pulled-back hair + back bun)
  const bunCap = new THREE.SphereGeometry(0.164, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58);
  bunCap.translate(0, 0.015, 0.018);
  const chignon = new THREE.SphereGeometry(0.072, 12, 10);
  chignon.translate(0, 0.02, 0.165);
  const leftPart = new THREE.SphereGeometry(0.078, 10, 8);
  leftPart.scale(0.65, 1.0, 1.2);
  leftPart.translate(-0.085, 0.105, -0.075);
  const rightPart = new THREE.SphereGeometry(0.078, 10, 8);
  rightPart.scale(0.65, 1.0, 1.2);
  rightPart.translate(0.085, 0.105, -0.075);

  // 3. Bob / low ponytail under nón lá
  const bobCap = new THREE.SphereGeometry(0.164, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58);
  bobCap.translate(0, 0.015, 0.018);
  const bobBack = new THREE.CapsuleGeometry(0.085, 0.12, 4, 10);
  bobBack.rotateX(0.2);
  bobBack.translate(0, -0.06, 0.13);
  const bobLeft = leftPart.clone();
  const bobRight = rightPart.clone();

  // 4. Side part (Student / Office)
  const sideCap = new THREE.SphereGeometry(0.166, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55);
  sideCap.translate(0, 0.016, 0.018);
  const sideFringe = new THREE.BoxGeometry(0.24, 0.055, 0.075);
  sideFringe.rotateZ(-0.14);
  sideFringe.translate(-0.015, 0.118, -0.108);
  const sideBack = new THREE.SphereGeometry(0.155, 12, 10, 0, Math.PI * 2, Math.PI * 0.32, Math.PI * 0.42);
  sideBack.translate(0, -0.01, 0.045);

  // 5. Balding hair ring (Elder temple/back hair leaving forehead open)
  const elderLeft = new THREE.CapsuleGeometry(0.036, 0.1, 4, 8);
  elderLeft.translate(-0.138, 0.02, 0.04);
  const elderRight = new THREE.CapsuleGeometry(0.036, 0.1, 4, 8);
  elderRight.translate(0.138, 0.02, 0.04);
  const elderBack = new THREE.BoxGeometry(0.24, 0.11, 0.065);
  elderBack.translate(0, 0.01, 0.135);

  // 6. Minimal under-helmet hair
  const helmetHair = new THREE.BoxGeometry(0.24, 0.08, 0.08);
  helmetHair.translate(0, 0.02, 0.115);

  return {
    spiky: mergeNormalizedParts(spikyParts),
    bun: mergeNormalizedParts([bunCap, chignon, leftPart, rightPart]),
    bob: mergeNormalizedParts([bobCap, bobBack, bobLeft, bobRight]),
    side_part: mergeNormalizedParts([sideCap, sideFringe, sideBack]),
    balding: mergeNormalizedParts([elderLeft, elderRight, elderBack]),
    helmet: mergeNormalizedParts([helmetHair]),
  };
}

function buildPaperFanGeometry(): THREE.BufferGeometry {
  const fan = new THREE.CylinderGeometry(0.18, 0.03, 0.016, 12, 1, false, -Math.PI * 0.42, Math.PI * 0.84);
  fan.rotateX(Math.PI / 2);
  return fan;
}

export function createHumanoidGeometryPool(): HumanoidGeometryPool {
  const head = buildSculptedHeadGeometry();
  const nose = buildNoseGeometry();
  const ears = buildEarsGeometry();
  const eyelid = buildEyelidGeometry();
  const glassesFrame = buildGlassesFrameGeometry();
  const backpackStraps = buildBackpackStrapsGeometry();
  const lanyardStraps = buildLanyardStrapsGeometry();
  const neck = new THREE.CylinderGeometry(0.056, 0.068, 0.15, 10);
  const torso = buildTorsoGeometry();
  const pelvis = new THREE.CylinderGeometry(0.142, 0.132, 0.16, 12);
  pelvis.scale(1.06, 1.0, 0.72);
  const collar = new THREE.CylinderGeometry(0.084, 0.098, 0.048, 12);

  // Pivot arms cleanly at shoulder (top) and elbow (top)
  const upperArm = new THREE.CapsuleGeometry(0.048, 0.19, 4, 10);
  upperArm.translate(0, -0.135, 0);
  const forearm = new THREE.CapsuleGeometry(0.041, 0.18, 4, 10);
  forearm.translate(0, -0.12, 0);
  const hand = buildHandGeometry();
  hand.translate(0, -0.04, 0);

  // Pivot legs cleanly at hip (top) and knee (top)
  const thigh = new THREE.CapsuleGeometry(0.072, 0.25, 4, 10);
  thigh.translate(0, -0.17, 0);
  const calf = new THREE.CapsuleGeometry(0.056, 0.25, 4, 10);
  calf.translate(0, -0.17, 0);

  const shoe = buildShoeGeometry();
  const sandalStrap = new THREE.BoxGeometry(0.095, 0.02, 0.04);
  sandalStrap.translate(0, 0.058, -0.03);

  const nonLa = buildNonLaGeometry();
  const nonLaChinStrap = buildNonLaChinStrapGeometry();
  const helmet = buildHelmetGeometry();
  const hairByStyle = buildHairByStyle();
  const paperFan = buildPaperFanGeometry();

  return {
    head,
    nose,
    ears,
    eyelid,
    glassesFrame,
    backpackStraps,
    lanyardStraps,
    neck,
    torso,
    pelvis,
    collar,
    upperArm,
    forearm,
    hand,
    thigh,
    calf,
    shoe,
    sandalStrap,
    nonLa,
    nonLaChinStrap,
    helmet,
    hairByStyle,
    paperFan,
    dispose: () => {
      head.dispose();
      nose.dispose();
      ears.dispose();
      eyelid.dispose();
      glassesFrame.dispose();
      backpackStraps.dispose();
      lanyardStraps.dispose();
      neck.dispose();
      torso.dispose();
      pelvis.dispose();
      collar.dispose();
      upperArm.dispose();
      forearm.dispose();
      hand.dispose();
      thigh.dispose();
      calf.dispose();
      shoe.dispose();
      sandalStrap.dispose();
      nonLa.dispose();
      nonLaChinStrap.dispose();
      helmet.dispose();
      paperFan.dispose();
      for (const hairGeom of Object.values(hairByStyle)) {
        hairGeom.dispose();
      }
    },
  };
}
