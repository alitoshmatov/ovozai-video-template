# Make videos by talking to Claude

*[O'zbekcha](README.uz.md)*

Tell Claude an idea and choose a style. It checks the facts, writes the script, draws every scene and puts together a
finished video with captions and sound. The voice and pictures come from [OvozAI](https://ovozai.uz).

![Eleven styles: 3D, collage, pixel, comic, neon, chalkboard, blueprint, doodle, bold type, phone, pictures](public/styles/all.jpg)

## Start

1. Install [Claude](https://claude.com/download) and open its **Code** tab (a paid Claude plan; Pro is enough to begin).
2. Choose a new, empty folder and send this, with your idea at the end:

```text
Make me a short video.
Download this template: https://github.com/alitoshmatov/ovozai-video-template/archive/refs/heads/main.zip, put the files inside it in this folder, and follow START.md.
My idea: (write what the video is about)
```

Claude opens the styles for you, and you answer with a number. OvozAI opens by itself: you sign in and press **Connect**.
Claude shows you the script and its price, and you say yes. It does the rest.

If it stops halfway, open the folder again and write **"Let's continue"**. For the next video, start a new session in the
same folder and write your idea in one sentence.

## Good to know

- **What it costs.** The first connection to OvozAI comes with 1,800 free credits. In the styles drawn in code (all but
  collage and pictures) only the voice takes credits, about 400 a minute. A picture is 500, a video clip from 800 a
  second. Rendering happens on your computer and is free. You buy more credits [here](https://app.ovozai.uz/buy/api).
- **Your own voice.** Tell Claude: it can be cloned for free, or you record it yourself and give Claude the file.
- **Your own pictures.** Give Claude the files.
- **Your key** is in the `.env` file in this folder. If you give the folder to someone, leave that file out.
- **Play a video while you work on it:** `npm run studio`.
- The sounds in `public/sounds` were made for this template. Use them in any video, free.
- Videos are built with [Remotion](https://remotion.dev). It's free for individuals and companies of up to 3 people;
  larger ones need [its licence](https://remotion.dev/license).
