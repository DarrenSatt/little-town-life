# Little Town Life

A mobile-first, browser-local 3D life simulation RPG set in Cloverfield. Start at sixteen with £50, explore the town, study, build friendships, work at Clover Café, collect items and shape your own daily life.

**Play now:** [little-town-life.vercel.app](https://little-town-life.vercel.app/)

[![CI](https://github.com/DarrenSatt/little-town-life/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DarrenSatt/little-town-life/actions/workflows/ci.yml)

## Source code

Download [Little-Town-Life-source.zip](https://github.com/DarrenSatt/little-town-life/raw/refs/heads/main/Little-Town-Life-source.zip) and extract its contents into a folder. The archive preserves the complete project directory structure and includes the Next.js app, game systems, original procedural 3D assets, tests, documentation and configuration. It does not include secrets, installed dependencies or build output.

## Run locally

Use Node.js 22. In the extracted project folder:

```sh
npm install
npm run dev
npm run test
npm run build
```

Open the local URL printed by Next.js. No API keys, account, backend or environment variables are required. To deploy, import the extracted project into Vercel as a Next.js app.

## Controls

On phones, play in landscape. Drag the on-screen joystick to move, hold Run to sprint, and use the interaction button. Tap the ground to walk or select a destination from the map. On desktop, use WASD or arrow keys to move, Shift to run, E to interact, I for inventory, M for map, J for journal and Escape to pause. Use the mouse wheel to zoom and Q/R to rotate the camera.

Menus pause the clock. Try the school study activity, apply for café work and serve three orders, talk with your parents, sell wildflowers or fish at the market, then sleep at home. Progress saves locally in IndexedDB; clearing browser data removes the save.

## Project structure

`app/` contains the Next.js App Router shell. `components/` contains the world, characters, renderer and interface. `systems/`, `stores/`, `data/`, `hooks/`, `lib/` and `types/` implement simulation and state. `tests/` contains Vitest coverage. `public/` contains the PWA manifest, service worker and icons. `scripts/` contains development and offline build helpers.

## Assets and licensing

Town geometry, characters, procedural furnishings, icon artwork, item descriptions, quiz prompts and synthesised sound effects were created for this project. No reference-image pixels are distributed. Third-party packages retain their own licences. The game source is released under the MIT License; see [LICENSE](LICENSE).
