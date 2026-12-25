import { rmSync } from "node:fs";
import { ffmpeg } from "./common.mjs";
import { readPng, writePng } from "./png.mjs";

// An object drawn on plain white, without the white: from the edges inwards, so white parts inside the object stay.
// Then it's trimmed to the object. Returns how much of the picture was background.

// Asked for plain white, a model often paints off-white paper instead. So the background is whatever colour runs along
// the picture's border, give or take how much it varies there.
function backdrop(pixels, width, height) {
  const border = [];
  for (let x = 0; x < width; x += 2) border.push(x, (height - 1) * width + x);
  for (let y = 0; y < height; y += 2) border.push(y * width, y * width + width - 1);
  const at = (list, share) => list.sort((a, b) => a - b)[Math.floor((list.length - 1) * share)];
  const colour = [0, 1, 2].map((c) => at(border.map((i) => pixels[i * 4 + c]), 0.5));
  const off = border.map((i) => Math.max(...colour.map((value, c) => value - pixels[i * 4 + c])));
  return { colour, slack: Math.min(34, Math.max(11, at(off, 0.97) + 8)) };
}

export function cutOut(from, to, holes = false) {
  const plain = `${to}.plain.png`;
  ffmpeg(["-i", from, "-frames:v", "1", "-pix_fmt", "rgb24", plain]);
  const { width, height, pixels } = readPng(plain);
  rmSync(plain);
  const count = width * height;
  const { colour, slack } = backdrop(pixels, width, height);
  // How light a pixel is next to the background: 255 is the background's own colour.
  const light = (i) => 255 - Math.max(0, colour[0] - pixels[i * 4], colour[1] - pixels[i * 4 + 1], colour[2] - pixels[i * 4 + 2]);
  const WHITE = 255 - slack;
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
  // White shut in by the object (between chains, inside a handle) stays, unless it was asked to go too: every patch of
  // it larger than a five-hundredth of the picture.
  if (holes) {
    const seen = new Uint8Array(count);
    const patch = new Int32Array(count);
    for (let start = 0; start < count; start++) {
      if (seen[start] || outside[start] || light(start) < WHITE) continue;
      let size = 0;
      const join = (i) => {
        if (!seen[i] && !outside[i] && light(i) >= WHITE) {
          seen[i] = 1;
          patch[size++] = i;
        }
      };
      join(start);
      for (let at = 0; at < size; at++) around(patch[at], join);
      if (size > count / 500) for (let at = 0; at < size; at++) outside[patch[at]] = 1;
    }
  }

  // Dust: anything left that isn't joined to the object and is smaller than a two-thousandth of the picture.
  const known = new Uint8Array(count);
  const bit = new Int32Array(count);
  for (let start = 0; start < count; start++) {
    if (known[start] || outside[start]) continue;
    let size = 0;
    const join = (i) => {
      if (!known[i] && !outside[i]) {
        known[i] = 1;
        bit[size++] = i;
      }
    };
    join(start);
    for (let at = 0; at < size; at++) around(bit[at], join);
    if (size < count / 2000) for (let at = 0; at < size; at++) outside[bit[at]] = 1;
  }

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
        const value = 255 - Math.max(0, colour[0] - original[other * 4], colour[1] - original[other * 4 + 1], colour[2] - original[other * 4 + 2]);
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
