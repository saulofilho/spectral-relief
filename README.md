# Spectral Relief

A music visualizer study for synthesizers. The sound spectrum becomes a mountain range printed like a
press proof: frequency on the horizontal axis, energy as ridge height, time as depth. The ink is
halftone, stipple or line screen.

Live site: https://saulofilho.github.io/spectral-relief/

The live proof is played from a console: its controls drawn as an inked equipment panel, with
knurled knobs lit from the left, legend keys, toggle switches, 7-segment readouts of cutoff, Q, peak and
frame rate, a VU meter and a print control strip. Shadows fade into the same halftone screen as the
proof, and the whole drawing is worn with paper specks like a scanned print.
Drag a knob up or down, or scroll over it, to turn it. The same controls stay available as plain form
controls under "Precise controls", which open on their own on a phone.

The site has the live proof (a built-in Web Audio synth, an audio file of your own, or live input from
a mic or an audio interface's line in, so a hardware synth can draw it), PNG and video capture (with
sound) and fullscreen, the moodboard,
the sound → landscape specification and previews on two hardware targets: the FM-1's 240 × 240 screen
and Ableton Live's device strip (Max for Live). Three colour modes: print (one ink, one paper),
Alpenglow Neon (blue world, one low warm light) and Normal (surface direction as RGB with fading
trails, after the [TORUS experiment](https://saulofilho.github.io/TORUS/)).

The engine also exists outside the browser:

- [`fm1/`](fm1/): a C port for the FM-1 (240 × 240 RGB565, integer FFT, strip rendering), with a host
  harness that renders PPMs. Not yet run on the device.
- [`m4l/`](m4l/): a Max for Live Audio Effect (`pfft~` + `v8ui`). Not yet opened in Live.

## Run locally

```bash
python3 -m http.server 8737
```

Then open http://localhost:8737.

## Publishing

GitHub Pages serves the `main` branch from the root folder. The `.nojekyll` file makes Pages serve the
files as they are.

## Layout

- `index.html`: the page
- `assets/spectral-relief.js`: drawing engine (canvas 2D, no libraries) and synth
- `assets/console.js`: the console (SVG, no libraries); it drives the plain controls and reads the engine through `window.SR`
- `assets/style.css`: styles
- `assets/icons/`, `assets/favicon.svg`, `site.webmanifest`: icons; `assets/og-image.jpg`: the share card
  (both drawn by `tools/brand.swift`)
- `refs/`: moodboard references (`ref-*`) and studies rendered by the C engine (`study-*`)
- `fm1/`: C port and host harness
- `m4l/`: Max for Live device and its build script
