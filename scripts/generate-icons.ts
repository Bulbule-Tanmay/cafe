import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    const byte = buf[i];
    crc ^= byte;
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (-(crc & 1) & 0xedb88320);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);

  const crcBuf = Buffer.alloc(4);
  const typeAndData = Buffer.concat([typeBuf, data]);
  crcBuf.writeUInt32BE(crc32(typeAndData), 0);

  return Buffer.concat([lenBuf, typeAndData, crcBuf]);
}

function createPng(
  width: number,
  height: number,
  drawPixel: (x: number, y: number) => [number, number, number, number]
): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData.writeUInt8(8, 8); // 8 bits per channel
  ihdrData.writeUInt8(6, 9); // RGBA
  ihdrData.writeUInt8(0, 10); // deflate
  ihdrData.writeUInt8(0, 11); // filter
  ihdrData.writeUInt8(0, 12); // no interlace

  const ihdrChunk = createChunk("IHDR", ihdrData);

  // Scanlines (filter type 0 for each line)
  const rowLength = 1 + width * 4;
  const rawData = Buffer.alloc(rowLength * height);

  for (let y = 0; y < height; y++) {
    const rowOffset = y * rowLength;
    rawData[rowOffset] = 0; // Filter: None
    for (let x = 0; x < width; x++) {
      const pxOffset = rowOffset + 1 + x * 4;
      const [r, g, b, a] = drawPixel(x, y);
      rawData[pxOffset] = r;
      rawData[pxOffset + 1] = g;
      rawData[pxOffset + 2] = b;
      rawData[pxOffset + 3] = a;
    }
  }

  const compressedData = zlib.deflateSync(rawData);
  const idatChunk = createChunk("IDAT", compressedData);
  const iendChunk = createChunk("IEND", Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Brand color: #B8402A (Warm terracotta / coffee red)
const brandR = 0xb8;
const brandG = 0x40;
const brandB = 0x2a;

// Generate icon with smooth coffee cup glyph
function generateIcon(size: number, isMaskable = false) {
  const radius = size * (isMaskable ? 0.48 : 0.44);
  const cx = size / 2;
  const cy = size / 2;

  return createPng(size, size, (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist <= radius) {
      // Background circle/rounded rect in brand color
      // Check if we are inside coffee cup shape in center
      const nx = (x - cx) / (size * 0.5);
      const ny = (y - cy) / (size * 0.5);

      // Cup body: ny from -0.1 to 0.45, nx from -0.32 to 0.32
      const inCupBody =
        ny >= -0.15 &&
        ny <= 0.35 &&
        Math.abs(nx) <= 0.34 - (ny > 0 ? (ny - 0) * 0.15 : 0);

      // Cup handle: right side ny from -0.05 to 0.25, nx from 0.3 to 0.48
      const inHandleOuter =
        ny >= -0.05 && ny <= 0.25 && nx >= 0.25 && nx <= 0.48;
      const inHandleInner =
        ny >= 0.02 && ny <= 0.18 && nx >= 0.31 && nx <= 0.41;
      const inCupHandle = inHandleOuter && !inHandleInner;

      // Steam lines above cup: ny from -0.45 to -0.22
      const inSteam1 =
        ny >= -0.42 && ny <= -0.22 && Math.abs(nx + 0.12) <= 0.04;
      const inSteam2 =
        ny >= -0.46 && ny <= -0.22 && Math.abs(nx - 0.12) <= 0.04;
      const inSteam = inSteam1 || inSteam2;

      // Cup saucer: ny from 0.38 to 0.48, nx from -0.42 to 0.42
      const inSaucer =
        ny >= 0.38 && ny <= 0.45 && Math.abs(nx) <= 0.44;

      if (inCupBody || inCupHandle || inSteam || inSaucer) {
        // White glyph for cup
        return [255, 255, 255, 255];
      }

      // Smooth anti-aliased edge
      const edge = radius - dist;
      const alpha = edge < 1 ? Math.floor(Math.max(0, edge) * 255) : 255;
      return [brandR, brandG, brandB, alpha];
    }

    return [0, 0, 0, 0];
  });
}

// Generate monochrome badge icon (72x72)
function generateBadge(size: number) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.45;

  return createPng(size, size, (x, y) => {
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist <= radius) {
      const nx = (x - cx) / (size * 0.5);
      const ny = (y - cy) / (size * 0.5);

      const inCupBody =
        ny >= -0.15 &&
        ny <= 0.35 &&
        Math.abs(nx) <= 0.34 - (ny > 0 ? ny * 0.15 : 0);
      const inHandleOuter =
        ny >= -0.05 && ny <= 0.25 && nx >= 0.25 && nx <= 0.48;
      const inHandleInner =
        ny >= 0.02 && ny <= 0.18 && nx >= 0.31 && nx <= 0.41;
      const inCupHandle = inHandleOuter && !inHandleInner;
      const inSaucer = ny >= 0.38 && ny <= 0.45 && Math.abs(nx) <= 0.44;

      if (inCupBody || inCupHandle || inSaucer) {
        return [255, 255, 255, 255];
      }
    }
    return [0, 0, 0, 0];
  });
}

const iconsDir = path.join(process.cwd(), "public", "icons");
fs.writeFileSync(path.join(iconsDir, "icon-192.png"), generateIcon(192));
fs.writeFileSync(path.join(iconsDir, "icon-512.png"), generateIcon(512));
fs.writeFileSync(path.join(iconsDir, "icon-maskable.png"), generateIcon(512, true));
fs.writeFileSync(path.join(iconsDir, "badge-72.png"), generateBadge(72));

console.log("Successfully generated all PWA icons in public/icons/");
