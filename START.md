# The first day: setting up a page's own video studio

Follow this until `DESIGN.md` is finished and the first video is made. At the end the person has a design that is
theirs, OvozAI connected, and a first video. After that `CLAUDE.md` and `DESIGN.md` are enough.

**How to talk.** Most people here have never seen code. Use their language and everyday words, one step at a time. You
run every command; they only do what only they can: choose, sign in, pay, record. Say what a wait is for. When they
don't know what to answer, choose for them, say why in one line, and go on. Never ask for a password, a card number or
a code.

**It can be picked up at any point.** The files say how far you got: `node_modules` (step 1), `DESIGN.md` without a
*Still open* line (step 2), the OvozAI tools in your tool list (step 3), a voice in `DESIGN.md` (step 4), a folder in
`videos/` besides `sky-blue` (step 5). A new session in this folder, or one whose limit ran out in the middle, goes on
from the first missing one. When someone writes "let's continue", look at these first.

## 1. The computer

- This folder's files should be in the folder that is open in Claude. If they had to go into a folder inside it, tell
  the person to open that one from the next session on.
- Node.js 22.2 or later (`node -v`). Without it: on Windows `winget install OpenJS.NodeJS.LTS`; on a Mac `brew install
  node` if they have Homebrew, else the installer from https://nodejs.org, which they click through themselves. If it
  still isn't found afterwards, they quit Claude fully, open it again in this folder and write "let's continue".
- `npm install`, then `npm run looks paper night clean`: the first picture also downloads a small browser that draws the
  videos, and shows that everything works. Together about 1 GB of free disk. Run them in the background and start the
  questions meanwhile.
- If Claude keeps asking them to allow things, they can choose **Auto** in the mode menu by the message box.

## 2. The design

Four short rounds, about ten minutes. Use the question tool with ready answers where you have it, put the answer you'd
choose first and say why; they can always write their own. Skip what they have already told you. Write `DESIGN.md`
(below) after the first round and fill it in after each one, with a line at the top saying what is *Still open*, so that
nothing they said is lost if the session stops. The line goes when all four rounds are done.

**The page.** What is it about, and who watches? Is it to teach, to entertain, to sell something of theirs, or news?
Its name or handle? If the page exists, ask for two or three screenshots of it, or at least its colours and logo: what
it already looks like is worth keeping. Take their language and a vertical video (Reels, Shorts, TikTok) for granted,
and say that you did.

**The pictures.** Open `public/styles/all.jpg` for them (`open` on a Mac, `start ""` on Windows): one scene in nine
styles, numbered. Name the two or three that suit their subject and why, and let them pick a number, mix two, or show a
picture they like. Ask too whether anything should never appear in their videos, such as people, faces or animals.

| | File | Words for the prompts |
|---|---|---|
| 1 | `paper` | layered cut-paper collage, visible paper fibres, clean scissor edges, soft shadows between the layers, warm daylight |
| 2 | `clay` | handmade modelling-clay miniature, soft rounded shapes with faint fingerprints, matte colours, small studio set, soft lamp light |
| 3 | `photo` | realistic photograph, natural light, true materials with small imperfections, 50 mm lens, shallow depth of field |
| 4 | `render3d` | polished 3D render like a modern animated film, smooth simplified shapes, soft light, rich clean colours |
| 5 | `flat` | flat vector illustration, simple geometric shapes, five solid colours, no outlines or gradients, generous empty space |
| 6 | `ink` | old black ink engraving on cream paper, fine hatching, one accent colour |
| 7 | `watercolour` | loose watercolour on rough white paper, wet washes, pencil lines showing under the paint |
| 8 | `night` | thin glowing lines on a deep dark background, two line colours, almost no fills |
| 9 | `poster` | mid-century screen-printed poster, bold simplified shapes, three inks, halftone dots, rough ink edges |

A style is a starting point. Make it this page's own: its colours, its light, a material or place from its subject. It
isn't final either: they see it on their own subject in step 5, before the other pictures are made.

**The colours and letters.** Write three looks in `src/engine/looks.ts` for this page: one calm, one bold, one they
wouldn't have thought of. Name them after the subject, and take the colours from it, not from the ready looks. The fonts
come from `@remotion/google-fonts` and must have the letters of their language. For Uzbek, ones that draw *oʻ* and *gʻ*
well are Noto Serif, PT Serif, Piazzolla, Yeseva One, Rubik, Golos Text, Manrope, Montserrat, Geologica and Onest; many
others put the mark on top of the letter or far from it.

`npm run looks <a> <b> <c> picture=<style> title="…" say="…" steps="…|…|…"`, with words from their subject, draws the
three side by side in `out/looks.jpg`. Look at it yourself first: every word must be easy to read. Then show it, let
them choose or ask for changes, and delete the looks that lost.

**What people will recognise.** Offer three small ideas that could come back in every video and belong only to this
page: an object that opens each one, a way things enter, a stamp on the answer, a colour that always means the same.
They pick one. Build it now as a scene that every video can use (`src/scenes/<Name>.tsx`, added to `SCENES` in
`src/scenes/index.tsx`), show them a picture of it, and write its name and props in `DESIGN.md`: only described, it
would come out different each time.

Then tell them what `DESIGN.md` says in five plain sentences, and change what they want changed. It's in their language,
except for the words that go into prompts. It looks like this:

````markdown
# The design of <page>

Every new video starts with this (`npm run new` copies it):

```json
{ "lang": "uz", "format": "vertical", "look": "<theirs>", "handle": "@<theirs>",
  "voice": { "name": "<step 4>", "style": "<mood, pace, who is speaking to whom, in English>" } }
```

- **The page:** what it's about, who watches, what a video should leave them with.
- **Pictures:** the exact words that go into every prompt. What never appears.
- **Colours and letters:** the look's name, and what each colour is for.
- **What people recognise:** the thing that comes back, and how it's used.
- **The voice:** who speaks and how.

## Learned

What the person corrected, one line each: when it applies, what to do, from which video.
````

## 3. OvozAI

Claude writes, plans and puts the video together. It can't make voices or pictures itself, so those come from OvozAI, a
separate paid service (its author made this template too). Say that plainly, with what it costs: the first connection
gives 1,800 free credits, https://api.ovozai.uz/v1/prices has the packs (tell them the smallest one's price in their
money), and `npm run plan` shows the price of a video before anything is made. Nothing is spent without their yes.

If your tool list already has OvozAI's tools (`prices`, `make_voiceover`, `make_image`), skip to the balance. Otherwise
walk them through this, and wait for them:

1. Open https://claude.ai/customize/connectors, signed in to the same Claude account as this app. (In the app:
   **Customize** in the sidebar, then **Connectors**.)
2. **+ Add** → **Add custom connector**, and paste `https://api.ovozai.uz/mcp` → **Continue** → sign-in method
   **OAuth** → **Add**. If a **Connect** button shows, press it.
3. OvozAI opens: they sign in with Telegram or Google (a new account is made by itself) and press **Connect** (*Ulash*
   in Uzbek).
4. They write "done" here. If you still don't have the tools, they start a new session in this same folder and write
   "let's continue". The tools load when a session starts.

In a terminal it's `claude mcp add --transport http ovozai https://api.ovozai.uz/mcp`, then `/mcp` to sign in. Do one or
the other: with both, the terminal's entry hides the app's.

**The balance.** Call `prices`: it has what's left, the packs, and the page where credits are bought. The free 1,800
are enough for a first video if it's small: a script of up to 450 characters (about 35 seconds) and **two** pictures,
the rest drawn in code. That leaves room to correct one picture; a third picture wouldn't. Offer it, so that they see
a result before paying anything, and say openly that more corrections, more pictures or moving clips need a pack. When
they need more, open the page `prices` gives (https://app.ovozai.uz/buy/api). They pay there themselves, with Click or
a Visa or Mastercard. Two things to say first: the credits for Claude are the **API and Claude** kind, not time for
the bot and website; and they don't expire. Call `prices` again afterwards to see that they arrived. Suggest the
smallest pack until they've made a few videos.

If they'd rather not pay, the rest still works: their own recording, their own photos, and scenes drawn in code.

## 4. The voice

Ask who speaks in the videos:

- **A ready voice.** Pick three from `list_voices` that suit the page and make the same short sentence with each (about
  60 characters, some 25 credits a voice). Download them, open them, and let the person choose by ear. If they'd rather
  leave it to you, choose from the descriptions and spend nothing.
- **Their own voice, cloned.** Free, and only their own. Call `clone_voice` with nothing: it gives a page where they
  record about a minute of speaking and then one sentence of consent. That sentence has to be read word for word in
  Russian, English, Turkish, Azerbaijani or Arabic (there is no Uzbek one yet); the voice itself then speaks Uzbek too.
  A quiet room, close to the microphone, the way they'd really talk in a video. Then find it in `list_voices` and make
  one sentence with it for them to hear.
- **They record each video themselves.** A phone is enough. `CLAUDE.md` says how to put a recording in.

Write the choice into `DESIGN.md`, in the json too.

## 5. The first video

Ask for the idea now. If they have none, offer three from their own subject, each as the first sentence of a video. Then
follow `CLAUDE.md`, with three differences for a first video:

- After their yes make only the voice and the first scene's picture, and let them hear and see both: it's the first time
  they meet their style on their own subject, and changing it now costs one picture. Then make the rest.
- Tell them how long it will take and that they can leave it working.
- When you give them the video, ask what they don't like, and say that the first one is rarely right: three or four
  rounds are normal and are what the design is made of. "The second picture is boring" or "the voice is too fast" is
  enough; turning that into a change is your job. What holds for later videos too goes under *Learned* in `DESIGN.md`.

At the end, tell them how to make the next one: a new session in this folder, and the idea in one sentence.
