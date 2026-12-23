# Make videos by talking to Claude

*[O'zbekcha](README.uz.md)*

Tell Claude an idea. It checks the facts, writes the script, records the voice, draws the pictures and puts together a
finished video with captions and sound. Everything it needs to make comes from one place,
[OvozAI](https://ovozai.uz): voices (your own cloned one too), images, video clips and transcripts, paid with one
balance of credits.

`videos/sky-blue` is an example: 30 seconds about why the sky is blue, 5,708 credits.

## Start

1. Install [Claude](https://claude.com/download) and open its **Code** tab (a paid Claude plan; Pro is enough to begin).
2. Choose a new, empty folder and send this:

   > Download https://github.com/alitoshmatov/ovozai-video-template/archive/refs/heads/main.zip,
   > put the files inside it directly in this folder, read START.md and follow it.
   > I'm not a programmer: talk to me simply and run the commands yourself.

Claude sets everything up, asks about your page and settles a design with you by showing pictures, helps you connect
OvozAI (the first connection comes with 1,800 free credits, enough for a 30-second video with two pictures) and clone
your voice if you want to, and then makes your first video. It shows you the script and the cost in credits before it
makes anything. You buy more credits [here](https://app.ovozai.uz/buy/api).

If it stops halfway, open the folder again and write **"Let's continue"**. For the next video, start a new session in the
same folder and write your idea in one sentence.

In a terminal, connect OvozAI with `claude mcp add --transport http ovozai https://api.ovozai.uz/mcp`, then `/mcp`.

## Good to know

- **What it costs.** `npm run plan <name>` prints the price of everything still to make, from OvozAI's current price
  list. Voices and images are cheap, video clips aren't, so most movement is drawn from still pictures. Rendering
  happens on your computer and is free.
- **Your own voice.** Ask Claude to clone it, or record it yourself and give Claude the file.
- **Your own pictures and recordings.** Give Claude the files.
- **Your own style.** It's in `DESIGN.md`, which Claude writes with you on the first day and adds your corrections to.
  `CLAUDE.md` is how Claude works in this folder. Both are yours to change.
- **Play a video while you work on it:** `npm run studio`.
- The sounds in `public/sounds` were made for this template. Use them in any video, free.
- Videos are built with [Remotion](https://remotion.dev). It's free for individuals and companies of up to 3 people;
  larger ones need [its licence](https://remotion.dev/license).
