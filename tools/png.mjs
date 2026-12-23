import { readFileSync, writeFileSync } from "node:fs";
import { crc32, deflateSync, inflateSync } from "node:zlib";

// Reads and writes the plain PNG files ffmpeg makes (8 bits a colour, RGB or RGBA, not interlaced), as RGBA pixels.

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export function readPng(file) {
  const data = readFileSync(file);
  let width, height, channels;
  const parts = [];
  for (let at = 8; at < data.length; ) {
    const length = data.readUInt32BE(at);
    const type = data.toString("latin1", at + 4, at + 8);
    const body = data.subarray(at + 8, at + 8 + length);
    if (type === "IHDR") {
      [width, height, channels] = [body.readUInt32BE(0), body.readUInt32BE(4), { 2: 3, 6: 4 }[body[9]]];
      if (body[8] !== 8 || !channels || body[12]) throw new Error("This kind of PNG can't be read here.");
    } else if (type === "IDAT") parts.push(body);
    at += length + 12;
  }
  const raw = inflateSync(Buffer.concat(parts));
  const row = width * channels;
  const pixels = Buffer.alloc(width * height * 4, 255);
  let above = Buffer.alloc(row);
  for (let y = 0; y < height; y++) {
    const how = raw[y * (row + 1)];
    const line = raw.subarray(y * (row + 1) + 1, (y + 1) * (row + 1));
    for (let i = 0; i < row; i++) {
      const left = i >= channels ? line[i - channels] : 0;
      const up = above[i];
      const corner = i >= channels ? above[i - channels] : 0;
      let guess = 0;
      if (how === 1) guess = left;
      else if (how === 2) guess = up;
      else if (how === 3) guess = (left + up) >> 1;
      else if (how === 4) {
        const [a, b, c] = [Math.abs(up - corner), Math.abs(left - corner), Math.abs(left + up - 2 * corner)];
        guess = a <= b && a <= c ? left : b <= c ? up : corner;
      }
      line[i] = (line[i] + guess) & 255;
    }
    for (let x = 0; x < width; x++) for (let c = 0; c < channels; c++) pixels[(y * width + x) * 4 + c] = line[x * channels + c];
    above = line;
  }
  return { width, height, pixels };
}

export function writePng(file, { width, height, pixels }) {
  const raw = Buffer.alloc(height * (width * 4 + 1));
  // Each pixel as its difference from the one above: much smaller than writing them as they are.
  for (let y = 0; y < height; y++) {
    const start = y * (width * 4 + 1);
    raw[start] = y ? 2 : 0;
    for (let i = 0; i < width * 4; i++) raw[start + 1 + i] = pixels[y * width * 4 + i] - (y ? pixels[(y - 1) * width * 4 + i] : 0);
  }
  const chunk = (type, body) => {
    const named = Buffer.concat([Buffer.from(type, "latin1"), body]);
    const size = Buffer.alloc(4);
    const check = Buffer.alloc(4);
    size.writeUInt32BE(body.length);
    check.writeUInt32BE(crc32(named));
    return Buffer.concat([size, named, check]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6, 0, 0, 0], 8);
  writeFileSync(file, Buffer.concat([SIGNATURE, chunk("IHDR", header), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]));
}
