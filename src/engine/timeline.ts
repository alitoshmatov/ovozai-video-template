import type { Line, SpokenWord, Timeline, VideoSpec, VoicePart, Word } from './types';
import { spokenWords, wordKey } from './text';

const CHARS_A_SECOND = 14.5; // a calm narrator, for videos without a voice yet
const LEAD = 0.18; // a scene appears this long before its first word
const LAST_HOLD = 0.7; // the last scene stays this long after the last word
const EDGE = 0.12; // kept around each line when a silence is shortened

type RawLine = { scene: number; text: string; words: string[] };

const linesOf = (spec: VideoSpec): RawLine[] =>
  spec.scenes.flatMap((scene, i) => (scene.say ?? []).map((text) => ({ scene: i, text, words: spokenWords(text) })));

/** Gives every line its words' times in the recording. The recording's words are the script's own, in order; where one
 *  was split or joined, the search looks a few words ahead. */
function timesInRecording(lines: RawLine[], spoken: SpokenWord[]): Word[][] {
  const heard = spoken.filter((word) => wordKey(word.word));
  let next = 0;
  let last = 0;
  return lines.map((line) =>
    line.words.map((text) => {
      const key = wordKey(text);
      let found = -1;
      for (let i = next; i < Math.min(heard.length, next + 6); i++) {
        if (wordKey(heard[i].word) === key) {
          found = i;
          break;
        }
      }
      if (found < 0 && next < heard.length) found = next;
      if (found < 0) return { text, start: last, end: last };
      next = found + 1;
      last = heard[found].end;
      return { text, start: heard[found].start, end: heard[found].end };
    }),
  );
}

/** Times guessed from the text's length, so that a video can be looked at before its voice is made. */
function guessedTimes(lines: RawLine[], pause: number): Word[][] {
  let at = 0.2;
  return lines.map((line) => {
    const words = line.words.map((text) => {
      const start = at;
      at += (text.length + 1) / CHARS_A_SECOND;
      return { text, start, end: at - 0.04 };
    });
    at += pause;
    return words;
  });
}

export function buildTimeline(spec: VideoSpec, spoken: SpokenWord[] | undefined): Timeline {
  const pause = spec.pause ?? 0.45;
  const raw = linesOf(spec);
  const guessed = !spoken?.length;
  const times = guessed ? guessedTimes(raw, pause) : timesInRecording(raw, spoken);

  const lines: Line[] = [];
  const voice: VoicePart[] = [];
  const scenes: Timeline['scenes'] = [];
  let now = 0; // the video's clock
  let index = 0;

  spec.scenes.forEach((scene, i) => {
    const start = i === 0 ? 0 : now;
    const mine = raw.filter((line) => line.scene === i).length;
    if (!mine) {
      now = start + (scene.seconds ?? 2);
      scenes.push({ start, end: now });
      return;
    }
    for (let n = 0; n < mine; n++, index++) {
      const words = times[index];
      const from = words[0].start;
      const to = words[words.length - 1].end;
      // The silence before this line, as it was read but never longer than `pause`; at a scene's start, a short lead.
      const before = index > 0 ? Math.max(0, from - times[index - 1][times[index - 1].length - 1].end) : from;
      const gap = n === 0 ? (i === 0 ? Math.min(before, 0.25) : LEAD) : Math.min(before, pause);
      const at = now + gap;
      const shift = at - from;
      lines.push({
        scene: i,
        text: raw[index].text,
        start: at,
        end: to + shift,
        words: words.map((word) => ({ text: word.text, start: word.start + shift, end: word.end + shift })),
      });
      const room = Math.min(EDGE, before / 2, gap);
      const following = times[index + 1]?.[0].start;
      const after = following === undefined ? 0.4 : Math.min(EDGE, Math.max(0, following - to) / 2);
      voice.push({ at: at - room, from: from - room, to: to + after });
      now = to + shift;
    }
    // Between scenes the voice's own silence is kept too, up to `pause`: part of it is the next scene's lead.
    const last = i === spec.scenes.length - 1;
    const silence = times[index] ? times[index][0].start - times[index - 1][times[index - 1].length - 1].end : 0;
    now += last ? LAST_HOLD : Math.max(0, Math.min(silence, pause) - LEAD);
    now += scene.hold ?? 0;
    scenes.push({ start, end: now });
  });

  return { seconds: Math.max(1, now), scenes, lines, voice, guessed };
}
