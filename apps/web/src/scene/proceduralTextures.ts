import * as THREE from "three";

export interface CafeTextureSet {
  readonly sidewalkTile: THREE.CanvasTexture;
  readonly tileBump: THREE.CanvasTexture;
  readonly tileRoughness: THREE.CanvasTexture;
  readonly roadAsphalt: THREE.CanvasTexture;
  readonly roadBump: THREE.CanvasTexture;
  readonly ochreWall: THREE.CanvasTexture;
  readonly wallBump: THREE.CanvasTexture;
  readonly terracottaRoof: THREE.CanvasTexture;
  readonly roofBump: THREE.CanvasTexture;
  readonly corrugatedTin: THREE.CanvasTexture;
  readonly tinBump: THREE.CanvasTexture;
  readonly woodPlank: THREE.CanvasTexture;
  readonly woodBump: THREE.CanvasTexture;
  readonly bambooWeave: THREE.CanvasTexture;
  readonly chessboard: THREE.CanvasTexture;
  readonly cafeSign: THREE.CanvasTexture;
  readonly phoSign: THREE.CanvasTexture;
  readonly banhMiSign: THREE.CanvasTexture;
  readonly menuBoard: THREE.CanvasTexture;
  readonly marketSign: THREE.CanvasTexture;
  readonly templePlaque: THREE.CanvasTexture;
  readonly windowGlow: THREE.CanvasTexture;
  readonly parkGrass: THREE.CanvasTexture;
  readonly stripedAwning: THREE.CanvasTexture;
  readonly signpostBoard: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(width: number, height: number): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
} {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Unable to acquire 2D context for procedural texture");
  }
  return { canvas, ctx };
}

function configureColorTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.needsUpdate = true;
  return texture;
}

function configureDataTexture(
  canvas: HTMLCanvasElement,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.needsUpdate = true;
  return texture;
}

function buildSidewalkTextures(): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
  roughness: THREE.CanvasTexture;
} {
  const colorRes = createCanvas(256, 256);
  const bumpRes = createCanvas(256, 256);
  const roughRes = createCanvas(256, 256);

  // Dark mossy mortar gaps
  colorRes.ctx.fillStyle = "#6F5D4A";
  colorRes.ctx.fillRect(0, 0, 256, 256);
  bumpRes.ctx.fillStyle = "#2A2A2A";
  bumpRes.ctx.fillRect(0, 0, 256, 256);
  roughRes.ctx.fillStyle = "#F0F0F0";
  roughRes.ctx.fillRect(0, 0, 256, 256);

  const tones = ["#C9AB84", "#BE9E75", "#D4B992", "#B8976F"];
  const cols = 4;
  const rows = 4;
  const tileW = 256 / cols;
  const tileH = 256 / rows;

  for (let r = 0; r < rows; r += 1) {
    const offset = r % 2 === 1 ? tileW * 0.5 : 0;
    for (let c = -1; c <= cols; c += 1) {
      const idx = (r * 7 + c * 3 + 12) % tones.length;
      const x = c * tileW + offset + 3;
      const y = r * tileH + 3;
      const w = tileW - 6;
      const h = tileH - 6;

      colorRes.ctx.fillStyle = tones[idx] ?? "#C9AB84";
      colorRes.ctx.fillRect(x, y, w, h);

      // Stone surface weathering speckles & subtle moss at corners
      for (let s = 0; s < 14; s += 1) {
        const sx = x + ((s * 17 + r * 9) % (w - 4));
        const sy = y + ((s * 23 + c * 11) % (h - 4));
        colorRes.ctx.fillStyle =
          s % 4 === 0 ? "rgba(74, 96, 62, 0.14)" : "rgba(46, 32, 25, 0.08)";
        colorRes.ctx.fillRect(sx, sy, 4, 3);
      }

      colorRes.ctx.fillStyle = "rgba(255, 246, 229, 0.2)";
      colorRes.ctx.fillRect(x + 2, y + 2, w - 4, 4);

      bumpRes.ctx.fillStyle = "#D8D8D8";
      bumpRes.ctx.fillRect(x, y, w, h);
      bumpRes.ctx.fillStyle = "#EBEBEB";
      bumpRes.ctx.fillRect(x + 3, y + 3, w - 6, h - 6);

      const roughShade = 155 + ((r * 13 + c * 19 + 40) % 55);
      roughRes.ctx.fillStyle = `rgb(${roughShade},${roughShade},${roughShade})`;
      roughRes.ctx.fillRect(x, y, w, h);
    }
  }

  return {
    color: configureColorTexture(colorRes.canvas, 44, 24),
    bump: configureDataTexture(bumpRes.canvas, 44, 24),
    roughness: configureDataTexture(roughRes.canvas, 44, 24),
  };
}

function buildRoadTextures(): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const colorRes = createCanvas(256, 256);
  const bumpRes = createCanvas(256, 256);

  colorRes.ctx.fillStyle = "#48403B";
  colorRes.ctx.fillRect(0, 0, 256, 256);
  bumpRes.ctx.fillStyle = "#7D7D7D";
  bumpRes.ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 650; i += 1) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    colorRes.ctx.fillStyle =
      i % 2 === 0 ? "rgba(255, 240, 220, 0.06)" : "rgba(24, 18, 14, 0.16)";
    colorRes.ctx.fillRect(x, y, 3, 3);

    bumpRes.ctx.fillStyle = i % 2 === 0 ? "#9E9E9E" : "#595959";
    bumpRes.ctx.fillRect(x, y, 2, 2);
  }

  // Yellow dashed road lane divider
  colorRes.ctx.fillStyle = "rgba(242, 180, 65, 0.72)";
  colorRes.ctx.fillRect(14, 122, 92, 10);
  colorRes.ctx.fillRect(148, 122, 92, 10);

  return {
    color: configureColorTexture(colorRes.canvas, 28, 1),
    bump: configureDataTexture(bumpRes.canvas, 28, 1),
  };
}

function buildWallTextures(): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const colorRes = createCanvas(256, 256);
  const bumpRes = createCanvas(256, 256);

  colorRes.ctx.fillStyle = "#DFA952";
  colorRes.ctx.fillRect(0, 0, 256, 256);
  bumpRes.ctx.fillStyle = "#A0A0A0";
  bumpRes.ctx.fillRect(0, 0, 256, 256);

  // Subtle horizontal mortar/plaster wear + exposed terracotta brick spots
  for (let y = 0; y < 256; y += 16) {
    colorRes.ctx.fillStyle =
      y % 32 === 0 ? "rgba(176, 118, 42, 0.12)" : "rgba(255, 236, 190, 0.1)";
    colorRes.ctx.fillRect(0, y, 256, 12);
    bumpRes.ctx.fillStyle = "rgba(120, 120, 120, 0.25)";
    bumpRes.ctx.fillRect(0, y, 256, 2);
  }

  // Exposed weathered brick patches
  for (const patch of [
    { x: 34, y: 174, w: 38, h: 24 },
    { x: 168, y: 196, w: 46, h: 26 },
  ]) {
    colorRes.ctx.fillStyle = "#B85939";
    colorRes.ctx.fillRect(patch.x, patch.y, patch.w, patch.h);
    bumpRes.ctx.fillStyle = "#484848";
    bumpRes.ctx.fillRect(patch.x, patch.y, patch.w, patch.h);
  }

  // Green moss & damp stain near sidewalk plinth
  const mossGrad = colorRes.ctx.createLinearGradient(0, 200, 0, 256);
  mossGrad.addColorStop(0, "rgba(74, 96, 56, 0)");
  mossGrad.addColorStop(1, "rgba(62, 78, 46, 0.42)");
  colorRes.ctx.fillStyle = mossGrad;
  colorRes.ctx.fillRect(0, 200, 256, 56);

  return {
    color: configureColorTexture(colorRes.canvas, 4, 2),
    bump: configureDataTexture(bumpRes.canvas, 4, 2),
  };
}

function buildRoofTextures(): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const colorRes = createCanvas(256, 256);
  const bumpRes = createCanvas(256, 256);

  colorRes.ctx.fillStyle = "#AE4324";
  colorRes.ctx.fillRect(0, 0, 256, 256);
  bumpRes.ctx.fillStyle = "#404040";
  bumpRes.ctx.fillRect(0, 0, 256, 256);

  for (let row = 0; row < 8; row += 1) {
    const y = row * 32;
    colorRes.ctx.fillStyle = row % 2 === 0 ? "#C75431" : "#B04222";
    colorRes.ctx.fillRect(0, y + 2, 256, 28);
    colorRes.ctx.fillStyle = "#762A15";
    colorRes.ctx.fillRect(0, y + 28, 256, 4);

    bumpRes.ctx.fillStyle = "#D4D4D4";
    bumpRes.ctx.fillRect(0, y + 4, 256, 22);

    for (let col = 0; col < 8; col += 1) {
      const rx = col * 32 + (row % 2) * 16;
      colorRes.ctx.fillStyle = "rgba(46, 32, 25, 0.25)";
      colorRes.ctx.fillRect(rx, y, 3, 30);
      bumpRes.ctx.fillStyle = "#525252";
      bumpRes.ctx.fillRect(rx, y, 4, 32);
    }
  }

  return {
    color: configureColorTexture(colorRes.canvas, 6, 2),
    bump: configureDataTexture(bumpRes.canvas, 6, 2),
  };
}

function buildCorrugatedTinTextures(): {
  color: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const colorRes = createCanvas(256, 256);
  const bumpRes = createCanvas(256, 256);

  for (let x = 0; x < 256; x += 16) {
    const grad = colorRes.ctx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, "#75675D");
    grad.addColorStop(0.5, "#9C8F84");
    grad.addColorStop(1, "#62554C");
    colorRes.ctx.fillStyle = grad;
    colorRes.ctx.fillRect(x, 0, 16, 256);

    const bGrad = bumpRes.ctx.createLinearGradient(x, 0, x + 16, 0);
    bGrad.addColorStop(0, "#303030");
    bGrad.addColorStop(0.5, "#E8E8E8");
    bGrad.addColorStop(1, "#303030");
    bumpRes.ctx.fillStyle = bGrad;
    bumpRes.ctx.fillRect(x, 0, 16, 256);
  }

  // Light rust streaks
  colorRes.ctx.fillStyle = "rgba(162, 74, 36, 0.22)";
  colorRes.ctx.fillRect(28, 30, 48, 190);
  colorRes.ctx.fillRect(156, 70, 56, 140);

  return {
    color: configureColorTexture(colorRes.canvas, 5, 1),
    bump: configureDataTexture(bumpRes.canvas, 5, 1),
  };
}

function buildWoodTextures(): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const colorRes = createCanvas(256, 256);
  const bumpRes = createCanvas(256, 256);

  colorRes.ctx.fillStyle = "#7D4E31";
  colorRes.ctx.fillRect(0, 0, 256, 256);
  bumpRes.ctx.fillStyle = "#A8A8A8";
  bumpRes.ctx.fillRect(0, 0, 256, 256);

  const shades = ["#8C593A", "#774A2E", "#966341", "#6D4127"];
  for (let row = 0; row < 8; row += 1) {
    const y = row * 32;
    colorRes.ctx.fillStyle = shades[row % shades.length] ?? "#8C593A";
    colorRes.ctx.fillRect(0, y + 2, 256, 28);
    colorRes.ctx.fillStyle = "#2E2019";
    colorRes.ctx.fillRect(0, y + 29, 256, 3);

    bumpRes.ctx.fillStyle = "#C6C6C6";
    bumpRes.ctx.fillRect(0, y + 2, 256, 27);
    bumpRes.ctx.fillStyle = "#242424";
    bumpRes.ctx.fillRect(0, y + 29, 256, 3);

    // Grain streaks & nail heads
    colorRes.ctx.fillStyle = "rgba(46, 32, 25, 0.16)";
    colorRes.ctx.fillRect(12, y + 10, 180, 2);
    colorRes.ctx.fillStyle = "#3A2C24";
    colorRes.ctx.fillRect(14, y + 14, 4, 4);
    colorRes.ctx.fillRect(236, y + 14, 4, 4);
  }

  return {
    color: configureColorTexture(colorRes.canvas, 4, 4),
    bump: configureDataTexture(bumpRes.canvas, 4, 4),
  };
}

function buildBambooWeaveTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(128, 128);
  ctx.fillStyle = "#C99A5B";
  ctx.fillRect(0, 0, 128, 128);

  for (let y = 0; y < 128; y += 16) {
    for (let x = 0; x < 128; x += 16) {
      const alt = ((x + y) / 16) % 2 === 0;
      ctx.fillStyle = alt ? "#DFB477" : "#AF7F42";
      ctx.fillRect(x + 1, y + 1, 14, 14);
    }
  }

  return configureColorTexture(canvas, 3, 3);
}

function buildWindowGlowTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = "#FFE5A3";
  ctx.fillRect(0, 0, 256, 256);

  // Warm interior curtain / silhouette gradient
  const glow = ctx.createRadialGradient(128, 128, 18, 128, 128, 140);
  glow.addColorStop(0, "#FFF6D1");
  glow.addColorStop(0.65, "#F2B441");
  glow.addColorStop(1, "#9E5E24");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);

  // Wooden window muntin grid bars
  ctx.fillStyle = "#3E2618";
  ctx.fillRect(122, 0, 12, 256);
  ctx.fillRect(0, 82, 256, 10);
  ctx.fillRect(0, 168, 256, 10);

  return configureColorTexture(canvas, 1, 1);
}

function buildChessboardTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = "#2E2019";
  ctx.fillRect(0, 0, 256, 256);

  const margin = 12;
  const squareSize = (256 - margin * 2) / 8;

  for (let row = 0; row < 8; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const isLight = (row + col) % 2 === 0;
      ctx.fillStyle = isLight ? "#FFF6E5" : "#3F7D5A";
      ctx.fillRect(
        margin + col * squareSize,
        margin + row * squareSize,
        squareSize,
        squareSize,
      );
    }
  }

  return configureColorTexture(canvas, 1, 1);
}

function buildSignboardTexture(
  bgHex: string,
  borderHex: string,
  title: string,
  subtitle: string,
  titleColor: string,
  subtitleColor: string,
): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 160);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = "#2E2019";
  ctx.lineWidth = 10;
  ctx.strokeRect(6, 6, 500, 148);

  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 5;
  ctx.strokeRect(16, 16, 480, 128);

  ctx.fillStyle = titleColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 44px sans-serif";
  ctx.fillText(title, 256, 64);

  ctx.fillStyle = subtitleColor;
  ctx.font = "bold 21px sans-serif";
  ctx.fillText(subtitle, 256, 114);

  return configureColorTexture(canvas, 1, 1);
}

function buildMenuBoardTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(256, 320);
  ctx.fillStyle = "#2A2B26";
  ctx.fillRect(0, 0, 256, 320);

  ctx.strokeStyle = "#7C4D30";
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 306);

  ctx.fillStyle = "#F2B441";
  ctx.textAlign = "center";
  ctx.font = "bold 28px sans-serif";
  ctx.fillText("THỰC ĐƠN QUÁN", 128, 48);

  ctx.strokeStyle = "rgba(255, 246, 229, 0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, 66);
  ctx.lineTo(224, 66);
  ctx.stroke();

  const items = [
    ["Cà phê sữa đá", "20K"],
    ["Bạc xỉu", "25K"],
    ["Trà tắc mật ong", "15K"],
    ["Trà đá vỉa hè", "5K"],
    ["Hướng dương", "10K"],
  ];

  ctx.font = "bold 18px sans-serif";
  items.forEach(([label, price], idx) => {
    const y = 104 + idx * 42;
    ctx.fillStyle = "#FFF6E5";
    ctx.textAlign = "left";
    ctx.fillText(label ?? "", 26, y);
    ctx.fillStyle = "#F2B441";
    ctx.textAlign = "right";
    ctx.fillText(price ?? "", 230, y);
  });

  return configureColorTexture(canvas, 1, 1);
}

function buildParkGrassTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = "#487F54";
  ctx.fillRect(0, 0, 256, 256);

  const greens = ["#3F7D5A", "#569462", "#4E8759", "#3B724E"];
  for (let i = 0; i < 360; i += 1) {
    const x = (i * 59) % 256;
    const y = (i * 113) % 256;
    ctx.fillStyle = greens[i % greens.length] ?? "#3F7D5A";
    ctx.fillRect(x, y, 8, 5);
  }

  return configureColorTexture(canvas, 18, 8);
}

function buildStripedAwningTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(256, 128);
  const stripeW = 32;
  for (let i = 0; i < 8; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? "#C4512D" : "#FFF6E5";
    ctx.fillRect(i * stripeW, 0, stripeW, 128);
  }
  ctx.fillStyle = "rgba(46, 32, 25, 0.16)";
  ctx.fillRect(0, 108, 256, 20);

  return configureColorTexture(canvas, 2, 1);
}

function buildSignpostBoardTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 320);
  ctx.fillStyle = "#6E4327";
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = "#2E2019";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 304);

  const lines = [
    { label: "↑  SÂN ĐÌNH BÀN CỜ LỚN", color: "#F2B441" },
    { label: "←  QUÁN CỜ VỈA HÈ", color: "#FFF6E5" },
    { label: "→  PHỐ CHỢ TẤP NẬP", color: "#FFD2A8" },
    { label: "↙  CÔNG VIÊN HỒ SEN", color: "#B8F2C6" },
    { label: "↘  BẾN TÀU GỖ", color: "#C6EBFF" },
  ];

  ctx.font = "bold 26px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  lines.forEach((line, idx) => {
    const y = 52 + idx * 54;
    ctx.fillStyle = "#3E2618";
    ctx.fillRect(26, y - 20, 460, 40);
    ctx.fillStyle = line.color;
    ctx.fillText(line.label, 42, y);
  });

  return configureColorTexture(canvas, 1, 1);
}

export function createCafeTextureSet(): CafeTextureSet {
  const sidewalk = buildSidewalkTextures();
  const road = buildRoadTextures();
  const wall = buildWallTextures();
  const roof = buildRoofTextures();
  const tin = buildCorrugatedTinTextures();
  const wood = buildWoodTextures();
  const bambooWeave = buildBambooWeaveTexture();
  const windowGlow = buildWindowGlowTexture();
  const chessboard = buildChessboardTexture();
  const cafeSign = buildSignboardTexture(
    "#FFF6E5",
    "#C4512D",
    "QUÁN CỜ VỈA HÈ",
    "CÀ PHÊ SỮA ĐÁ • TRÀ ĐÁ • KỲ ĐÀI",
    "#2E2019",
    "#C4512D",
  );
  const phoSign = buildSignboardTexture(
    "#FFF6E5",
    "#3F7D5A",
    "PHỞ BÒ GIA TRUYỀN",
    "TÁI • CHÍN • NẠM • GẦU • QUẨY GIÒN",
    "#C4512D",
    "#2E2019",
  );
  const banhMiSign = buildSignboardTexture(
    "#F2B441",
    "#2E2019",
    "BÁNH MÌ SÀI GÒN",
    "PATE THỊT NƯỚNG • TRÀ CHANH GIÃ TAY",
    "#2E2019",
    "#7D2C16",
  );
  const marketSign = buildSignboardTexture(
    "#C4512D",
    "#F2B441",
    "PHỐ CHỢ BẾN SÔNG",
    "QUÀ QUÊ • HOA TƯƠI • ĐẶC SẢN PHỐ CỔ",
    "#FFF6E5",
    "#F2B441",
  );
  const templePlaque = buildSignboardTexture(
    "#6E2314",
    "#F2B441",
    "ĐÌNH CỔ KỲ ĐÀI",
    "BÀN CỜ LỚN • GIAO LƯU KỲ THỦ",
    "#F2B441",
    "#FFF6E5",
  );
  const menuBoard = buildMenuBoardTexture();
  const parkGrass = buildParkGrassTexture();
  const stripedAwning = buildStripedAwningTexture();
  const signpostBoard = buildSignpostBoardTexture();

  return {
    sidewalkTile: sidewalk.color,
    tileBump: sidewalk.bump,
    tileRoughness: sidewalk.roughness,
    roadAsphalt: road.color,
    roadBump: road.bump,
    ochreWall: wall.color,
    wallBump: wall.bump,
    terracottaRoof: roof.color,
    roofBump: roof.bump,
    corrugatedTin: tin.color,
    tinBump: tin.bump,
    woodPlank: wood.color,
    woodBump: wood.bump,
    bambooWeave,
    chessboard,
    cafeSign,
    phoSign,
    banhMiSign,
    menuBoard,
    marketSign,
    templePlaque,
    windowGlow,
    parkGrass,
    stripedAwning,
    signpostBoard,
    dispose: () => {
      sidewalk.color.dispose();
      sidewalk.bump.dispose();
      sidewalk.roughness.dispose();
      road.color.dispose();
      road.bump.dispose();
      wall.color.dispose();
      wall.bump.dispose();
      roof.color.dispose();
      roof.bump.dispose();
      tin.color.dispose();
      tin.bump.dispose();
      wood.color.dispose();
      wood.bump.dispose();
      bambooWeave.dispose();
      windowGlow.dispose();
      chessboard.dispose();
      cafeSign.dispose();
      phoSign.dispose();
      banhMiSign.dispose();
      menuBoard.dispose();
      marketSign.dispose();
      templePlaque.dispose();
      parkGrass.dispose();
      stripedAwning.dispose();
      signpostBoard.dispose();
    },
  };
}
