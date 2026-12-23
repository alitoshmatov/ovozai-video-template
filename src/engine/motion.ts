import { Easing, interpolate } from 'remotion';

const settle = Easing.bezier(0.16, 1, 0.3, 1);
const both = Easing.bezier(0.65, 0, 0.35, 1);

/** 0 before `at`, 1 once `length` seconds have passed: fast at first, then settling. Good for things that arrive. */
export const arrive = (now: number, at: number, length = 0.45) =>
  interpolate(now, [at, at + length], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: settle });

/** The same, slow at both ends. Good for camera moves and things that travel. */
export const travel = (now: number, from: number, to: number) =>
  interpolate(now, [from, Math.max(from + 0.01, to)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: both });

/** 0 to 1 at a steady speed. */
export const steady = (now: number, from: number, to: number) =>
  interpolate(now, [from, Math.max(from + 0.01, to)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** The same number between 0 and 1 for the same words, for things that should look scattered but never change. */
export function scatter(seed: string) {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 2246822507);
  hash ^= hash >>> 13;
  return (hash >>> 0) / 4294967296;
}
