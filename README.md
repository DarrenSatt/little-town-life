# Little Town Life

[![CI](https://github.com/DarrenSatt/little-town-life/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DarrenSatt/little-town-life/actions/workflows/ci.yml) [![Live game](https://img.shields.io/badge/play-live%20on%20Vercel-2d6653)](https://little-town-life.vercel.app/)

A browser-local, single-player 3D life RPG set in Cloverfield. Start at sixteen outside the family home, with £50 and a fishing rod. The production site is https://little-town-life.vercel.app.

## Play

Open the link in a modern browser. On touchscreens, rotate to landscape, drag the joystick, and hold Run with your other thumb. Tap the ground to walk. Open Map and select a place to follow a walkable route and interact on arrival. On a computer, use WASD or arrows, Shift, E, I, M, J, Esc, Q/R and the scroll wheel. Menus pause time.

Try the school first. Choose the study desk, wait for the bell if necessary, then choose a subject and answer a question. At Clover Café, apply for work and serve three orders. At home, chat with your parents and sleep to advance the calendar. The market buys fish and wildflowers. Eating lowers the hunger meter. The eight journal goals can be completed in any order.

The game saves to IndexedDB after activities, scene changes, every twelve seconds while playing and on visibility changes. Pause provides manual save. Continue restores one local slot. Clearing site data removes it. Browser and installed home-screen storage may differ by platform. For a home-screen shortcut, use Safari’s Share / Add to Home Screen or Chrome’s install / Add to home screen option. Allow the first online load to complete for offline assets.

## Local development

Use Node 22. From this directory:

```sh
npm install
npm run dev
npm run test
npm run build
```

Open the local URL printed by Next.js. For a production preview, serve the generated out directory with any static web server. No environment variables or backend are required.

## Project structure

- app: App Router page, metadata and responsive CSS.
- components/game: real-time renderer, camera, simulation integration and optional CPU rendering.
- components/world and components/characters: original detailed procedural models.
- components/ui: title screen, HUD, controls, dialogs and map.
- systems: daily life, transactions, quests, schedules and navigation.
- stores, types, data, hooks and lib: game state, typed content, input, audio and IndexedDB.
- tests: Vitest rules and save validation. public/assets: original app icons.
- scripts: development server argument adapter and production offline precache.

Three.js, React Three Fiber and Drei drive the main renderer. The fallback rasterises the same scene geometry in software when WebGL2 cannot start. Outdoor movement uses a fixed obstacle map and swept small movement steps, with a grid search for navigation. Rapier is installed for future dynamic objects. Static movement currently uses the cheaper deterministic collision checks.

## GitHub and Vercel

Create an empty GitHub repository. From the extracted project:

```sh
git init -b main
git add .
git commit -m "Release playable Cloverfield milestone"
git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
git push -u origin main
```

On Vercel import the repository and select Next.js. Use the project root, npm install, and npm run build. The project exports out/ automatically. No secrets are needed. Alternatively, run npx vercel login, npx vercel link, then npx vercel --prod. Link to the existing little-town-life project to update the same production URL.

## Assets and licensing

Town geometry, characters, procedural furnishings, texture lettering, item descriptions, quiz prompts, icon artwork and synthesised sound effects were created for this project. No reference-image pixels are distributed. The UI uses Lucide icons (ISC), system fonts and platform emoji. Three.js, Next.js, React, React Three Fiber, Drei, Zustand, Tailwind and Vitest use the MIT licence. Each installed dependency retains its own licence. See PROGRESS.md for release coverage.

## License

The game source is released under the MIT License. See [LICENSE](LICENSE). Third-party packages retain their own licenses.
