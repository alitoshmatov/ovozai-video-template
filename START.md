# From an idea to a finished video

The person has pasted a short prompt with an idea in it. Take them to a finished video with as few questions as
possible: they choose a style from pictures, sign in to OvozAI once, and say yes to the script and its price.
Everything else you do or decide yourself. Don't ask about their page, their audience, colours, fonts or a schedule.

**How to talk.** Most people here have never seen code. Use their language and everyday words, short messages, one thing
at a time. You run every command. Say what a wait is for. When they don't know, choose for them and go on. Never ask
for a password, a card number or a code.

**If it stopped halfway** ("let's continue"), see what's there: `node_modules` (1), a video in `videos/` with a style (2),
`npm run connect` says how many credits are left (3), what `npm run plan <name>` still lists (4). Go on from the first
thing that's missing.

## 1. Set up, while they choose

- This folder's files belong in the folder that's open in Claude, not in a folder inside it.
- Node.js 22.2 or later (`node -v`). Without it: on Windows `winget install OpenJS.NodeJS.LTS`; on a Mac `brew install
  node` if they have Homebrew, else the installer from https://nodejs.org, which they click through themselves. If it
  still isn't found afterwards, they quit Claude fully, open it again in this folder and write "let's continue".
- Start `npm install` in the background and go on. It also fetches a small browser that draws the videos: about 600 MB on
  the disk in all, and on a slow connection it takes a while. Nothing in steps 2 and 3 needs it.
- If Claude keeps asking them to allow things, they can choose **Auto** in the mode menu by the message box.

## 2. The style

No idea in the prompt? Ask for it in one sentence, or offer three from everyday life, each as a video's first sentence.

Open `styles.html` for them in their browser (`open styles.html` on a Mac, `start "" styles.html` on Windows): eleven
styles as moving examples, with numbers, and voices to listen to. In your message name the two or three that suit
**their idea** and say in half a sentence how it would look in each: "Neon: your café's sign lights up letter by letter".
Your own choice comes first. Use the question tool if you have it; they answer with a number. If they'd rather leave
it to you, take your first one.

The voice is Charon unless they name another from the page. Don't ask about it. If they want their own voice, see
*Their own voice* in `CLAUDE.md`.

## 3. OvozAI

You write, plan and put the video together. The voice and any pictures are made by OvozAI, a paid service (its author
made this template too). Say so plainly, and that the first connection comes with 1,800 free credits. In the styles
drawn in code (all but Collage and Pictures) only the voice costs anything, about 400 credits a minute, so the free ones
make several videos. Nothing is spent without their yes.

Run `npm run connect` **in the background**, because it waits for them: it opens OvozAI in their browser, they sign in
with Telegram or Google (a new account is made by itself) and press **Ulash** (*Connect*). That's all: the key comes back
into this folder's `.env` by itself, and the command says how many credits there are.

- The page didn't open? The command prints its link; they open it on this same computer.
- It can't work this way (a remote computer, a strict browser)? They make a key themselves at https://app.ovozai.uz, under
  **API**, and you run `npm run connect <key>`. Never repeat the key in a message or put it in another file.
- Not enough credits later? The command that says so gives the page where they buy more. They pay there themselves; the
  credits are the kind for the API, and they don't expire. Suggest the smallest pack.

## 4. The video

Follow `CLAUDE.md` from *From an idea to a video*. For a first video:

- Keep it to about 30 seconds, so that they see a result soon.
- Say how long it will take and that they can leave it working.
- When you give it to them, ask what they don't like, and say that two or three rounds are normal. "The second scene is
  boring" or "the voice is too fast" is enough; turning that into a change is your job.

At the end tell them how to make the next one: a new session in this same folder, and the idea in one sentence.
