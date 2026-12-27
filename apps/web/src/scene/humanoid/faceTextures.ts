import * as THREE from "three";
import {
  getHumanVisualConfig,
  type HumanVisualConfig,
  type HumanVisualId,
} from "@/scene/humanoid/humanoidConfigs";

export interface HumanTextureBundle {
  readonly faceById: Record<HumanVisualId, THREE.CanvasTexture>;
  readonly shirtById: Record<HumanVisualId, THREE.CanvasTexture>;
  dispose: () => void;
}

function createCanvas2D(size: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to acquire 2D canvas context for human textures");
  }
  return { canvas, ctx };
}

function drawEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  irisColor: string,
): void {
  // Subtle upper orbital shadow
  ctx.fillStyle = "rgba(110, 62, 42, 0.22)";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 4, 24, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm ivory sclera
  ctx.fillStyle = "#FFFDF8";
  ctx.beginPath();
  ctx.ellipse(cx, cy, 20, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Iris
  ctx.fillStyle = irisColor;
  ctx.beginPath();
  ctx.arc(cx, cy + 0.5, 9.8, 0, Math.PI * 2);
  ctx.fill();

  // Pupil
  ctx.fillStyle = "#160F0D";
  ctx.beginPath();
  ctx.arc(cx, cy + 0.5, 5.2, 0, Math.PI * 2);
  ctx.fill();

  // Specular eye catchlights
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.arc(cx + 3.4, cy - 2.6, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx - 2.8, cy + 2.8, 1.3, 0, Math.PI * 2);
  ctx.fill();

  // Upper lash line for crisp silhouette from 2-5m distance
  ctx.strokeStyle = "#241612";
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 20, cy + 1);
  ctx.quadraticCurveTo(cx, cy - 15, cx + 20, cy + 1);
  ctx.stroke();
}

function buildFaceTexture(cfg: HumanVisualConfig): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas2D(512);

  // Uniform skin base (keeps back-of-head border completely seamless)
  ctx.fillStyle = cfg.skinColor;
  ctx.fillRect(0, 0, 512, 512);

  // Gentle facial warmth gradient (brighter T-zone, subtle chin/temple shadow)
  const centerGrad = ctx.createRadialGradient(256, 232, 35, 256, 260, 210);
  centerGrad.addColorStop(0, "rgba(255, 240, 224, 0.28)");
  centerGrad.addColorStop(0.65, "rgba(255, 240, 224, 0)");
  centerGrad.addColorStop(1, "rgba(148, 86, 58, 0.18)");
  ctx.fillStyle = centerGrad;
  ctx.fillRect(40, 40, 432, 432);

  // Warm cheek blush
  for (const cheekX of [154, 358]) {
    const blush = ctx.createRadialGradient(cheekX, 286, 6, cheekX, 286, 42);
    blush.addColorStop(0, cfg.cheekColor);
    blush.addColorStop(1, "rgba(235, 145, 125, 0)");
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = blush;
    ctx.beginPath();
    ctx.arc(cheekX, 286, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Nose bridge highlight & subtle nostril shadows (aligned below 3D nose tip)
  ctx.fillStyle = "rgba(255, 245, 232, 0.34)";
  ctx.beginPath();
  ctx.ellipse(256, 255, 7, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cfg.skinShadow;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(244, 294, 5, 3, 0, 0, Math.PI * 2);
  ctx.ellipse(268, 294, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Eyes aligned with head UV at x = 179, 333, y = 225
  drawEye(ctx, 180, 225, cfg.irisColor);
  drawEye(ctx, 332, 225, cfg.irisColor);

  // Expressive eyebrows
  ctx.strokeStyle = cfg.browColor;
  ctx.lineWidth = cfg.id === "girl" || cfg.id === "owner" ? 5.5 : 7.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(154, 193);
  ctx.quadraticCurveTo(181, 179, 206, 188);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(306, 188);
  ctx.quadraticCurveTo(331, 179, 358, 193);
  ctx.stroke();

  // Gentle wrinkles for elder / grandma personas
  if (cfg.ageWrinkles) {
    ctx.strokeStyle = "rgba(140, 82, 54, 0.45)";
    ctx.lineWidth = 2.4;
    for (const wy of [154, 166]) {
      ctx.beginPath();
      ctx.moveTo(212, wy);
      ctx.quadraticCurveTo(256, wy - 4, 300, wy);
      ctx.stroke();
    }
    // Smile creases (nasolabial folds)
    ctx.beginPath();
    ctx.moveTo(222, 298);
    ctx.quadraticCurveTo(206, 326, 204, 354);
    ctx.moveTo(290, 298);
    ctx.quadraticCurveTo(306, 326, 308, 354);
    ctx.stroke();
  }

  // Mustache for elder master
  if (cfg.mustache) {
    ctx.fillStyle = cfg.hairColor;
    ctx.beginPath();
    ctx.moveTo(256, 316);
    ctx.quadraticCurveTo(222, 314, 210, 332);
    ctx.quadraticCurveTo(234, 336, 256, 329);
    ctx.quadraticCurveTo(278, 336, 302, 332);
    ctx.quadraticCurveTo(290, 314, 256, 316);
    ctx.fill();
  }

  // Warm smiling lips aligned at y = 348
  ctx.fillStyle = cfg.lipColor;
  ctx.beginPath();
  ctx.moveTo(226, 344);
  ctx.quadraticCurveTo(256, 362, 286, 344);
  ctx.quadraticCurveTo(256, 351, 226, 344);
  ctx.fill();

  ctx.strokeStyle = "rgba(110, 46, 38, 0.65)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(224, 343);
  ctx.quadraticCurveTo(256, 354, 288, 343);
  ctx.stroke();

  // Gentle chin shadow
  ctx.fillStyle = "rgba(148, 86, 58, 0.16)";
  ctx.beginPath();
  ctx.ellipse(256, 392, 42, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function buildShirtTexture(cfg: HumanVisualConfig): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas2D(256);
  ctx.fillStyle = cfg.shirtColor;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle fabric weave texture lines
  for (let y = 0; y < 256; y += 6) {
    ctx.fillStyle = y % 12 === 0 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.035)";
    ctx.fillRect(0, y, 256, 2);
  }

  if (cfg.hasFloralPrint) {
    const blossoms = ["#F2B441", "#EC6D84", "#98D19A", "#FFF6E5"];
    for (let i = 0; i < 42; i += 1) {
      const fx = (i * 61 + 17) % 244 + 6;
      const fy = (i * 97 + 23) % 244 + 6;
      ctx.fillStyle = blossoms[i % blossoms.length] ?? "#F2B441";
      ctx.beginPath();
      ctx.arc(fx, fy, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#C4512D";
      ctx.beginPath();
      ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (cfg.hasReflectiveStripes) {
    ctx.fillStyle = cfg.shirtAccent;
    ctx.fillRect(0, 96, 256, 16);
    ctx.fillRect(0, 174, 256, 14);
  }

  // Front placket & buttons along center front (Lathe UV center)
  if (cfg.id === "girl" || cfg.id === "elder" || cfg.id === "office" || cfg.id === "student") {
    ctx.fillStyle = "rgba(0, 0, 0, 0.08)";
    ctx.fillRect(123, 28, 10, 198);
    ctx.fillStyle = "#FFF6E5";
    for (let by = 52; by <= 200; by += 36) {
      ctx.beginPath();
      ctx.arc(128, by, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

export function createHumanTextureBundle(): HumanTextureBundle {
  const faceById: Record<HumanVisualId, THREE.CanvasTexture> = {
    youth: buildFaceTexture(getHumanVisualConfig("youth")),
    girl: buildFaceTexture(getHumanVisualConfig("girl")),
    elder: buildFaceTexture(getHumanVisualConfig("elder")),
    owner: buildFaceTexture(getHumanVisualConfig("owner")),
    student: buildFaceTexture(getHumanVisualConfig("student")),
    driver: buildFaceTexture(getHumanVisualConfig("driver")),
    office: buildFaceTexture(getHumanVisualConfig("office")),
    grandma: buildFaceTexture(getHumanVisualConfig("grandma")),
  };

  const shirtById: Record<HumanVisualId, THREE.CanvasTexture> = {
    youth: buildShirtTexture(getHumanVisualConfig("youth")),
    girl: buildShirtTexture(getHumanVisualConfig("girl")),
    elder: buildShirtTexture(getHumanVisualConfig("elder")),
    owner: buildShirtTexture(getHumanVisualConfig("owner")),
    student: buildShirtTexture(getHumanVisualConfig("student")),
    driver: buildShirtTexture(getHumanVisualConfig("driver")),
    office: buildShirtTexture(getHumanVisualConfig("office")),
    grandma: buildShirtTexture(getHumanVisualConfig("grandma")),
  };

  return {
    faceById,
    shirtById,
    dispose: () => {
      for (const tex of Object.values(faceById)) {
        tex.dispose();
      }
      for (const tex of Object.values(shirtById)) {
        tex.dispose();
      }
    },
  };
}
