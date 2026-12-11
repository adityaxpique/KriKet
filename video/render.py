"""Render video.html to an MP4, frame by frame, using headless Microsoft Edge (or Chrome) and ffmpeg.

    python render.py                         # KriKet-invite.mp4, 30 fps, with the built-in soundtrack
    python render.py --music song.mp3        # use your own song instead (trimmed and faded to fit)
    python render.py --fps 24 --preview 10   # quick low-cost check of the first 10 seconds

Needs: Python 3.9+, numpy, websockets, requests, ffmpeg on PATH (or imageio-ffmpeg), and Edge/Chrome.
Fonts load from Google Fonts, so stay online while rendering.
"""
import argparse
import asyncio
import base64
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

import requests
import websockets

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import soundtrack  # noqa: E402

BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/microsoft-edge",
]


def find_ffmpeg():
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except ImportError:
        sys.exit("ffmpeg not found: install it or `pip install imageio-ffmpeg`")


class CDP:
    """the smallest possible Chrome DevTools Protocol client"""
    def __init__(self, ws):
        self.ws, self.n = ws, 0

    async def call(self, method, **params):
        self.n += 1
        my = self.n
        await self.ws.send(json.dumps({"id": my, "method": method, "params": params}))
        while True:
            msg = json.loads(await self.ws.recv())
            if msg.get("id") == my:
                if "error" in msg:
                    raise RuntimeError(f"{method}: {msg['error']}")
                return msg.get("result", {})

    async def js(self, expr, await_promise=False):
        r = await self.call("Runtime.evaluate", expression=expr, returnByValue=True, awaitPromise=await_promise)
        if "exceptionDetails" in r:
            raise RuntimeError(r["exceptionDetails"].get("text", "JS error") + ": " + json.dumps(r["exceptionDetails"])[:400])
        return r.get("result", {}).get("value")


async def render(args):
    browser = args.browser or next((b for b in BROWSERS if os.path.exists(b)), None)
    if not browser:
        sys.exit("No Edge/Chrome found: pass --browser PATH")
    ffmpeg = find_ffmpeg()
    port = 9333
    profile = tempfile.mkdtemp(prefix="kriket-render-")
    url = (HERE / "video.html").as_uri() + "#render"
    proc = subprocess.Popen([browser, "--headless=new", f"--remote-debugging-port={port}", f"--user-data-dir={profile}",
                             "--hide-scrollbars", "--mute-audio", "--no-first-run", "--disable-gpu", "--window-size=1080,1920",
                             "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(100):
            try:
                pages = [t for t in requests.get(f"http://127.0.0.1:{port}/json", timeout=1).json() if t.get("type") == "page"]
                if pages:
                    break
            except requests.RequestException:
                pass
            time.sleep(.2)
        else:
            sys.exit("Browser did not start")

        async with websockets.connect(pages[0]["webSocketDebuggerUrl"], max_size=None) as ws:
            cdp = CDP(ws)
            await cdp.call("Page.enable")
            await cdp.call("Emulation.setDeviceMetricsOverride", width=1080, height=1920, deviceScaleFactor=1, mobile=False)
            await cdp.call("Page.navigate", url=url)
            for _ in range(300):
                await asyncio.sleep(.1)
                try:
                    if await cdp.js("window.__ready === true"):
                        break
                except RuntimeError:
                    pass
            else:
                sys.exit("video.html never became ready (fonts or images failed to load?)")

            duration = float(await cdp.js("DURATION"))
            cues = await cdp.js("JSON.parse(JSON.stringify(CUES))")
            length = min(duration, args.preview) if args.preview else duration
            frames = int(round(length * args.fps))

            out = Path(args.out).resolve()
            audio = Path(profile) / "audio.wav"
            if args.music:
                # the guest's own song: trimmed to length, faded out at the end
                subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-i", args.music, "-t", str(duration),
                                "-af", f"afade=t=out:st={max(0, duration - 2.5)}:d=2.5", "-ar", "44100", "-ac", "2", str(audio)], check=True)
            elif not args.silent:
                soundtrack.make(cues, duration, str(audio))

            cmd = [ffmpeg, "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(args.fps), "-c:v", "mjpeg", "-i", "-"]
            if audio.exists():
                cmd += ["-i", str(audio), "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-shortest"]
            # JPEG frames are full-range; convert to standard TV-range yuv420p so every phone shows true colours
            cmd += ["-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-color_range", "tv",
                    "-c:v", "libx264", "-preset", "medium", "-crf", str(args.crf), "-r", str(args.fps),
                    "-movflags", "+faststart", str(out)]
            enc = subprocess.Popen(cmd, stdin=subprocess.PIPE)

            t0 = time.time()
            for i in range(frames):
                await cdp.js(f"seek({i / args.fps:.5f})")
                shot = await cdp.call("Page.captureScreenshot", format="jpeg", quality=93, fromSurface=True)
                enc.stdin.write(base64.b64decode(shot["data"]))
                if i % args.fps == 0 or i == frames - 1:
                    done = (i + 1) / frames
                    eta = (time.time() - t0) / done * (1 - done)
                    print(f"\r  frame {i + 1}/{frames}  ({done:5.1%})  ~{eta:4.0f}s left", end="", flush=True)
            enc.stdin.close()
            enc.wait()
            print(f"\nSaved {out}  ({out.stat().st_size / 1e6:.1f} MB, {length:.1f}s @ {args.fps} fps)")
            if not args.silent and not args.music:
                keep = out.with_suffix(".wav")
                shutil.copy(audio, keep)
                print(f"Soundtrack also saved as {keep.name}")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except subprocess.TimeoutExpired:
            proc.kill()
        shutil.rmtree(profile, ignore_errors=True)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--out", default=str(HERE / "KriKet-invite.mp4"))
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--crf", type=int, default=19, help="quality: lower is better, 18–23 is sensible")
    p.add_argument("--music", help="an audio file to use instead of the generated soundtrack")
    p.add_argument("--silent", action="store_true", help="no audio at all")
    p.add_argument("--preview", type=float, help="only render the first N seconds")
    p.add_argument("--browser", help="path to Edge or Chrome")
    asyncio.run(render(p.parse_args()))


if __name__ == "__main__":
    main()
