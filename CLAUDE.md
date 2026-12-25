# Making videos here

This folder makes short narrated videos. The person brings an idea; you check the facts, write the script, design the
pictures, make the voice and images with OvozAI, build the scenes and render the finished file. Speak the person's
language, and explain things without assuming they know code.

**First time here** (no `node_modules`, or `npm run connect` doesn't find a key)? Follow `START.md`.

What this person has asked for before, if anything: @MINE.md

## From an idea to a video

1. **Understand it.** Ask only what you can't guess well. Take vertical (Reels, Shorts, TikTok) and their language for
   granted.
2. **The style.** If they haven't named one, open `styles.html` for them and recommend two or three for this idea. A
   style they used before is a good first suggestion, not a rule. 3D takes you the longest to build: say so.
3. **Check the facts.** Look up every date, number, name and claim, and write them with their sources in `notes.md`.
   What you can't confirm stays out, or is said as uncertain.
4. **Write the script** (below), then **design the cover and the scenes** (below). `npm run new <name> <style>` makes the
   folder.
5. **See it before paying for it.** `npm run plan <name>` finds mistakes. `npm run sheet <name>` draws the whole video
   with guessed timing and empty places for pictures. Open it and look. Fix what's wrong now: it's free.
6. **Show the person the script and the price, and wait for their yes.** `npm run make <name>` prints the price and makes
   nothing.
7. **`npm run make <name> yes`** makes everything that's missing. Look at every picture. To make one again, change its
   prompt and run `npm run make <name> yes <id>`: it's paid for again, so tell them.
8. **Look the whole video over** with the real voice: `npm run sheet <name>`, read every cell (the list is below), fix,
   repeat.
9. **`npm run render <name>`**, once it's right: it draws the same pictures as the sheet, with the voice and sounds. Give the person `out/<name>/<name>.mp4` and `cover.jpg`, open the video
   for them, and say what they should check themselves: how the voice says names, facts you were less sure of.

**Then ask what they don't like**, fix it, and render again. Only what changed is made again: a new word in the script
means a new voice (the whole script in one take, so it sounds like one person speaking), and the plan says so. If a
correction would hold for their next videos too (a voice, a colour, "no jokes"), write it in `MINE.md` in one line and
say that you did.

## The styles

Each is a folder in `src/styles/<id>`: `style.ts` (colours and letters), `index.tsx` (the pieces it draws with) and
`STYLE.md` (how to use them well). **Before designing, read the style's `STYLE.md`, the comments in its `index.tsx`, and
its example in `examples/style-<id>`**: `video.json` and `scenes.tsx`.

The example shows how things are done. **It isn't a form to fill in**: a video about bread that has the example's scene
with a loaf where the tulip was is a failure. Design a new picture for every subject, and add the pieces it needs in
the video's own `scenes.tsx`. `colors` in `video.json` changes the style's colours for one video. Don't mix two styles.

## The script

- **The first sentence decides whether people stay.** Open on one clear, surprising claim or moment about something the
  viewer knows, with no greeting, no "in this video", no long number and no term they haven't met. It has to make sense
  to someone who sees only that sentence.
- One idea a video. Each sentence gives something new and leads to the next. The answer or twist comes last.
- Write for the ear: short sentences, everyday words, one thought each. Read it aloud in your head.
- As long as the story needs and no longer. A minute is about 750 characters, silences included.
- Write numbers, units and abbreviations as they're said ("three thousand"), and let `captions.replace` show digits.
- End on the payoff. One short line may follow it: a question worth answering, or who to send the video to.
- In Uzbek write o', g' and ' with a plain apostrophe: the captions turn them into the right letters.

`voice.style` says how to read: a mood, a pace, who is speaking to whom, in English and in a few words.

## The cover and the scenes

Before any code, write in `notes.md` what the cover shows and one line a scene: what we see, and why.

- **The cover** is what people see before they decide, and it's small on a phone. One picture that tells the subject
  without its words: the thing itself, large, at its most telling moment. One to five words in large letters, one
  surprise. It fills the frame: no small object in the middle of an empty background. `cover` is its moment in seconds;
  the first frame of the video should be nearly as strong.
- **Show the thing, don't list words about it.** For each sentence ask what a person would point at. A heading with an
  icon under it is not a scene.
- **Something happens on the words**: the object lands as it's named, the number counts as it's said, the part moves when
  the voice says that it does. Nothing waits empty for its word: the scene is already a picture at its first frame.
- A scene holds one thought and changes when the thought does. A still picture for five seconds is too long; a cut every
  second is too fast. A camera move needs a reason too.
- Real shapes and proportions: look the thing up before drawing it. Light, middle and shadow on large shapes.
- Neighbouring scenes don't look the same.

## Building scenes

`video.json` lists the scenes; `src/engine/types.ts` has every field. A scene is `custom:Name`, exported from the video's
`scenes.tsx`, or one of the ready ones, which work in every style:

| Scene | What it does | Its props |
|---|---|---|
| `Picture` | one picture, slow camera | `image`, `from` and `to` (`x`, `y` 0–1, `zoom`), `headline`, `headlineAt` |
| `Clip` | one clip | `clip`, `volume` (its own sound), `headline`, `headlineAt` |
| `Stage` | things that arrive on their words | `background`, `items`: `image` or `text`, `x`, `y`, `width`, `size`, `color`, `turn`, `at`, `until`, `enter`, `to`, `drift` |
| `Number` | a number that counts up | `value`, `from`, `before`, `after`, `decimals`, `label`, `image`, `at` |
| `Steps` | a list, one at a time | `title`, `items` (`text`, `at`), `numbered` |

Everything follows from the current time: no `Math.random()`, no CSS animations, no timers (Remotion draws each frame on
its own).

- **The frame:** 1080×1920, 1920×1080 or 1080×1080, 30 frames a second. In a vertical video a headline starts at about y
  230, captions sit round y 1490: keep what matters between y 230 and 1400, and nothing important in the lowest 18 %,
  where the apps put their buttons.
- **`src/engine/context.tsx`:** `useScene()` gives `now` and `seconds` (since the scene's start, and its length);
  `useCue()` turns a cue into seconds, `cue('@honey')`; `useColors()` the style's colours; `useAsset(id)` a file's `src`;
  `useShown()` a text with the language's own letters.
- **`src/engine/motion.ts`:** `arrive(now, at, length)`, `travel(now, from, to)` and `steady(now, from, to)` go from 0 to
  1; `mix(a, b, amount)` is what lies between; `scatter('seed')` stands in for a random number.
- **`src/engine/draw.tsx`** and **`shapes.ts`:** `Drawing` (an SVG over the frame), `Stroke` (a line that draws itself),
  `Enter` (moves what's inside in at its moment), `During` (shows something from one moment to another, a headline that
  gives way to the next), and paths: `smooth`, `straight`, `ring`, `box`, `burst`, `shaky`.

**When things happen** is a cue: `1.5` (seconds into the scene), `"@honey"` (when that word is said, matched by how it
begins; `"@honey#2"` the second time), `"L2"` and `"L2e"` (a line's start and end), `"end"`, each with an offset:
`"@honey-0.2"`. `enter` is how a scene comes in: `cut` (the usual one), `fade`, `slide`, `rise`. `hold` keeps it longer
after its last word.

## Pictures, clips and sounds from OvozAI

They go in `assets`, each with `make` and a `prompt`; `npm run make` does the rest.

- **`image`** (500 credits): what is in it, from where it's seen, the material, the light, the colours, and that there's
  no text. Words on the screen are drawn by the scenes, always spelled right. `1K` is enough for a full frame.
- An object that moves on its own: ask for the object alone, whole, "on a plain pure white background", and set
  `"cutout": true`.
- The same thing twice: make it once, then name it in the other's `like`.
- **`clip`** (from 800 credits a second): by far the most expensive thing here. Use one where real movement is the point
  (water, fire, smoke), and `from` to start it on a picture you have.
- **`effect`** (at least 900): only for a sound that `npm run sounds` doesn't have.
- The person's own files: an asset without `make`, then `npm run add <name> <id> <file>`.
- Pictures of real people, brands and other people's work: only with the right to use them. Don't make something that
  passes for a real photo or recording of an event that didn't happen.

**Their own voice.** Cloning is free, and only their own voice: they record about a minute, and one sentence of consent, at
https://app.ovozai.uz/voice. Then `npm run voices` lists it first; put its id (`clone:…`) in `voice.name`. Or they record
each video themselves: write in `say` what they really say, then `npm run add <name> voice <recording>`.

If OvozAI is busy, wait a minute and run the same command again: what's made already isn't made twice, and failures cost
nothing.

## Sound

- The voice is always clearly on top. Effects play at 0.4 and backgrounds far under that; raise them only when asked.
- An effect belongs to something seen: a landing, a turn, a scene arriving. Two or three in a scene is plenty.
- `ambience` is a quiet real place under the voice: `wind`, `rain`, `sea`, `city`, `room`, `fire`. It can change with a
  scene, or be `null`.

## What to look for on the sheet

- The cover, small: would it stop someone, and is it clear what it's about without reading?
- Every word spelled right, nothing cut off, nothing on top of something else, captions readable on every scene.
- Each picture shows what is being said at that moment. No scene is an empty background with a small thing in it.
- Pictures from OvozAI: extra parts, wrong objects, stray letters, a style that differs from the others.

For a movement, `npm run sheet <name> 4-8` draws twelve moments between those seconds. No picture has the sound in it: ask
the person to listen for that.

## Commands

```bash
npm install                      # once
npm run connect                  # sign in to OvozAI in the browser; says how many credits are left
npm run new <name> <style>       # start a video
npm run plan <name>              # mistakes, and what is left to make with its price
npm run sheet <name>             # the whole video in one or two pictures: out/<name>/sheet-1.jpg
npm run sheet <name> 4-8         # a movement, moment by moment: out/<name>/moments.jpg
npm run make <name>              # the price of what's missing; makes nothing
npm run make <name> yes          # makes it, after the person's yes
npm run make <name> yes <id>     # makes one thing again
npm run add <name> <id> <file>   # the person's own picture, clip, sound or recording (id: voice)
npm run cover <name>             # out/<name>/cover.jpg
npm run render <name>            # out/<name>/<name>.mp4
npm run render <name> 1          # slower and lighter, when the computer is weak or busy
npm run voices                   # voices: their own first
npm run sounds                   # the sound library
npm run types                    # after changing code
npm run studio                   # Remotion's own editor, to play the video and scrub through it
```

`files.json` and `words.json` in a video's folder are written by these commands: don't edit them. `.env` holds the
person's OvozAI key: never print it, copy it or put it in a message.
