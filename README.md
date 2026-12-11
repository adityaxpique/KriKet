# #KriKet · Niket & Krishna

A cricket-themed wedding invite: **The Kriket League · The Final**, 29–31 January 2027 at The Wild Crest, Jim Corbett.

**Live:** https://kriket-three.vercel.app/

## The website

Plain HTML, CSS and JavaScript, with no build step. Open `index.html` in a browser, or host the folder anywhere that serves static files.

- **All the details live in [`config.js`](config.js):** names, dates, events, venue, story, WhatsApp numbers and RSVP deadline. Edit that file; the page fills itself in.
- **Personalised links:** add `?to=Name` to the address, for example `index.html?to=Kapoor%20family`. The invite then greets that guest and prefills their name in the RSVP.
- **Sponsor logos** are drawn by [`logos.js`](logos.js).
- **Images** used on the page are in `assets/`. The original artwork they were made from is kept in `source-art/`.

## The video invite

`video/KriKet-invite.mp4` is a 47-second vertical (1080×1920) video for WhatsApp status and Instagram. It reads the same `config.js`, so after changing details, rebuild it:

```
cd video
python render.py                    # with the generated soundtrack (~5 min)
python render.py --music song.mp3   # with your own song instead
```

Rendering needs Python 3.9+ with `numpy`, `websockets` and `requests`, plus ffmpeg and Microsoft Edge or Google Chrome. Open `video/video.html` in a browser for a quick looping preview.
