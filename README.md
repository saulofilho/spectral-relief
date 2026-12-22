# Spectral Relief

A music visualizer study for synthesizers. The sound spectrum becomes a mountain range printed like a
press proof: frequency on the horizontal axis, energy as ridge height, time as depth. The ink is
halftone, stipple or line screen, never a smooth gradient.

**Live site: https://saulofilho.github.io/spectral-relief/**

![The intro screen: the title over a mountain range drawn in Normal colour](assets/readme/intro.jpg)

The site runs the same engine three ways: as a live proof in the browser, as a C port for the FM-1's
240 × 240 screen, and as a Max for Live device for Ableton Live. No libraries anywhere: Web Audio and
canvas 2D on the web, plain C on the device, `pfft~` and `v8ui` in Live.

## Contents

- [The live proof](#the-live-proof)
- [The console](#the-console)
- [Sound sources](#sound-sources)
- [Inks and colours](#inks-and-colours)
- [From sound to landscape](#from-sound-to-landscape)
- [Hardware targets](#hardware-targets)
- [Moodboard and principles](#moodboard-and-principles)
- [Run locally](#run-locally)
- [Project layout](#project-layout)
- [How the engine works](#how-the-engine-works)
- [Status](#status)

## The live proof

![The live proof in print colour with halftone ink, with blue annotations for time and frequency](assets/readme/proof-print.jpg)

Each moment of the spectrum is a ridge. Twelve times a second the current ridge is pushed back; the
past rises, drifts diagonally and fades into mist. The front is dark, rough and sharp. Annotations
in non-photo blue measure the picture like an engineer's chart: a time arrow along the slope, a log
frequency axis, and the loudest peak with its note and frequency.

What you can do with it:

| Action | How |
|---|---|
| Play the built-in synth | **PLAY** on the console, or *Play synth* |
| Draw a hardware synth or a mic | **INPUT** (see [Sound sources](#sound-sources)) |
| Draw an audio file | **FILE** |
| Hold the picture | **FREEZE** |
| Save the frame | **SAVE**: a PNG with the annotations |
| Record a video with its sound | **REC**: MP4 where the browser can, WebM otherwise, 12 Mbit/s |
| Fullscreen | **FULL**, the `F` key, or double-click the proof; `Esc` leaves |

In fullscreen a small toolbar (play, input, colour, ink, save, record) hides after 2.5 seconds
without the mouse, like a video player. With no sound at all, the proof runs a simulation of the
arpeggio, so the page is never empty. Audio only starts after a click.

With *prefers-reduced-motion*, the proof starts frozen.

## The console

![The console: transport keys, synth knobs, 7-segment readouts and print controls drawn as an inked equipment panel](assets/readme/console.jpg)

The proof is played from a console: its controls drawn as an inked equipment panel, after printed
cockpit pages (the Concorde pilot's notes), halftone prints of modular synths and vector equipment
illustrations. It is SVG drawn by [`assets/console.js`](assets/console.js), with no libraries.

![Close-up of the synth plate: knurled knobs lit from the left, halftone shadows, the VU meter and jacks](assets/readme/console-detail.jpg)

- **Four plates in an inked chassis.** TRANSPORT (keys and the annotations switch), SYNTH (pattern
  selector and five knobs, a VU meter, jacks), READOUT (cutoff, Q, peak, note, frame rate, source) and
  PRINT (colour and ink selectors, six knobs, a print control strip with 10–90% tint patches and
  registration marks).
- **One projection, one grid.** The panel is seen by a true orthographic camera, square to it and
  raised 56°: plates stay rectangular, heights rise straight up and every circle becomes the same
  ellipse. SYNTH and PRINT share their columns, and each row shares one centre line and one label line.
- **Light from the left.** Knobs are knurled cylinders with a paper band where the light falls and a
  white index stripe down the side. Keys, nuts and the meter bezel have a lit face.
- **Shadows in two layers.** A short solid core at the foot of each part, then a long fall in the same
  45° halftone screen as the proof. Readout windows are recessed, with halftone on their inner walls.
- **Print grain.** The plates darken toward the bottom through a fine dot screen, and one SVG filter
  wobbles the ink and wears it with paper specks, like a scanned print.

How to use it: drag a knob up or down, or scroll over it, to turn it. Click keys, switches and
selectors. Lit keys are inked solid and sit lower. The VU meter needle follows the real signal level.

The console owns no state. Every knob, key and switch drives the plain HTML control it stands for,
and follows it back, so the two always agree. Those controls stay on the page under **Precise
controls**, for the keyboard and screen readers; on screens up to 700 px wide they open on their own,
because the drawing is too small to turn with a finger there.

| Console | Control | Range |
|---|---|---|
| PLAY · FREEZE · INPUT · FILE · SAVE · REC · FULL | the transport buttons | |
| NOTES | annotations in non-photo blue | on / off |
| ARP · PAD · ACID | synth pattern | |
| CUTOFF | filter cutoff | 80 Hz → 9 kHz, exponential |
| RES | resonance | Q 0.5 → 22 |
| DETUNE | detune between the two saws | 0 → 40 cents |
| RELEASE | envelope release | 0.05 → 3 s |
| IN GAIN | live input gain | −12 → +18 dB |
| PRINT · ALPEN · NORMAL | colour mode | |
| DOT · STIPPLE · LINE | ink | |
| SCREEN | screen cell size | 3 → 10 px |
| DEPTH | layers of history | 10 → 64 |
| HEIGHT | ridge height | 15 → 75% |
| ROUGH | ridge noise | 0 → 100% |
| DRIFT | diagonal drift per layer | 0 → 8 px |
| TRAILS | Normal only: how slowly the old frame fades | off → 100% |

## Sound sources

- **Simulation.** With no audio, a model of the arpeggio's spectrum (harmonics through the same
  low-pass response) keeps the range moving.
- **Built-in synth.** Two detuned saws and a sub square through a resonant low-pass with its own
  envelope, then a 3/16 echo (feedback 0.35) and a compressor, at 112 BPM in A minor. Three patterns:
  *Arpeggio* (sixteenths over four chords, with a bass note every half bar), *Pad* (five-voice chords,
  slow attack) and *Acid* (a sixteen-step bass line with accents). Cutoff, resonance, detune and
  release change the sound and the landscape together.
- **Live input.** Reads a mic or an audio interface's line in, so a hardware synth can draw it. The
  FM-1 shows up as a USB audio input; *Live input* picks it automatically, switches to it when it is
  plugged in and falls back to the default input when it is unplugged. A device menu appears when
  there is more than one input.
- **Audio file.** Any file the browser can play, looped.

## Inks and colours

Three print screens with the same 0 to 100% ramp:

| Halftone (AM, 45°) | Stipple (FM) | Lines |
|---|---|---|
| ![Halftone ink](assets/readme/proof-print.jpg) | ![Stipple ink](assets/readme/ink-stipple.jpg) | ![Line screen ink](assets/readme/ink-lines.jpg) |
| The dot grows. Best for large masses and the slow movement of a pad. | The dot multiplies. Better for fast attacks and transients. | The line thickens, like engraving. Reads well in 1 bit on small screens. |

Three colour modes:

| Print | Alpenglow Neon | Normal |
|---|---|---|
| ![Print colour](assets/readme/proof-print.jpg) | ![Alpenglow Neon colour](assets/readme/colour-alpenglow.jpg) | ![Normal colour with trails](assets/readme/colour-normal.jpg) |
| One ink, one paper, one blue the press can't see. | Everything blue, cut by one low warm light on the crests. | Each slope coloured by the direction it faces, on black, with fading trails. |

**Print.** Paper `#E5E4E0`, ink `#26282D` (never pure black: it leans slightly blue, like a
photographed halftone), mist `#A7A8AC`, and non-photo blue `#3F7FB5` only for measurements and labels.

**Alpenglow Neon.** Shadows in petrol and navy (`#002732`), never black or grey; only the crests and
the faces turned to the sun catch tangerine `#E39E64` and pink `#D37C92`. The sky stays smooth, from
`#044185` through `#3595F6` to a lilac horizon `#AF83E9`; the masses stay granular.

**Normal.** Borrowed from the [TORUS experiment](https://saulofilho.github.io/TORUS/), which paints a
spinning torus with p5's `normalMaterial` and never clears the canvas. Faces turned right go red,
crests looking up go green, faces looking at you go blue. With Trails on, the old frame fades instead
of being erased, so past ridges leave ribbons.

## From sound to landscape

The mapping is fixed and readable: whoever turns the knob should see the mountain respond without a
legend.

| Sound | Landscape | In the prototype |
|---|---|---|
| Frequency | Horizontal axis, log scale. Lows on the left, highs on the right. | 30 Hz → 14 kHz, 192 columns |
| Energy per band | Ridge height. Each harmonic becomes a peak. | FFT 4096, γ 2.0 curve |
| Time | Depth. The current moment is in front; the past recedes, rises and fades. | 12 layers/s, diagonal drift |
| Filter cutoff | Where the range ends. Above the cutoff, a plain. | 80 Hz → 9 kHz |
| Resonance | Narrow, tall peaks at the cutoff, like rock needles. | Q 0.5 → 22 |
| Detune | Double ridges and a jagged edge. | 0 → 40 cents |
| Release and echo | The ridge lingers in the back layers before turning to mist. | delay 3/16, feedback 0.35 |
| Overall volume | Dust of dots in the sky, denser near the peaks. | Smoothed RMS |
| Silence | A plain of grain. | — |

## Hardware targets

![Previews of the FM-1 screen and the Ableton Live device strip, with their specifications](assets/readme/targets.jpg)

The page previews both targets at their real resolution, from the same sound and the same controls
as the proof.

### FM-1 firmware · [`fm1/`](fm1/)

A C port for the FM-1's 240 × 240 RGB565 screen: a 1024-point integer FFT, no libm, no allocation,
no framebuffer. It fills the screen in strips, the way the FM-1 firmwares already draw, and computes
the print screens per pixel instead of storing a threshold map. All three inks and colour modes are
in; Normal's trails need a full 240 × 240 framebuffer (113 KB), so they are off by default. A host
harness renders PPMs, and `fm1/host/test.sh` builds with AddressSanitizer and UBSan and renders every
ink and colour. The engine studies on the moodboard were rendered this way.

```bash
cc -O2 -I fm1 fm1/sr.c fm1/host/render.c -o render
./render -mode am -colour alpenglow -o fm1.ppm
```

Under 1 ms per 240 × 240 frame on a laptop; about 55 KB of RAM in all. Details, the firmware API and
the numbers are in [`fm1/README.md`](fm1/README.md).

### Max for Live · [`m4l/`](m4l/)

An Audio Effect that passes the sound through untouched and draws its spectrum in the device strip
(169 px tall), in light ink on Live's graphite. Put it right after an instrument (Wavetable,
Operator, Drift). `pfft~` writes one amplitude per bin into a `buffer~`, and a `v8ui` script with the
same engine draws it, with Ink, Colour, Depth, Height, Rough, Screen, Trails and Freeze as Live
parameters. The patch files are built from code:

```bash
node m4l/build.mjs
node m4l/test/mock-max.cjs 0 1 out.ppm    # ink 0–2, colour 0–2, against a mock of Max's JS API
```

Install and controls are in [`m4l/README.md`](m4l/README.md). The yardstick for the strip was
[Sebastian Mitchell's](https://sebas.design/wt) Wavetable redesign study, where each unison voice
became a readable line; here, each harmonic becomes a peak.

## Moodboard and principles

![The moodboard: two found halftone and stipple mountain references and two studies rendered by the engine](assets/readme/moodboard.jpg)

Two found references and two studies printed by the engine itself make the same move: a landscape
you read like data. None uses colour, and none uses a continuous outline. The shape comes from ink
density, and the edge is always jagged by the dot itself.

Rules for every proof:

1. **Density, not strokes.** Every shape comes from the amount of ink. No vector lines, no smooth
   gradients, no glow.
2. **The past fades.** Back layers lose contrast and gain mist. The front is dark, rough and sharp.
3. **Annotate like an engineer.** Blue monospaced labels with real units: Hz, note, Q.
4. **Big dots on small screens.** On synth displays the screen drops to 3–4 px and line mode wins.
5. **Jagged is honest.** The serrated edge comes from the grid and the detune. Don't smooth it.
6. **Silence draws too.** Without sound, a plain and dust remain. The screen is never empty.

Type: headings in [Archivo](https://fonts.google.com/specimen/Archivo) at width 125, weight 850;
readouts in [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono).

## Run locally

The site is static. Serve the folder and open it:

```bash
python3 -m http.server 8737
```

Then open http://localhost:8737. Live input needs `localhost` or HTTPS, because browsers only give
microphone access to secure origins.

### Publishing

GitHub Pages serves the `main` branch from the root folder. The `.nojekyll` file makes Pages serve
the files as they are. The CSS and JS links carry a version (`?v=11`); bump it with any change to
those files, so a new page never runs an old cached script.

### Regenerating the README images

With the site served on port 8737 and Google Chrome installed:

```bash
node tools/readme-shots.mjs assets/readme
```

It drives headless Chrome over the DevTools protocol and writes PNGs; the comment at the top of the
script converts them to the JPEGs used here.

## Project layout

```
index.html                  the page
assets/
  spectral-relief.js        drawing engine (canvas 2D), synth, live input, capture, fullscreen
  console.js                the console (SVG); drives the form controls, reads the engine via window.SR
  style.css                 styles
  icons/, favicon.svg       icons; og-image.jpg is the share card (both drawn by tools/brand.swift)
  readme/                   images for this README
site.webmanifest            web app manifest
refs/                       moodboard references (ref-*) and studies rendered by the C engine (study-*)
fm1/                        C port for the FM-1 and its host harness
m4l/                        Max for Live device, its build script and a mock of Max for tests
tools/
  brand.swift               draws the icons and the share card
  readme-shots.mjs          captures the README images
```

## How the engine works

1. **Spectrum.** An `AnalyserNode` (FFT 4096, −96 to −18 dB) is read every frame and resampled into
   192 log-spaced columns from 30 Hz to 14 kHz, then shaped by a γ 2.0 curve. Without audio, a
   simulated spectrum takes its place.
2. **History.** Twelve times a second the current columns go into a ring of 72 rows. Drawing
   interpolates between pushes, so the range moves smoothly at the display's frame rate.
3. **Terrain.** Each row is drawn as a ridge, back to front: lifted and shifted diagonally by its age,
   roughened by value noise, and faded into mist toward the back.
4. **Ink.** Every pixel's tone is compared with a threshold map for the chosen screen (AM halftone at
   45°, FM stipple or a line screen) at the chosen cell size, so tone becomes dot, grain or line.
   Normal colour shades by the surface normal instead and can keep the previous frame for trails.
5. **Annotations.** The loudest column is found every frame; the time arrow, the frequency axis and
   the peak label are drawn on top in non-photo blue.

The same steps run in `fm1/sr.c` with integer math and in `m4l/spectral-relief-v8.js` against a
`buffer~`.

## Status

- **Web:** the proof, console, capture, live input and the three inks and colours are done.
- **FM-1:** the C port renders correctly on the host and passes the sanitizer build. It has not run
  on an FM-1 yet; the next step is a firmware page that measures the FFT cost per block and the frame
  rate left after audio.
- **Live:** the device is built and tested against a mock of Max's JavaScript API. It has not been
  opened in Live yet.

## Credits

A study by [@saulofilho](https://github.com/saulofilho). The two found moodboard references were
supplied by the study's author; the studies are rendered by the engine. The console's look follows
printed cockpit and synth illustrations used as references only; everything in it is drawn by code.
