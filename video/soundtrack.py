"""An original soundtrack for the #KriKet video invite, synthesised from scratch (no samples, no licensing).

A bhangra-style dhol groove with a plucked tumbi-like riff and a low drone, plus sound effects
(floodlight flash, bat crack, crowd cheer, whooshes, stamp, scoreboard clacks) placed on the cue
times exported by video.html.

    make(cues: dict, duration: float, path: str)
"""
import wave
import numpy as np

SR = 44100
BPM = 112


def _t(n):
    return np.arange(n) / SR


def _place(buf, sig, at, gain=1.0):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def _lowpass(x, k):
    """moving-average low-pass, k samples wide"""
    if k <= 1:
        return x
    c = np.cumsum(np.concatenate([[0.0], x]))
    y = (c[k:] - c[:-k]) / k
    return np.concatenate([y, np.zeros(k - 1)])


# ---------- instruments ----------
def dhol_bass(rng):
    n = int(.42 * SR); t = _t(n)
    f = 52 + 70 * np.exp(-t * 30)                       # pitch drops like a struck dhol
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 7.5)
    click = rng.standard_normal(n) * np.exp(-t * 320) * .25
    return (s + click) * .9


def dhol_slap(rng):
    n = int(.16 * SR); t = _t(n)
    noise = rng.standard_normal(n)
    noise = noise - _lowpass(noise, 6)                  # crude high-pass
    tone = np.sin(2 * np.pi * 540 * t) * .5
    return (noise * .55 + tone) * np.exp(-t * 34) * .55


def pluck(freq, dur=.42):
    n = int(dur * SR); t = _t(n)
    s = np.zeros(n)
    for k in range(1, 9):                               # bright additive pluck, highs decay faster
        s += np.sin(2 * np.pi * freq * k * t + k) / k * np.exp(-t * (5 + 3.2 * k))
    return s * np.minimum(1, t * 400) * .32


def drone(n):
    t = _t(n)
    d = 146.83                                          # D3
    s = (np.sin(2 * np.pi * d * t) + .6 * np.sin(2 * np.pi * d * 1.5 * t) + .35 * np.sin(2 * np.pi * d * 2 * t)) / 2
    return s * (.6 + .4 * np.sin(2 * np.pi * .18 * t)) * .06


# ---------- effects ----------
def fx_crack(rng):
    n = int(.25 * SR); t = _t(n)
    noise = rng.standard_normal(n); noise = noise - _lowpass(noise, 3)
    wood = np.sin(2 * np.pi * 1250 * t) * np.exp(-t * 60) + np.sin(2 * np.pi * 2300 * t) * np.exp(-t * 90) * .5
    return (noise * np.exp(-t * 140) * .9 + wood) * .9


def fx_cheer(rng, dur=3.2):
    n = int(dur * SR); t = _t(n)
    env = np.minimum(1, t / .35) * np.exp(-np.maximum(0, t - .9) * 1.4)
    out = np.zeros((n, 2))
    for ch in range(2):
        x = rng.standard_normal(n)
        band = _lowpass(x, 4) - _lowpass(x, 40)          # roughly 1–10 kHz crowd hiss
        mod = 1 + .35 * np.sin(2 * np.pi * (5.5 + ch) * t + ch)  # a bit of crowd flutter
        out[:, ch] = band * env * mod
    return out * .55


def fx_whoosh(rng, dur=.6):
    n = int(dur * SR); t = _t(n)
    x = rng.standard_normal(n)
    a = _lowpass(x, 3) - _lowpass(x, 24)
    env = np.sin(np.pi * t / dur) ** 2
    return a * env * .45


def fx_flash(rng):
    n = int(1.4 * SR); t = _t(n)
    hum = np.sin(2 * np.pi * 100 * t) * .3 + np.sin(2 * np.pi * 200 * t) * .15
    thunk = np.sin(2 * np.pi * 60 * t) * np.exp(-t * 12)
    return (hum * np.exp(-t * 2.5) + thunk) * .5


def fx_stamp(rng):
    n = int(.35 * SR); t = _t(n)
    return (np.sin(2 * np.pi * 70 * t) * np.exp(-t * 18) + rng.standard_normal(n) * np.exp(-t * 80) * .4) * .9


def fx_clack(rng):
    n = int(.08 * SR); t = _t(n)
    return (np.sin(2 * np.pi * 900 * t) + rng.standard_normal(n) * .6) * np.exp(-t * 90) * .4


# ---------- the mix ----------
def make(cues, duration, path):
    rng = np.random.default_rng(1402)
    n = int(duration * SR) + SR
    music = np.zeros(n)
    sfx = np.zeros((n, 2))

    step = 60 / BPM / 4                                 # 16th notes
    bass_steps = {0, 6, 8, 11}
    slap_steps = {3, 4, 10, 12, 14}
    ghost_steps = {7, 15}
    bass, slap = dhol_bass(rng), dhol_slap(rng)

    # D major pentatonic riff (D E F# A B), two bars, plucked
    NOTE = {'D5': 587.33, 'E5': 659.25, 'F#5': 739.99, 'A5': 880.0, 'B5': 987.77, 'D6': 1174.66, 'A4': 440.0, 'B4': 493.88}
    riff = ['D5', None, 'F#5', 'A5', None, 'B5', 'A5', None, 'F#5', None, 'E5', 'D5', None, 'E5', 'F#5', None,
            'A5', None, 'B5', 'D6', None, 'B5', 'A5', None, 'F#5', None, 'A5', 'F#5', 'E5', None, 'D5', None]
    plucks = {k: pluck(v) for k, v in NOTE.items()}

    groove_in = cues.get('flash', .3) + .2              # drums come in with the floodlights
    riff_in = 3.1                                       # melody joins for the over
    i = 0
    while True:
        at = groove_in + i * step
        if at > duration - .3:
            break
        s = i % 16
        build = min(1, (at - groove_in) / 2.5)
        if s in bass_steps:
            _place(music, bass, at, .9 * build + .1)
        if s in slap_steps:
            _place(music, slap, at, (.7 if s != 14 else .5) * build)
        if s in ghost_steps:
            _place(music, slap, at, .22 * build)
        if at >= riff_in:
            note = riff[i % len(riff)]
            if note:
                _place(music, plucks[note], at, .55)
        i += 1
    music += drone(n)

    # breathe out under the big moments
    duck = np.ones(n)
    for c, d in ((cues['thwack'], .9), (cues['hash'], 1.2)):
        a = int(c * SR); b = min(n, a + int(d * SR))
        duck[a:b] = np.minimum(duck[a:b], .45 + .55 * np.linspace(0, 1, b - a))
    music *= duck

    # effects
    mono = lambda sig, at, g=1.0: (_place(sfx[:, 0], sig, at, g), _place(sfx[:, 1], sig, at, g))
    mono(fx_flash(rng), cues['flash'], .8)
    mono(fx_whoosh(rng, .35), cues['bowl'] - .05, .6)
    mono(fx_clack(rng), cues['bounce'], 1.0)
    mono(fx_crack(rng), cues['thwack'], 1.1)
    for at in cues['swish']:
        mono(fx_whoosh(rng), at - .2, .8)
    mono(fx_stamp(rng), cues['stamp'], 1.0)
    for at in cues['rows']:
        mono(fx_clack(rng), at + .15, .5)
    for at in cues['fixtures']:
        mono(fx_whoosh(rng, .4), at - .05, .5)
    for at in cues['plates']:
        mono(fx_clack(rng), at, .9)
    for at, g in ((cues['cheer'], 1.0), (cues['hash'], 1.15)):
        ch = fx_cheer(rng)
        _place(sfx[:, 0], ch[:, 0], at, g); _place(sfx[:, 1], ch[:, 1], at, g)
    mono(fx_crack(rng), cues['hash'] - .05, .7)

    mix = np.stack([music, music], axis=1) * .8 + sfx
    # fade in / out
    fade_in = int(.3 * SR); fade_out = int(2.2 * SR); end = int(duration * SR)
    mix[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
    mix[end - fade_out:end] *= np.linspace(1, 0, fade_out)[:, None]
    mix = mix[:end]
    mix /= max(1e-9, np.abs(mix).max()) / .89          # about -1 dBFS peak

    pcm = (mix * 32767).astype('<i2')
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    return path
