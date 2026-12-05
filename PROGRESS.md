# Playable milestone

## Implemented

- 3D town with six buildings, marked roads, forest, pond, park, fountain and three furnished interiors. Player and ten residents have articulated rigs.
- Walking, running, camera rotation and zoom, directional collision, tap-to-walk and guided routes. Desktop and touch HUD. Local PWA with a versioned production asset cache.
- Five subject quizzes, homework, missed-school grade consequences, library study, café application and paid three-order shifts.
- Progression, bounded stats, daily family interactions, transactions, gifts, fishing, gathering, inventory, eight rewarded quests, seasons, business hours and day advancement.
- Rule-based schedules and contextual dialogue, saved relationships and interaction memory. IndexedDB autosave and manual save.
- Browser software renderer for devices where WebGL2 is disabled. It uses the same environment meshes, character poses, camera and obstacle data. It caches static scenery per camera angle and uses a depth buffer for occlusion.

## Verification

- npm install completed and generated package-lock.json.
- 15 automated Vitest checks passed. Coverage includes clock and seasons, sleep, attendance, trading, inventory, friendship, repeated rewards, schedule destinations, map connectivity and save validation.
- Strict TypeScript checks and the Next.js production build passed.
- Local Chrome walkthrough verified a fresh game, walking, home entry, furnished room, inventory consumption and Continue after a refresh. The restored clock and hunger matched the saved state.
- Measured outdoor geometry: 1,741 instances, 13 meshes, 95,458 triangles before shadow passes. Eleven character rigs contain 59,788 triangles combined. These counts do not establish physical-device frame rates.

## Scope and next work

The playable release covers student life. Adult careers, university, property, business ownership, romance, marriage, children, ageing, festivals and generational play are future work. No paid or external AI runs. The deterministic dialogue and schedule functions are independent of rendering.

The school has one question per subject. Schedules switch scenes at time boundaries, with local walking between waypoints. Seasonal dates currently change the calendar and school holidays. Family meals, employment and NPC memory are intentionally small systems. The fallback simplifies textured signs and character animation. Browser data is local to a single save slot. Multiple tabs and cross-device transfers are unsupported.

Next priorities: physical iPhone Safari / Android Chrome profiling, a larger question bank, richer resident schedules and friendship events, and additional save slots. Graphics settings expose measured frame timing at runtime.

## Production walkthrough

The public Vercel URL opened without sign-in. On the production build the player walked to school, attended mathematics and earned the £2 first-class quest reward. Continue restored this save. At the café the player applied, served three customer orders and received £24. The wallet increased from £54 to £78 and the clock advanced one hour.
