import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const crcTable = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

// pixel(u, v) takes 0..1 coordinates and returns [r, g, b]
function makePng(size, pixel) {
  const SS = 3; // 3x3 supersampling for smooth edges
  const stride = size * 3 + 1;
  const raw = Buffer.alloc(stride * size);

  for (let y = 0; y < size; y++) {
    raw[y * stride] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      let r = 0,
        g = 0,
        b = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const [pr, pg, pb] = pixel(
            (x + (sx + 0.5) / SS) / size,
            (y + (sy + 0.5) / SS) / size,
          );
          r += pr;
          g += pg;
          b += pb;
        }
      }
      const n = SS * SS;
      const o = y * stride + 1 + x * 3;
      raw[o] = Math.round(r / n);
      raw[o + 1] = Math.round(g / n);
      raw[o + 2] = Math.round(b / n);
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

function inRoundedRect(u, v, x0, y0, x1, y1, r) {
  if (u < x0 || u > x1 || v < y0 || v > y1) return false;
  const cx = clamp(u, x0 + r, x1 - r);
  const cy = clamp(v, y0 + r, y1 - r);
  return Math.hypot(u - cx, v - cy) <= r;
}

const BG = [17, 17, 17];
const WHITE = [255, 255, 255];
const INK = [17, 17, 17];
const GREEN = [22, 163, 74];

// A receipt with three item lines and a green "total" bar.
// Everything sits inside the middle 60%, so it survives maskable cropping.
function receipt(u, v) {
  if (!inRoundedRect(u, v, 0.3, 0.2, 0.7, 0.8, 0.04)) return BG;
  if (inRoundedRect(u, v, 0.38, 0.31, 0.62, 0.35, 0.01)) return INK;
  if (inRoundedRect(u, v, 0.38, 0.43, 0.62, 0.47, 0.01)) return INK;
  if (inRoundedRect(u, v, 0.38, 0.55, 0.62, 0.59, 0.01)) return INK;
  if (inRoundedRect(u, v, 0.38, 0.66, 0.62, 0.72, 0.01)) return GREEN;
  return WHITE;
}

mkdirSync("public/icons", { recursive: true });

const files = [
  ["icon-192.png", 192],
  ["icon-512.png", 512],
  ["icon-maskable-512.png", 512],
  ["apple-touch-icon.png", 180],
];

for (const [name, size] of files) {
  writeFileSync(`public/icons/${name}`, makePng(size, receipt));
  console.log("wrote public/icons/" + name);
}
