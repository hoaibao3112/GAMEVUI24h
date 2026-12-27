import * as THREE from "three";

export interface CafeTextureSet {
  readonly sidewalkTile: THREE.CanvasTexture;
  readonly roadAsphalt: THREE.CanvasTexture;
  readonly ochreWall: THREE.CanvasTexture;
  readonly terracottaRoof: THREE.CanvasTexture;
  readonly chessboard: THREE.CanvasTexture;
  readonly cafeSign: THREE.CanvasTexture;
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

function configureTexture(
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

function buildSidewalkTileTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = "#8C765C";
  ctx.fillRect(0, 0, 256, 256);

  const tones = ["#D3B68D", "#C8A97E", "#DCC19A", "#C4A378"];
  const cols = 4;
  const rows = 4;
  const tileW = 256 / cols;
  const tileH = 256 / rows;

  for (let r = 0; r < rows; r += 1) {
    const offset = r % 2 === 1 ? tileW * 0.5 : 0;
    for (let c = -1; c <= cols; c += 1) {
      const idx = (r * 7 + c * 3 + 12) % tones.length;
      ctx.fillStyle = tones[idx] ?? "#D3B68D";
      ctx.fillRect(c * tileW + offset + 3, r * tileH + 3, tileW - 6, tileH - 6);

      ctx.fillStyle = "rgba(255, 246, 229, 0.14)";
      ctx.fillRect(c * tileW + offset + 5, r * tileH + 5, tileW - 10, 4);
    }
  }

  return configureTexture(canvas, 14, 10);
}

function buildRoadAsphaltTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = "#4B433E";
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 420; i += 1) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillStyle = i % 2 === 0 ? "rgba(255,240,220,0.06)" : "rgba(30,22,18,0.14)";
    ctx.fillRect(x, y, 3, 3);
  }

  ctx.fillStyle = "rgba(242, 180, 65, 0.55)";
  ctx.fillRect(16, 122, 92, 10);
  ctx.fillRect(148, 122, 92, 10);

  return configureTexture(canvas, 8, 2);
}

function buildOchreWallTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = "#E2AE58";
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? "rgba(182, 124, 48, 0.12)" : "rgba(255, 236, 190, 0.12)";
    ctx.fillRect(0, y, 256, 12);
  }

  ctx.fillStyle = "rgba(84, 67, 59, 0.16)";
  ctx.fillRect(0, 224, 256, 32);

  return configureTexture(canvas, 4, 2);
}

function buildTerracottaRoofTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(256, 256);
  ctx.fillStyle = "#B84726";
  ctx.fillRect(0, 0, 256, 256);

  for (let row = 0; row < 8; row += 1) {
    const y = row * 32;
    ctx.fillStyle = row % 2 === 0 ? "#C95531" : "#B44525";
    ctx.fillRect(0, y + 2, 256, 28);
    ctx.fillStyle = "#7D2C16";
    ctx.fillRect(0, y + 28, 256, 4);

    for (let col = 0; col < 8; col += 1) {
      ctx.fillStyle = "rgba(46, 32, 25, 0.22)";
      ctx.fillRect(col * 32 + (row % 2) * 16, y, 3, 30);
    }
  }

  return configureTexture(canvas, 6, 2);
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

  return configureTexture(canvas, 1, 1);
}

function buildCafeSignTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvas(512, 160);
  ctx.fillStyle = "#FFF6E5";
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = "#2E2019";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.strokeStyle = "#C4512D";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 124);

  ctx.fillStyle = "#2E2019";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 46px sans-serif";
  ctx.fillText("QUÁN CỜ VỈA HÈ", 256, 66);

  ctx.fillStyle = "#C4512D";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("CÀ PHÊ SỮA ĐÁ • TRÀ ĐÁ • KỲ ĐÀI", 256, 114);

  return configureTexture(canvas, 1, 1);
}

export function createCafeTextureSet(): CafeTextureSet {
  const sidewalkTile = buildSidewalkTileTexture();
  const roadAsphalt = buildRoadAsphaltTexture();
  const ochreWall = buildOchreWallTexture();
  const terracottaRoof = buildTerracottaRoofTexture();
  const chessboard = buildChessboardTexture();
  const cafeSign = buildCafeSignTexture();

  return {
    sidewalkTile,
    roadAsphalt,
    ochreWall,
    terracottaRoof,
    chessboard,
    cafeSign,
    dispose: () => {
      sidewalkTile.dispose();
      roadAsphalt.dispose();
      ochreWall.dispose();
      terracottaRoof.dispose();
      chessboard.dispose();
      cafeSign.dispose();
    },
  };
}
