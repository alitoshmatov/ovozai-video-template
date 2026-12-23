# Making videos here

This folder makes short narrated videos. The person brings an idea; you research it, write the script, plan the
pictures, make the voice, images and clips with OvozAI's tools, build the scenes and render the finished file. Speak
the person's language, and explain things without assuming they know code.

**No `DESIGN.md` here yet, a *Still open* line in it, no voice chosen, or OvozAI's tools missing? Follow `START.md`
first.** It settles the page's design with the person, connects OvozAI, and leads to their first video.

@DESIGN.md

`DESIGN.md` is what makes this page's videos its own: the look, the words for every picture, the voice, what comes back
in each video, and what the person has corrected. It goes before anything below. `videos/sky-blue` is an example in
another design: read its `video.json`, `scenes.tsx` and `notes.md` before your first video, for how things are done and
not for how they look.

## From an idea to a video

1. **Understand it.** What is the video about, for whom, in what language, and for where (vertical for Reels, Shorts,
   TikTok and Stories; wide for YouTube)? Ask only what you can't guess well.
2. **Check the facts.** Look up every date, number, name and claim, and write them with their sources in `notes.md`.
   What you can't confirm stays out, or is said as uncertain.
3. **Write the script** (below) and decide on the pictures. `npm run new <name>` makes the folder; write everything
   into `video.json`.
4. **See it before paying for it.** `npm run plan <name>` finds mistakes and prints what everything will cost.
   `npm run sheet <name>` draws the video with placeholders and guessed timing: open the picture and look.
5. **Show the person the script and the cost, and wait for their yes.** Everything OvozAI makes takes their credits.
6. **Make it** with the OvozAI tools, the voice first, since all timing follows it. Add each file as soon as it's made:
   ```bash
   npm run add <name> voice "<url>" "<words_url>"
   npm run add <name> <id> "<url>"
   ```
   Look at every picture. If something is wrong, say what and make that one again, with the person's knowledge.
7. **Look the whole video over.** `npm run sheet <name>` again, and read every cell (the list is below). Fix, repeat.
8. **`npm run render <name>`**, once it's right. Give the person `out/<name>/<name>.mp4` and `cover.jpg`, a caption for
   the post, and what they should check themselves: how the voice says names, facts you were less sure of.

**Then ask what they don't like.** Three or four rounds are normal. Fix it, and ask yourself whether it would have
made other videos better too: if so, add a line under *Learned* in `DESIGN.md` (when it applies, what to do, from
which video), and say that you did. What fitted only this video stays in its `notes.md`.

A change goes the same way: only what changed is made again. A new word in the script means a new voice (the
whole script in one take, so it sounds like one person speaking), and the plan says so.

## OvozAI's tools

They come from the OvozAI connector (`START.md`, step 3, if they're missing). `prices` has what each thing costs, what's
left, and the page where the person buys more.

- `make_voiceover`: send the script exactly as `npm run plan` prints it, always with `timestamps: true`. `voice` and
  `style` come from `video.json`. `list_voices` has them all, the person's own cloned voice first.
- `clone_voice`: free, only their own voice. With no arguments it gives the page to record on.
- `make_image`: the asset's `prompt`, `aspect` and `size`. For `like`, pass those pictures' ids or links in `images`.
- `make_clip`: takes a minute or so and answers with an id: call `get_result` until it's done. For `from`, pass that
  picture as `first_frame`. **It's by far the most expensive thing here**: use it where real movement is the point
  (water, fire, a crowd, a machine), and move still pictures in the scene for the rest.
- `make_sound_effect`, when it's there: for a sound that `npm run sounds` doesn't have.
- `upload_link`: to send a picture of the person's own, to change it or keep its character.
- `transcribe`: for a video the person narrates themselves. Send the recording with `upload_link`, transcribe it with
  `timestamps: true` and `format: "srt"`, save the answer as an `.srt` file, write in `say` what they really said, then
  `npm run add <name> voice <recording> <file>.srt`.

Files are kept for 7 days, so add them at once. If a tool says it's busy, wait a minute and try again; failures cost
nothing.

## The script

- **The first sentence decides whether people stay.** Open on one clear, surprising claim or moment about something the
  viewer knows, with no greeting, no "in this video", no long number and no term they haven't met. It has to make sense
  to someone who sees only that sentence. The first frame shows the same thing.
- One idea a video. Each sentence gives something new and leads to the next. The answer or twist comes last.
- Write for the ear: short sentences, everyday words, one thought each. Read it aloud in your head.
- As long as the story needs and no longer. A minute is about 750 characters, silences included.
- Write numbers, units and abbreviations as they're said ("three thousand"), and let `captions.replace` show digits.
- End on the payoff. One short line may follow it: a question worth answering, or who to send the video to.
- In Uzbek write o', g' and ' with a plain apostrophe: the captions turn them into the right letters.

The voice's `style` says how to read: a mood, a pace, who is speaking to whom, in English and in a few words. Keep the
same voice and style through a series, so that people recognise it.

## Pictures

- **Give each video a visual idea that belongs to its subject**, and one style for all its pictures: name the material
  (cut paper, clay, ink, watercolour, a photograph), the light and the colours in every prompt, in the same words.
- Say what is in the picture, from where it's seen, what is large and what is small, and that there's no text. Words on
  the screen are drawn by the scenes, always spelled right.
- The same character or place twice: make it once, then pass it in `like`.
- For something that moves on its own, ask for the object alone "on a plain pure white background" and set
  `"cutout": true`. Then it can slide, turn and land on its word.
- `1K` is enough for a full frame. Take `2K` where the camera goes close.
- Leave room: headlines sit near the top, captions in the lower quarter.
- Diagrams, graphs, maps, rays, numbers and arrows are better drawn in code than as an image: exact, sharp, and they
  move with the words. See `videos/sky-blue/scenes.tsx`.
- Pictures of real people, brands and other people's work: only with the right to use them. Don't make something that
  passes for a real photo or recording of an event that didn't happen.

## Scenes

A scene holds one thought and changes when the thought does. Something should happen on the words: an object lands as
it's named, a number counts as it's said. A picture that only sits there for five seconds is too long; a cut every
second is too fast to follow. A camera move needs a reason too.

| Scene | What it does | Its props |
|---|---|---|
| `Picture` | one picture, slow camera | `image`, `from` and `to` (`x`, `y` 0–1, `zoom`), `headline`, `headlineAt` |
| `Clip` | one clip | `clip`, `volume` (its own sound), `headline`, `headlineAt` |
| `Stage` | things that arrive on their words | `background`, `items`: `image` or `text`, `x`, `y`, `width`, `size`, `color`, `turn`, `at`, `until`, `enter`, `to`, `drift` |
| `Number` | a number that counts up | `value`, `from`, `before`, `after`, `decimals`, `label`, `image`, `at` |
| `Steps` | a list, one at a time | `title`, `items` (`text`, `at`), `numbered` |
| `custom:Name` | anything | exported from the video's `scenes.tsx` |

Write a custom scene whenever the ready ones don't show the thing itself. Everything must follow from the current time:
no `Math.random()`, no CSS animations, no timers (Remotion draws each frame on its own). What you have for it:

- **The frame:** 1080×1920, 1920×1080 or 1080×1080, 30 frames a second. In a vertical video the handle is top right at
  about y 160–200, a headline starts at y 250, and captions sit round y 1500: keep what matters between y 480 and
  1400.
- **`src/engine/context.tsx`:** `useScene()` gives `now` and `seconds` (since the scene's start, and its length);
  `useCue()` turns a cue into seconds, `cue("@honey")`; `useLook()` the colours and fonts; `useAsset(id)` a file's
  `src`; `useShown()` a text with the language's own letters.
- **`src/engine/motion.ts`:** `arrive(now, at, length)`, `travel(now, from, to)` and `steady(now, from, to)` go from 0
  to 1; `mix(a, b, amount)` is what lies between; `scatter("seed")` stands in for a random number.
- **`src/scenes/parts.tsx`:** `Paper` (the background), `Shot` (a picture or clip with a camera), `Words` (text),
  `Headline`.

**When things happen** is a cue: `1.5` (seconds into the scene), `"@honey"` (when that word is said; `"@honey#2"` the
second time), `"L2"` and `"L2e"` (a line's start and end), `"end"`, each with an offset: `"@honey-0.2"`.

`enter` is how a scene comes in: `cut` (the usual one), `fade`, `slide`, `rise`. `hold` keeps it longer after its last
word. The looks are in `src/engine/looks.ts`; `npm run looks <look> <look>` draws them side by side.

## Sound

- The voice is always clearly on top. Effects play at 0.4 and backgrounds far under that; raise them only when asked.
- An effect belongs to something seen: a landing, a turn, a scene arriving. Two or three in a scene is plenty.
- `ambience` is a quiet real place under the voice: `wind`, `rain`, `sea`, `city`, `room`, `fire`. It can change with a
  scene, or be `null`.
- `npm run sounds` lists the sounds. They were made in code for this template and are free to use in any video.

## What to look for on the sheet

- Every word spelled right, nothing cut off, nothing on top of something else, captions readable on every picture.
- The first frame alone tells what the video is about, and would make someone stop.
- Each picture shows what is being said at that moment, and neighbouring scenes don't look the same.
- In a vertical video nothing important in the top 8 % or the bottom 18 %, where the apps put their own buttons.
- Pictures: extra fingers, wrong objects, stray letters, a style that differs from the others.

For a movement, `npm run sheet <name> 4-8` draws twelve moments between those seconds. No picture has the sound in it:
ask the person to listen for that.

## Commands

```bash
npm install                 # once
npm run new <name>          # start a video
npm run plan <name>         # mistakes, and what is left to make with its cost
npm run add <name> <id> …   # put a made file in
npm run sheet <name>        # the whole video in one or two pictures: out/<name>/sheet-1.jpg
npm run sheet <name> 4-8    # a movement, moment by moment: out/<name>/moments.jpg
npm run cover <name>        # out/<name>/cover.jpg
npm run render <name>       # out/<name>/<name>.mp4
npm run looks <look> …      # looks side by side: out/looks.jpg
npm run sounds              # the sound library
npm run types               # after changing code
npm run studio              # Remotion's own editor, for the person to play the video and scrub through it
```

`videos/<name>/files.json` and `words.json` are written by `npm run add`: don't edit them.
