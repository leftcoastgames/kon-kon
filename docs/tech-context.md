# Tech Context — stack, tooling, environment

## Locked stack (per `syllabus.md` §I — do not relitigate)

- **TypeScript**, strict mode — the course's subject matter
- **Phaser 4** (4.2.1, release "Giedi") — rendering and input only; never imported by the logic core. *Human ruling 2026-09-03: Phaser 4 supersedes the syllabus's Phaser 3 line — stable release, the human's existing Phaser 4 experience, TS-native with shipped types (`node_modules/phaser/types/phaser.d.ts`; single runtime dependency: `eventemitter3`). Standing course rule: when Phaser 3-era tutorials/examples misbehave, suspect the version first, then read the shipped types.*
- **Vite** — dev server and builds
- **Vitest** (5.0.0, exact pin) — unit tests for the pure core — realized U6: root /tests, one suite per core module, 65 tests; npm test = vitest run; tests typecheck through the tsconfig include (Vitest strips types — tsc remains the only type court)
- **JSON data tables + TS interfaces** — typechart, moves, rites, stones, ladders, schedules, flags
- **CI from day one** — typecheck + tests + build + deploy on every milestone
- **Web-first deployment** — `knkn.dunaway.io` on the human's personal server (resolved 2026-09-03; see Infrastructure decisions); desktop/store packaging (Tauri/Electron/Capacitor/Tauri 2) deferred to Semester 4
- **Layered source layout (ruled 2026-09-05):** `src/core/` = pure logic (input contract, flags, dialogue types+data, trail, day/night tint table) — **zero Phaser imports, enforced by `grep -rni phaser src/core/` returning nothing**; `src/input/` = the Phaser-bound sources (keyboard, touch, gamepad, composite); `src/actors/` = player, fox, NPCs + the shared PC-sheet frame table (pcsheet.ts); `src/scenes/` = world scenes; `src/ui/` = UI scenes (dialoguesystem now; menus/Codex later); `main.ts` + `config.ts` at the root. `"noUnusedLocals": true` keeps dead imports out.

## Presentation constraints

- Virtual resolution **240×240 (1:1)**, **16px** tiles — one config constant is its single home. *(Human ruling 2026-09-04, superseding 240×320/3:4: the square screen leaves portrait room for the pseudo-GBC shell art/buttons, and landscape side bars for an alternate touch layout.)*
- Crisp pixel-art rendering; integer scaling preferred (240×3 = 720); GBC shell is DOM/CSS around the canvas, not game code
- Phone-perfect by the vertical slice (Milestone 3): iOS Safari quirks, memory, texture atlases are Unit 21 topics
- **Control map (ruled immutable 2026-09-05, `design.md` §18):** eight inputs only — D-pad, A, B, Start, Select (Start/Select reserved for the pause menu). Placeholder bindings pending future rebindable controls: keyboard arrows = D-pad, Z = A, X = B, ENTER = Start, ESC = Select; gamepad `buttons[0]` = A, `[1]` = B, `[8]` = Select, `[9]` = Start; HTML Start/Select buttons added when relevant. Encoded as `Action = "a" | "b" | "start" | "select"` in `src/input.ts`

## Tooling plans by semester (from the syllabus)

Tiled **1.11.90 (installed 2026-09-04)** for tilemaps (Unit 2) · spreadsheet→JSON content pipeline for 67 moves / 92 instances / 15+ wilds (Unit 18) · chiptune / Web Audio pipeline, the Chase sting, the Hum motif (Unit 19) · UI scenes, menus, Codex, pouch, shell polish (Unit 20) · profiling & mobile QA (Unit 21) · packaging & platform certs (Unit 22) · playtest telemetry for the Watchlist (Unit 23)

## Environment snapshot (compressed 2026-09-05 — facts only; incident detail lives in git history)

- **Tooling pinned (2026-09-03):** Node **v24.20.0 LTS** + npm 11.19.0 (switched from non-LTS v25.5.0); git 2.47.3; `phaser` 4.2.1 / `typescript` 7.0.2 / `vite` 8.2.2 — exact pins, upgrades are deliberate acts; no pnpm/yarn/bun; no linter/formatter yet (a Prettier elective can enforce the style mechanically later). VS Code is the IDE; the desk monitor is a **CRT** — why FIT + autoRound was chosen. **Added 2026-09-05:** `@types/node ^26.4.1` (devDep, caret — first deviation from exact pins, accepted); `npm run map` → `node scripts/projectmap.ts` (Node 24 runs TS directly via type stripping — erasable syntax only); `scripts` now inside the `tsc` include. The docstring convention is the linter for now.  npm run verify → npm test && tsc && npm run map && npm run build (halt-on-error — the ship ritual as one command; deploy deliberately separate; the future CI spec). npm test runs bare (npm special-cases test/start/stop/restart); map/verify need npm run. Vite's >500 kB chunk warning (1.39 MB minified, Phaser's weight) is filed for U21/U22.
- **Git identity:** repo-local `Corey Dunaway <corey@dunaway.io>` (the portfolio standard since 2026-12-15; global config matches).
- **Code style (user rulings 2026-09-03 / 2026-09-05):** semicolon-free (ASI), commas only where required; filenames lowercase everywhere. **Docstrings:** every module opens with a 3-line JSDoc block (what it is / what it does / where it fits); every function/method/getter gets a 1-line one-liner directly above — enforced by the project map script.
- **Remotes:** `origin` = GitHub `git@github.com:leftcoastgames/knkn` (canonical) + a read-only gitea pull-mirror alias (`gitea`; topology + credentials in `shared/gitea.env` — the fleet standard, ruled 2026-12-19). **SSH everywhere — no tokens, no credential helpers.** The mirror is poked via its API after merges; its 10-minute pull catches up regardless.
- **Deploy:** `npm run build` → `rsync -rv --delete dist/ server:opt/web/knkn/` — the Portainer container **`knkn-web`** (nginx:alpine, volume `~/opt/web/knkn` → web root, `web` bridge network beside the cloudflared tunnel) serves **knkn.dunaway.io** (Cloudflare published app; Vite `base: '/'`). Same container-per-game pattern as **pointdefense** and **phix** (plain JS). Latest deploy verified 2026-09-05.
- **Server (personal):** the game containers follow the one-container-per-game
  pattern beside the shared cloudflared tunnel (see the site's own docs for
  the live inventory — this repo carries only what it deploys).
- **Asset licensing convention (2026-09-03):** every third-party asset's license is copied into `licenses/` with a source-tagged filename (e.g. `_elthens`); the placeholder fox is Elthen's pack (32×32, not GBC aesthetic, not two-tone-ready — bespoke Kon Kon art required).
- **Sprite sheet maps (measured):** Elthen fox — `fox_sprite_sheet_elthens.png` 448×224 = 14×7 grid of 32×32 frames; walk = row 2 (frames 28–35), idle = row 0 (0–4); fox body inside the frame = 20×15 at +6,+17 (also the arcade collision body). Super Retro World PC — `free_character_1-3_super_retro_world.png` 144×80 = 9×4 grid of 16×20 frames (3 characters × 4 directions × 3 walk frames); character 1 = columns 0–2; frame index = row × 9 + column; stand pose = middle column; the source sheet required whitespace removal; characters 2 (cols 3–5) and 3 (cols 6–8) are the test-scene NPCs — stand columns 4 and 7; `ROW_INDEX`/`SHEET_COLUMNS` single-homed in `src/actors/pcsheet.ts`

## Engine & test lesson notes (one-line laws — full context in `archive/techContext-lesson-notes.md`)

**Phaser 4:** read the `Tilemap` object, not caches (typed wrappers) · Tiled exports must embed tilesets; `addTilesetImage` takes the name field · depth: higher renders on top, equal = insertion order; canopy at 1000 · camera lerp 1 = hard-locked (ruled GBC feel); `FIT` + autoRound scales (CRT monitor) · **the ambient-namespace trap: a `Phaser.` value use without an import compiles silently and fails at runtime — the audit grep is ship ritual** · containers need explicit hit areas · enter-edge booleans fire once per entry (the overlap sibling of `justPressed`) · P4 culled pass-through setters — property assignment (`body!.immovable = true`) is the form · `RectangleToRectangle` counts edge contact as intersection — the game's talk predicate is strict positive overlap · halt idiom: `sprite.stop()` + `setFrame(stand)` · full-screen overlays: `setOrigin(0)` + `setScrollFactor(0)` + `setDepth(2000)` · typewriter: accumulate `delta` in the scene's own `update`, fixed ms-per-char · parallel-scene UI: `scene.launch` + `scene.get`; the UI scene gates its own input · touch: implicit pointer capture defeated by window-level listeners + `elementFromPoint` + `Map<pointerId, button|null>` · gamepad: guard `plugin.total` (the types lie about `pad1`); manual 0.15 deadzone; rising-edge `justPressed` via `wasDown` · follower: pure `Trail` (arc-length) + `Fox` arcade steering, no fox↔wall collider (ruled).

**TypeScript & Vitest:** Vitest strips types via esbuild — tsc is the only type court · assignability ≠ exactness — a wider object passes a narrower annotation silently; exact shape is test-only (`toEqual`) · `toBe` = identity, `toEqual` = structure; `.not` inverts any matcher · purity by injection (`tintForHour` → `InputSource` → `Die`) — every random/IO function wears its impurity in its signature; worst-case tests use extreme implementations · npm scripts: `&&` halts on first failure; `node_modules/.bin` is on the script PATH.

## Infrastructure decisions (resolved 2026-09-03)

- **Deploy target:** personal infrastructure — Cloudflare published app `knkn.dunaway.io`, static files via nginx/Portainer on the personal server (not GitHub Pages/Netlify/Vercel/Cloudflare Pages). Vite `base: '/'` (root domain).
- **Repo topology:** GitHub canonical + private gitea pull-mirror (ruled 2026-12-19; supersedes the 2026-09 dual-push design).
- **CI:** GitHub Actions — the fleet's reusable workflows (standards-check.yml) + the repo gate.
