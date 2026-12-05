# Gym Bunny

A feel-good pixel-art gym companion. This repository contains the original interactive Gym Bunny prototype built in October 2026.

## Run locally

From this repository's folder, run:

```sh
python3 -m http.server 8000 --directory dist
```

Open **http://localhost:8000**. Stop the server with **Ctrl+C**.

The app uses plain HTML, CSS and JavaScript modules. No build step, API key or backend is needed. Serve it over HTTP using the command above rather than opening `index.html` directly.

## Included features

- Energy and available-time check-ins with simple rule-based workout suggestions.
- Editable strength routines, sets, repetitions, weights and difficulty tracking.
- Workout completion, activity history and progress summaries.
- Manual cardio logging and a simulated photo-readout flow with editable values.
- A simulated gym-arrival prompt in the demo playground.
- Optional cycle check-in saved locally; the recommendation engine currently uses energy, time and the selected routine.
- Pixel bunny artwork, expressions and a completion celebration.

Workout data is saved in the current browser's local storage. It does not sync between devices. Use **About this demo → Reset all demo data** to clear it.

## Prototype scope

Gym arrival and photo recognition are labelled simulations. A user-selected photo is previewed locally for manual entry; real OCR is not connected. There are no live AI, wearable, health-app or period-tracker integrations.

The later women-focused concept, including personalised cycle-related guidance, sleep inputs and mood-aware encouragement, is planned work and is not implemented in this exported demo.

## Files

```text
dist/
  index.html             App entry point
  app.js                 Screens, interactions and browser storage
  engine.js              Routine data, recommendations and validation
  pixel-ui.js            Pixel-art interface enhancements
  styles.css             Base styles
  retro.css              Pixel theme and animations
  bunny-*.svg            Bunny artwork
  fonts/bunny-bits.woff   Self-hosted pixel font
scripts/
  build-retro-assets.py  Source generator for font and bunny sprites
```

Generated assets are included. The optional asset-generation script uses the Python `fontTools` package; it is not needed to run the app.
