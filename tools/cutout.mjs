import { rmSync } from "node:fs";
import { ffmpeg } from "./common.mjs";
import { readPng, writePng } from "./png.mjs";

// An object drawn on plain white, without the white: from the edges inwards, so white parts inside the object stay.
// Then it's trimmed to the object. Returns how much of the picture was background.

const WHITE = 244; // this light or lighter in every colour is background

export function cutOut(from, to) {
  const plain = `${to}.plain.png`;
  ffmpeg(["-i", from, "-frames:v", "1", "-pix_fmt", "rgb24", plain]);
  const { width, height, pixels } = readPng(plain);
  rmSync(plain);
  const count = width * height;
  const light = (i) => Math.min(pixels[i * 4], pixels[i * 4 + 1], pixels[i * 4 + 2]);
  const outside = new Uint8Array(count);
  const queue = new Int32Array(count);
  let head = 0;
  let tail = 0;
  const reach = (i) => {
    if (!outside[i] && light(i) >= WHITE) {
      outside[i] = 1;
      queue[tail++] = i;
    }
  };
  for (let x = 0; x < width; x++) reach(x), reach((height - 1) * width + x);
  for (let y = 0; y < height; y++) reach(y * width), reach(y * width + width - 1);
  const around = (i, visit) => {
    const x = i % width;
    if (x > 0) visit(i - 1);
    if (x < width - 1) visit(i + 1);
    if (i >= width) visit(i - width);
    if (i < count - width) visit(i + width);
  };
  while (head < tail) around(queue[head++], reach);

  // The object's edge is its own colour mixed with the white behind it, about two pixels wide. For each such pixel the
  // darkest one close by stands for the object: it tells how much of the mix is white, and gives its colour back.
  const original = Buffer.from(pixels);
  const near = (i, reach, visit) => {
    const x = i % width;
    const y = (i - x) / width;
    for (let b = Math.max(0, y - reach); b <= Math.min(height - 1, y + reach); b++) for (let a = Math.max(0, x - reach); a <= Math.min(width - 1, x + reach); a++) visit(b * width + a);
  };
  let [left, top, right, bottom] = [width, height, 0, 0];
  for (let i = 0; i < count; i++) {
    if (outside[i]) {
      pixels[i * 4 + 3] = 0;
      continue;
    }
    let edge = false;
    near(i, 2, (other) => (edge ||= outside[other] === 1));
    if (edge) {
      const own = light(i);
      let darkest = i;
      let least = own;
      near(i, 3, (other) => {
        const value = Math.min(original[other * 4], original[other * 4 + 1], original[other * 4 + 2]);
        if (!outside[other] && value < least) [darkest, least] = [other, value];
      });
      const alpha = Math.min(1, (255 - own) / Math.max(1, 255 - least));
      if (alpha < 0.97) {
        for (let c = 0; c < 3; c++) pixels[i * 4 + c] = original[darkest * 4 + c];
        pixels[i * 4 + 3] = Math.round(alpha * 255);
      }
    }
    const x = i % width;
    const y = (i - x) / width;
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, y);
    bottom = Math.max(bottom, y);
  }
  if (right < left) [left, top, right, bottom] = [0, 0, width - 1, height - 1];
  const [wide, high] = [right - left + 1, bottom - top + 1];
  const trimmed = Buffer.alloc(wide * high * 4);
  for (let y = 0; y < high; y++) pixels.copy(trimmed, y * wide * 4, ((top + y) * width + left) * 4, ((top + y) * width + right + 1) * 4);
  writePng(to, { width: wide, height: high, pixels: trimmed });
  return tail / count;
}
