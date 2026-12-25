import { useMemo } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useStyle, useVideo } from './context';
import { shown, wordKey } from './text';
import type { Line, Timeline, Word } from './types';

/* Captions burned into the picture, a few words at a time, the one being said in colour. Many people watch without
 * sound, so they are on unless the video turns them off. */

type Phrase = { scene: number; words: Word[]; start: number; end: number };

/** Words the voice says as numbers, shown as digits: {"two thousand": "2 000"}. */
function replaced(words: Word[], replace: Record<string, string>): Word[] {
  const rules = Object.entries(replace)
    .map(([from, to]) => ({ keys: from.split(/\s+/).map(wordKey), to }))
    .sort((a, b) => b.keys.length - a.keys.length);
  const result: Word[] = [];
  for (let i = 0; i < words.length; ) {
    const rule = rules.find(({ keys }) => keys.every((key, n) => words[i + n] && wordKey(words[i + n].text) === key));
    if (!rule) {
      result.push(words[i++]);
      continue;
    }
    const last = words[i + rule.keys.length - 1];
    result.push({ text: rule.to + (last.text.match(/[^\p{L}\p{N}]*$/u)?.[0] ?? ''), start: words[i].start, end: last.end });
    i += rule.keys.length;
  }
  return result;
}

/** Cuts a line into phrases that fit on the screen: at punctuation where there is some, else where they get long. */
export function phrasesOf(lines: Line[], longest: number, replace: Record<string, string> = {}, scenes: Timeline['scenes'] = []): Phrase[] {
  const phrases: Phrase[] = [];
  for (const line of lines) {
    const words = replaced(line.words, replace);
    let part: Word[] = [];
    const length = (list: Word[]) => list.map((word) => word.text).join(' ').length;
    const close = () => {
      if (part.length) phrases.push({ scene: line.scene, words: part, start: part[0].start, end: part[part.length - 1].end });
      part = [];
    };
    const first = phrases.length;
    words.forEach((word, i) => {
      if (part.length && length([...part, word]) > longest) close();
      part.push(word);
      const left = words.length - 1 - i;
      if (/[,.;:!?…—]$/.test(word.text) && length(part) >= longest * 0.4 && left !== 1) close();
    });
    close();
    // A word left alone at the end of a line gets company: the word before it, or it joins them if there's room.
    const [before, alone] = phrases.slice(-2);
    if (phrases.length - first >= 2 && alone.words.length === 1) {
      if (length([...before.words, ...alone.words]) <= longest * 1.15) phrases.splice(-2, 2, { ...before, words: [...before.words, ...alone.words], end: alone.end });
      else if (before.words.length > 2) {
        const moved = before.words[before.words.length - 1];
        const kept = before.words.slice(0, -1);
        phrases.splice(-2, 2, { ...before, words: kept, end: kept[kept.length - 1].end }, { ...alone, words: [moved, ...alone.words], start: moved.start });
      }
    }
  }
  // Each phrase stays until the next one, unless the silence is long. Where the scene changes, so do the words.
  const starts = phrases.map((phrase, i) => {
    const cut = i > 0 && phrases[i - 1].scene !== phrase.scene ? scenes[phrase.scene]?.start : undefined;
    return cut !== undefined && phrase.start - cut < 0.4 ? cut : phrase.start - 0.06;
  });
  return phrases.map((phrase, i) => {
    const next = phrases[i + 1];
    const end = next && next.start - phrase.end < 0.5 ? starts[i + 1] : phrase.end + 0.3;
    return { ...phrase, start: starts[i], end: next && next.scene !== phrase.scene ? Math.min(end, scenes[phrase.scene]?.end ?? end) : end };
  });
}

export const Captions = () => {
  const { spec, timeline } = useVideo();
  const style = useStyle();
  const look = style.captions ?? {};
  const { width, height, fps } = useVideoConfig();
  const now = useCurrentFrame() / fps;
  const options = spec.captions === false ? undefined : (spec.captions ?? {});
  const tall = height > width;
  const phrases = useMemo(() => phrasesOf(timeline.lines, tall ? 22 : 34, options?.replace, timeline.scenes), [timeline, tall, options?.replace]);
  if (!options) return null;
  const phrase = phrases.find((one) => now >= one.start && now < one.end);
  if (!phrase) return null;
  const own = spec.scenes[phrase.scene].captions;
  if (own === false) return null;
  const size = options.size ?? Math.min(width, height) * (look.size ?? 0.068);
  const outline = look.plate ? null : look.outline === undefined ? 'rgba(12,12,16,0.92)' : look.outline;
  const y = own?.y ?? options.y ?? (tall ? 0.775 : 0.88);
  const current = phrase.words.reduce((last, word, i) => (now >= word.start - 0.03 ? i : last), 0);
  return (
    <div
      style={{
        position: 'absolute',
        left: '5%',
        right: '5%',
        top: `${y * 100}%`,
        transform: 'translateY(-50%)',
        textAlign: 'center',
        fontFamily: look.font ?? style.text,
        fontWeight: look.weight ?? 800,
        fontSize: size,
        lineHeight: 1.15,
        letterSpacing: '-0.01em',
        color: look.color ?? '#fff',
        textTransform: look.upper ? 'uppercase' : undefined,
        WebkitTextStroke: outline ? `${size * 0.16}px ${outline}` : undefined,
        paintOrder: 'stroke fill',
        textShadow: outline ? `0 ${size * 0.05}px ${size * 0.12}px rgba(0,0,0,0.45)` : undefined,
      }}
    >
      <span style={look.plate ? { display: 'inline-block', background: look.plate, padding: `${size * 0.22}px ${size * 0.5}px ${size * 0.28}px` } : undefined}>
        {phrase.words.map((word, i) => (
          <span key={i} style={{ color: i === current ? (look.spoken ?? '#ffd84a') : undefined }}>
            {i > 0 && ' '}
            {shown(word.text, spec.lang).replace(/[«»"“”]|[,.;:]+$/g, '')}
          </span>
        ))}
      </span>
    </div>
  );
};
