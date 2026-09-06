# Tech Context — stack, tooling, environment

## Locked stack (per `syllabus.md` §I — do not relitigate)

- **TypeScript**, strict mode — the course's subject matter
- **Phaser 4** (4.2.1, release "Giedi") — rendering and input only; never imported by the logic core. *Human ruling 2026-09-03: Phaser 4 supersedes the syllabus's Phaser 3 line — stable release, the human's existing Phaser 4 experience, TS-native with shipped types (`node_modules/phaser/types/phaser.d.ts`; single runtime dependency: `eventemitter3`). Standing course rule: when Phaser 3-era tutorials/examples misbehave, suspect the version first, then read the shipped types.*
- **Vite** — dev server and builds
- **Vitest** — unit tests for the pure core (introduced Unit 6; the Rule of 500 is the first test target)
- **JSON data tables + TS interfaces** — typechart, moves, rites, stones, ladders, schedules, flags
- **CI from day one** — typecheck + tests + build + deploy on every milestone
- **Web-first deployment** — `knkn.dunaway.io` on the human's personal server (resolved 2026-09-03; see Infrastructure decisions); desktop/store packaging (Tauri/Electron/Capacitor/Tauri 2) deferred to Semester 4

## Presentation constraints

- Virtual resolution **240×240 (1:1)**, **16px** tiles — one config constant is its single home. *(Human ruling 2026-09-04, superseding 240×320/3:4: the square screen leaves portrait room for the pseudo-GBC shell art/buttons, and landscape side bars for an alternate touch layout.)*
- Crisp pixel-art rendering; integer scaling preferred (240×3 = 720); GBC shell is DOM/CSS around the canvas, not game code
- Phone-perfect by the vertical slice (Milestone 3): iOS Safari quirks, memory, texture atlases are Unit 21 topics
- **Control map (ruled immutable 2026-09-05, `design.md` §18):** eight inputs only — D-pad, A, B, Start, Select (Start/Select reserved for the pause menu). Placeholder bindings pending future rebindable controls: keyboard arrows = D-pad, Z = A, X = B, ENTER = Start, ESC = Select; gamepad `buttons[0]` = A, `[1]` = B, `[8]` = Select, `[9]` = Start; HTML Start/Select buttons added when relevant. Encoded as `Action = "a" | "b" | "start" | "select"` in `src/input.ts`

## Tooling plans by semester (from the syllabus)

Tiled **1.11.90 (installed 2026-09-04)** for tilemaps (Unit 2) · spreadsheet→JSON content pipeline for 67 moves / 92 instances / 15+ wilds (Unit 18) · chiptune / Web Audio pipeline, the Chase sting, the Hum motif (Unit 19) · UI scenes, menus, Codex, pouch, shell polish (Unit 20) · profiling & mobile QA (Unit 21) · packaging & platform certs (Unit 22) · playtest telemetry for the Watchlist (Unit 23)

## Environment snapshot (compressed 2026-09-05 — facts only; incident detail lives in git history)

- **Tooling pinned (2026-09-03):** Node **v24.20.0 LTS** + npm 11.19.0 (switched from non-LTS v25.5.0); git 2.47.3; `phaser` 4.2.1 / `typescript` 7.0.2 / `vite` 8.2.2 — exact pins, upgrades are deliberate acts; no pnpm/yarn/bun; no linter/formatter yet (a Prettier elective can enforce the style mechanically later). VS Code is the IDE; the desk monitor is a **CRT** — why FIT + autoRound was chosen. **Added 2026-09-05:** `@types/node ^26.4.1` (devDep, caret — first deviation from exact pins, accepted); `npm run map` → `node scripts/projectmap.ts` (Node 24 runs TS directly via type stripping — erasable syntax only); `scripts` now inside the `tsc` include. The docstring convention is the linter for now.
- **Git identity:** repo-local `Corey Dunaway <corey@dunaway.io>` (history rewritten 2026-09-03); the **global** config still says `corey@dunaway.io` — new repos default to the Gmail identity unless changed.
- **Code style (user rulings 2026-09-03 / 2026-09-05):** semicolon-free (ASI), commas only where required; filenames lowercase everywhere. **Docstrings:** every module opens with a 3-line JSDoc block (what it is / what it does / where it fits); every function/method/getter gets a 1-line one-liner directly above — enforced by the project map script.
- **Remotes:** `origin` = Gitea `git.dunaway.io/owner/knkn` over SSH (per-machine `gitea` alias → server LAN IP, port 2222, user `git`, key `~/.ssh/id_ed25519`, Gitea key name "eMachine"); second push URL = GitHub mirror `git@github.com:leftcoastgames/knkn` (same key, account `corey`). **SSH everywhere — no tokens, no credential helpers.** Web UI behind Cloudflare Access (Tailscale-direct `http://lab-tailscale:3000`). A second dev machine (laptop) has its own, differently-named `gitea` alias — untested for this repo.
- **Deploy:** `npm run build` → `rsync -rv --delete dist/ server:opt/web/knkn/` — the Portainer container **`knkn-web`** (nginx:alpine, volume `~/opt/web/knkn` → web root, `web` bridge network beside the cloudflared tunnel) serves **knkn.dunaway.io** (Cloudflare published app; Vite `base: '/'`). Same container-per-game pattern as **pointdefense** and **phix** (plain JS). Latest deploy verified 2026-09-05.
- **Server (personal):** containers — `gitea` (port 3000, SSH 2222→22 — the origin of the `gitea` alias), `portainer`, `site`, `blob-web`, `pointdefense-web`, `phix-web`, `roundcube`, `dovecot`, `box`, `cloudflared`, dead `pihole` (Exited; optional `docker rm`). A 2026-09-03 host-DNS incident (Pi-hole leftovers in `/etc/resolv.conf`) was resolved — host DNS now 1.1.1.1/8.8.8.8.
- **Asset licensing convention (2026-09-03):** every third-party asset's license is copied into `licenses/` with a source-tagged filename (e.g. `_elthens`); the placeholder fox is Elthen's pack (32×32, not GBC aesthetic, not two-tone-ready — bespoke Kon Kon art required).
- **Sprite sheet maps (measured):** Elthen fox — `fox_sprite_sheet_elthens.png` 448×224 = 14×7 grid of 32×32 frames; walk = row 2 (frames 28–35), idle = row 0 (0–4); fox body inside the frame = 20×15 at +6,+17 (also the arcade collision body). Super Retro World PC — `free_character_1-3_super_retro_world.png` 144×80 = 9×4 grid of 16×20 frames (3 characters × 4 directions × 3 walk frames); character 1 = columns 0–2; frame index = row × 9 + column; stand pose = middle column; the source sheet required whitespace removal.

## Phaser engine notes (learned from shipped source/types — the standing rule paying off)

- **Typed caches:** loaded files land in per-type caches (`cache.json`, `cache.tilemap`, `cache.image`, …). `tilemapTiledJSON` stores a **wrapper `{ format, data }`** in `cache.tilemap` (TilemapJSONFile.js line 54) — the raw Tiled JSON lives under `.data`. Prefer reading from the `Tilemap` object (`make.tilemap({ key })` → `map.tileWidth` etc.) over peering into caches.
- **Tiled authoring contract:** export maps with tilesets **embedded** (external `.tsx` references don't survive to the browser — the JSON must be self-contained). `addTilesetImage(name-in-map-data, image-key)` — the *name field*, never the `.tsx` filename.
- **Display order:** equal `depth` (default 0) renders by insertion order; higher depth renders on top. `branches.setDepth(1)` is the above-player canopy layer — the general "walks behind" recipe for signs, railings, house fronts.
- **Camera:** `startFollow(target, roundPixels, lerpX, lerpY)`. Lerp 1 = hard-locked — **ruled the accurate GBC feel (2026-09-04)**. Low lerp exposes sub-pixel rounding jitter (two independently rounded floats: `world − scroll`); real GB hardware scrolled whole pixels only, making the artifact impossible on-target — a standing argument for grid-locked movement.
- **`Phaser.Scale.FIT` + `autoRound`** is the adaptive scaling mode (replaces fixed zoom; CRT-friendly).
- **Follower:** `Trail` (dedup push + `atPathDistance` arc-length interpolation) is pure logic — zero Phaser; `Fox` is an arcade body steering toward the arc-length target (`chase`: `min(speed, dist·GAIN)` P-controller, `STOP_RADIUS` 1px, velocity-threshold anim state). No fox↔wall collider — ruled acceptable (the fox threads the player's wake; slight corner clipping on sharp bends).
- **Input stack (Unit 4):** `InputSource` interface (x/y axes + `isDown`/`justPressed`/`endFrame`) with `KeyboardInput` (cursors + `addKey`; `Phaser.Input.Keyboard.JustDown` edges), `TouchInput` (DOM shell buttons; **implicit pointer capture** on touch defeats slide-between-buttons — beaten with window-level listeners + `elementFromPoint` hit-testing + `Map<pointerId, button|null>` where null = a tracked dead-zone finger), `GamepadInput` (`plugin.total` guard — the types claim `pad1` is non-optional, the docs say check; `leftStick` with a manual 0.15 deadzone — `setAxisThreshold` lives on the per-pad `Gamepad` class, not the plugin; rising-edge `justPressed` via `wasDown`), `CompositeInput` (implements the interface it composes; the scene's `create()` is the composition root wiring all three). Touch buttons are DOM in the GBC shell (locked decision #2 realized); landscape = fixed overlay, `pointer-events: none` container + `auto` buttons; `100dvh` for true mobile viewport height.
- **Parallel-scene UI (U5):** `this.scene.launch("DialogueSystem")` + `this.scene.get("DialogueSystem") as DialogueSystem` — locked decision #6's "UI lives in a separate Phaser scene" note, realized for dialogue. GameScene keeps ticking while dialogue shows; the dialogue scene gates its own input with `isShowing`.
- **Containers have no intrinsic size (U5):** `add.container` has zero width/height of its own, so `pointerdown` never fires without an explicit hit area — `button.setInteractive(new Phaser.Geom.Rectangle(-100, -20, 200, 40), Phaser.Geom.Rectangle.Contains)` (hit-area coords are relative to the container's origin).
- **Enter-edge trigger detection (U5):** a `wasInsideTrigger` boolean fires dialogue once per entry into a trigger, not every frame — the same rising-edge idea as `justPressed`, applied to overlap.

## Infrastructure decisions (resolved 2026-09-03)

- **Deploy target:** personal infrastructure — Cloudflare published app `knkn.dunaway.io`, static files via nginx/Portainer on the personal server (not GitHub Pages/Netlify/Vercel/Cloudflare Pages). Vite `base: '/'` (root domain).
- **Repo topology:** Gitea primary (`git.dunaway.io`) + GitHub mirror via dual push URLs on `origin`; fetches from Gitea only.
- **CI:** not yet built; the repo is Gitea-primary, so Gitea Actions is the natural candidate when CI arrives.
