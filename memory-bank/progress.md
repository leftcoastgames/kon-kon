# Progress — tracker & decision log

> What's done, what's pending, what was decided. Update at every session end (see `.clinerules` §5).
> **Retention (ruled 2026-09-05):** detailed Done entries are kept for the last two units only; older history is compressed to one-liners below; the decision log is permanent and is never compressed.

## Milestones (the rubric)

| # | Milestone | Semester gate | Done when | Status |
|---|---|---|---|---|
| 1 | **The Walk** | S1 midterm | One map, the follower, day/night tint, one dialogue tree, all three input modes, deployed | 🟩 **complete 2026-09-06** — NPCs, typewriter textbox, condition-gated dialogue, deployed |
| 2 | **The boss fight** | S2 final | Scripted boss: base form + two stones, Wane visible on screen, transformation live, win/lose screens | ⬜ not started |
| 3 | **The vertical slice** | S3 | One town, one stone quest, one scaling guardian, phone-perfect, deployed | ⬜ not started |
| 4 | **The demo** | S4 | Next Fest-ready public demo → content grind to v1.0 | ⬜ not started |

## Unit tracker

- **S1 Foundations "The Walk":** U0 — **✅ 2026-09-03** · U1 — **✅ 2026-09-03** (walking fox live) · U2 Tiled tilemaps, collision, camera — **✅ 2026-09-04** (real map live; 240×240 + lerp-1 rulings) · U3 the follower — **✅ 2026-09-04** (cleanups committed in `62a5b51`) · U4 input abstraction — **✅ 2026-09-04** (keyboard + touch + gamepad all confirmed live) · U5 dialogue engine + flag store — **✅ 2026-09-05** (labs + break-its + commit & deploy; challenge folded into M1 by user ruling)
- S2 The Battle Machine: U6 pure core + Vitest — ✅ 2026-09-06 (cap/curve stats, the damage roll, the envelope sweep; 65 tests + verify) · U7 data tables · U8 the initiative queue (discriminated unions, never) · U9 Channeler rites & Wane · U10 transformation & the Band · U11 statuses/stages/Dwindle/Doom — U7 next- **S3 The Living World:** U12 battle↔overworld integration · U13 packs · U14 Foxfire Split · U15 save/load & versioning · U16 the clock & schedules · U17 stone quests (8 verbs) — *all not started*
- **S4 Production & Ship:** U18 content pipeline · U19 audio · U20 UX/menus/Codex/shell · U21 mobile QA · U22 distribution · U23 public demo & playtest — *all not started*

## History (compressed 2026-09-05 — pre-U4; full detail lives in git history and `techContext.md` engine notes)

- **2026-09-03** — Design locked **v1.0** + syllabus v1 + guardrails/memory bank seeded; `planning/` retired into git history (bank mirrors = sole canon); git identity fixed (history rewritten); remotes wired (Gitea primary + GitHub mirror, SSH); Node → **v24.20.0 LTS**
- **2026-09-03** — **U0 COMPLETE:** hand scaffold (Vite + Phaser 4.2.1 + strict TS, exact pins), first gated build, first deploy — "Hello Kon Kon" live on the human's own infra (`knkn-web` nginx container + Cloudflare route); Elthen fox licensed — the `licenses/` convention is born; server DNS incident resolved
- **2026-09-03** — **U1 COMPLETE:** the fox walks — scene split, Elthen sheet slicing, walk/idle anims, cursor-velocity movement, world-bounds collision, FIT scaling, facing-flip challenge; commits `6c58da1` → `d5b190a` → `6477d00`
- **2026-09-04** — **U2 COMPLETE:** a real 30×30 Tiled map — embedded-tileset export, tile-property collision, hard-locked camera (lerp 1 ruling), canopy layer, boot-time tile-size validation; **240×240 (1:1) ruling**; three-bug postmortem (external `.tsx`, tileset name field, typed cache `{format, data}`); Grumpy Function tilesets licensed
- **2026-09-04** — **U3 COMPLETE:** the follower — pure `Trail` (arc-length), `Player`, `Fox` steering; follower-jitter postmortem (rounding-phase mismatch → the fox became an Arcade body on the player's physics step); **fox-collision-removed ruling**; Super Retro World PC licensed; U4 pre-start (`InputSource` + `KeyboardInput` built solo)
- **2026-09-05** — **THE CARTOGRAPHER (interlude):** docstring convention (3-line module blocks, 1-line one-liners) + `scripts/projectmap.ts` strict generator (`npm run map`); Node type stripping; commit `501e459`
- **2026-09-05** — **THE RESTRUCTURE (interlude):** `src/{core,input,actors,scenes,ui}` layer folders, zero-Phaser core (grep-enforced), input-contract split, `noUnusedLocals`; commits `d993b42` + `9156100`

## Decision log

| Date | Decision | Source |
|---|---|---|
| 2026-09-03 | Engine: **Phaser 3 + TypeScript + Vite** (the syllabus's Phaser/TS track supersedes the design doc's closing Godot consideration) | syllabus §I |
| 2026-09-03 | Virtual resolution 240×320 (3:4), 16px tiles, one config constant | syllabus §I.1 |
| 2026-09-03 | Pure logic core — zero Phaser imports, Vitest-tested | syllabus §I.3 |
| 2026-09-03 | Data-driven: all game content as JSON tables validated by TS interfaces | syllabus §I.4 |
| 2026-09-03 | Deploy in week one, CI from the start; web-first, packaging deferred to S4 | syllabus §I.5–6 |
| 2026-09-03 | Tails = mastered stones (not stones carried); the ascent is sequel-only | design lock v1.0 header rulings |
| 2026-09-03 | AI scope: learning project — the agent writes only memory-bank files; the human authors everything else | user directive, guardrail seeding session |
| 2026-09-03 | `planning/` retired — deleted after preservation in git history; the bank's canon mirrors are the sole authoritative copies | user action |
| 2026-09-03 | Open decision #6 (rename planning files to `.md`) — moot, resolved by deletion | follows from the above |
| 2026-09-03 | Deploy target (open #5 resolved): Cloudflare published app `knkn.dunaway.io`; static hosting via nginx/Portainer on the personal server; Vite `base: '/'` | user directive |
| 2026-09-03 | Repo topology: Gitea (`git.dunaway.io`) primary + GitHub (`corey/knkn`) mirror via dual push URLs on `origin`; fetches from Gitea only | user directive |
| 2026-09-03 | Git transport: **SSH with the existing `id_ed25519` key everywhere** (per-machine `gitea` alias; `git@github.com` for the mirror) — supersedes the same-day HTTPS-via-Tailscale choice after credential friction; no tokens or credential helpers in use | user action + diagnosis session |
| 2026-09-03 | Engine version: **Phaser 4.2.1** supersedes the syllabus's Phaser 3 line — stable release, human's prior Phaser 4 experience (pointdefense, phix), TS-native types; standing rule: suspect the version first when Phaser 3-era examples misbehave | user ruling |
| 2026-09-03 | Node v25.5.0 → **v24.20.0 LTS** via NodeSource node_24.x (repo file had drifted to node_22.x while 25.5.0 was installed "locally"); npm 11.19.0 | user action |
| 2026-09-03 | Deploy topology confirmed: each game = own Portainer nginx:alpine container volume-mounted from `~/opt/web/<game>` (pointdefense, phix — plain JS); `knkn-web` provisioned + Cloudflare route registered; deploy = build + copy `dist/` to `~/opt/web/knkn/` | user directive |
| 2026-09-03 | **Character customization added to canon (post-lock ruling, `design.md` §18):** player 2–6 sprite variants with GBC-limited palette variations; Kon Kon one sprite set, two color variations (fur + tail tips/underbelly) slightly *breaking* GBC limits as a diegetic hint of otherworldliness; both renamable (classic rename screen) | user ruling |
| 2026-09-03 | GBC shell aesthetic (Unit 20): purple shell with visible-circuitry vibe, nothing legally identifying; multiple options, default TBD | user ruling |
| 2026-09-03 | Asset licensing convention: every third-party asset gets its license copied into `licenses/` and a source-tagged filename (e.g. `_elthens`); placeholder fox = Elthen's pack (32×32, non-GBC, not two-tone-ready — bespoke Kon Kon art required) | user directive |
| 2026-09-03 | Code style: **semicolon-free** (ASI), commas only where required — "treating it like Python" | user ruling |
| 2026-09-03 | File naming: **lowercase for everything** (`bootscene.ts`, `gamescene.ts`) — consistency over convention | user ruling |
| 2026-09-04 | Virtual resolution **240×240 (1:1)**, 15×15 tiles visible — supersedes 240×320 (3:4); portrait room for shell art/buttons, landscape side bars for alternate touch layout | user ruling |
| 2026-09-04 | Camera feel: **hard-locked, lerp 1** — the accurate GBC representation; deadzone/trailing rejected for the overworld (sub-pixel jitter observed at low lerp; real GB hardware scrolled whole pixels only) | user ruling |
| 2026-09-04 | **Follower jitter resolved (Unit 3):** direct trail-point placement jittered during camera movement (rounding-phase mismatch between fox float position and roundPixels camera scroll); rounding the fox target made it worse (confirmed the theory); final design — fox is an Arcade physics sprite (`src/fox.ts`) with proportional steering toward the interpolated trail point, sharing the player's physics step. All agent-review cleanups applied (Point2 import, dead-code trim, named SPRITE_Y_OFFSET) | user design + joint diagnosis |
| 2026-09-04 | **Fox collision removed (Unit 3 ruling, supersedes same-day collider addition):** the follower is a visual echo of the player's legal path — player collision already validates the trail, corner clipping is unnoticeable, and a wall collider made the fox stick on geometry (bug factory). No wall collider, no world-bounds clamp on the fox; body-size fix moot | user ruling |
| 2026-09-04 | Placeholder terrain: Grumpy Function interior + exterior tilesets (8×8 DMG-style, scaled 2× to `TILE_SIZE` 16; "clashy" placeholder look accepted — bespoke art later); license filed in `licenses/` | user action |
| 2026-09-04 | Follower architecture: **Fox as an arcade-physics steering follower** (`chase` P-controller toward the arc-length trail target) — replaces position-replay; collision ruling recorded separately above | user ruling |
| 2026-09-04 | Placeholder character: Super Retro World free characters pack (16×20 frames, 9×4 grid, character 1; whitespace removed from source sheet); license filed — 3rd `licenses/` entry | user action |
| 2026-09-04 | U4 pre-started: `InputSource` interface + `KeyboardInput` built independently by the human; the formal U4 lesson formalizes it (literal unions, narrowing, enums, more sources) | user action |
| 2026-09-05 | U5 status ruled: **in progress** — lab code built, but lesson/review/challenge steps not yet done; nothing committed or deployed | user ruling |
| 2026-09-05 | Dual agent-rules files, deliberate: `.clinerules` (header retitled "instructions") = the Cline plugin's copy; full copy at `memory-bank/instructions.md` = another agent's copy | user ruling |
| 2026-09-05 | `memory-bank/projectMap.md` adopted — repo tree snapshot excluding `.git/`, `node_modules/`, `dist/`; regenerated this date; a script to auto-regenerate it is planned next session | user action |
| 2026-09-05 | **Control map ruled immutable (post-lock, `design.md` §18):** eight inputs only — D-pad, A, B, Start, Select; A = confirm/advance, B = cancel/back; Start/Select reserved for the pause menu. Bindings are placeholders for future rebindable controls (keyboard: arrows, Z/X = A/B, ENTER/ESC = Start/Select; gamepad: buttons 0/1/8/9; HTML Start/Select buttons when relevant). Encoded in the type system immediately: `Action = "a" \| "b" \| "start" \| "select"` | user ruling |
| 2026-09-05 | U5 ruled **complete** — labs, break-its, commit & deploy landed; the flag→dialogue challenge folds into Milestone 1's remaining work | user ruling |
| 2026-09-05 | **Bank retention rule:** growing history (activeContext session updates, progress Done entries) keeps detail for the last two units only; older history compresses to one-liners; the decision log is permanent and never compressed; context/canon files stay clean reference — canon mirrors (`design.md`, `syllabus.md`) left verbatim | user ruling |
| 2026-09-05 | **Docstring convention:** 3-line JSDoc module blocks (what it is / what it does / where it fits) + 1-line one-liners above every function/method/getter; constructors, fields, types/interfaces, data consts, and nested/local functions exempt. Enforced strictly by `scripts/projectmap.ts` (exit 1; the map refuses to write) | user ruling |
| 2026-09-05 | `memory-bank/projectMap.md` is now **generated** (`npm run map`) — hand-editing retired; the 2026-09-05 auto-regen plan fulfilled; strict enforcement mode chosen (convention-as-compiler) | user ruling |
| 2026-09-05 | **Layered source layout:** `src/core` (pure, zero-Phaser — grep-enforced), `src/input`, `src/actors`, `src/scenes`, `src/ui`; entry + config at root; the input contract split into `core/input.ts`; `"noUnusedLocals": true` | user ruling |
| 2026-09-06 | **Area-trigger dialogue retired:** NPCs are the sole dialogue entry points; trigger rectangles and `npc_greeting` deleted; dialogue opens by facing an NPC + A | user ruling |
| 2026-09-06 | **Talk targeting:** body-anchored facing-tile probe (front tile + 2px inset into the player's own body, so flush-touching counts) + fresh A-press; a hit requires **positive-area overlap** via the game's own strict predicate — Phaser 4's `RectangleToRectangle` counts edge contact as intersection (proved by perpendicular side-talk) | user ruling + break-it diagnosis |
| 2026-09-06 | NPC v1 scope: static stand-frame sprites, immovable, turn-to-face on talk (stay turned after); walking NPCs wait for schedules (S3) | user ruling |
| 2026-09-06 | **B repurposed in dialogue:** B completes typing instantly and advances complete lines; **B-exits-dialogue deleted** — conversations end only by running out of lines | user ruling (polish item 4) |
| 2026-09-06 | **Day/night tint:** real wall clock for now (the table is argument-injected and pure — `core/daynight.ts`; U16 swaps in the in-game clock); full-screen overlay `setScrollFactor(0)`, depth 2000; **the dialogue box stays untinted at night — "the lamp"** | user ruling + accepted proposal |
| 2026-09-06 | Y-sort: per-frame `sprite.depth = body.bottom` for player/fox/NPCs; canopy re-placed at depth 1000 | lab design, human-built |
| 2026-09-06 | **`Dialogue.condition` — the gate verb:** optional per-line `(flags) => boolean`; failed conditions skip the line entirely (inert — no text, choices, or `onComplete`); evaluated at arrival time; completes the read/write/gate flag triad | user-driven extension, human-built |
| 2026-09-06 | Repeatable NPC lines use a counter flag + `Math.min` clamp; **the final line repeating forever is ruled GBC-accurate** | user ruling |
| 2026-09-06 | **Value-import invariant:** any module using `Phaser.` as a value imports Phaser (the ambient type namespace lets missing value imports compile silently — runtime-only failure); the audit grep joins the ship ritual | standing rule from the deployed-bundle incident |
| 2026-09-06 | **Milestone 1 "The Walk" complete** (all break-its + three-mode playtests green, deployed) — "one dialogue tree" satisfied under both readings (player-input branch: the fox; world-state branch: the villagers) | user ruling |
| 2026-09-06 | Vitest 5.0.0 exact-pinned; tests at root /tests; test = vitest run; tests joined to the tsconfig include — Vitest strips types (esbuild), tsc stays the only type court | user action + lab |
| 2026-09-06 | Stats redesign (five rulings): stats cap at 255 (clamp); the forms sheet is caps (destination at L255); growth curves per spirit type ({start, exponent}); the +5 stat flat deleted; FOX_CURVE = (0.5, 1) placeholder, to be discovered in playtesting; HP law 5 + 4L unchanged | user rulings |
| 2026-09-06 | Stat-stage table ruled exact: ±6 — 2/(2−s) below zero, (2+s)/2 at and above | user ruling |
| 2026-09-06 | Damage roll: integer 85–100% multiplied at the final step (before the HP-ledger floor) — Pokémon-copied, for the risk-reward profile; implemented pure via an injected Die contract | user ruling |
| 2026-09-06 | Matchup envelope bounds ("fine for now" — tunable consts): hits-to-KO ≥ 2 on every channel (the OHKO tripwire); ≤ 14 on the attacker's best channel at Power ≥ 60 (off-channel exempt); the classic Rule of 500 kept as an anchor test (base mirror, L50, P100, both roll extremes) | user ruling |
| 2026-09-06 | Early power gating: no Power-100+ moves before ~L50, both sides — early pacing via availability (U7 move tables), not formula; early fights tune to the 2–4-turn trash band | user ruling |
| 2026-09-06 | The wall maxim: "Don't get too attached to any numbers no matter how clean the formula looks" — numbers are decisions; pinned tests make changing them cheap and visible | user ruling |
| 2026-09-06 | U6 challenge (the daynight suite) converted to a guided lab — the second fold (U5's flag challenge was the first) | user ruling |
| 2026-09-06 | tintForHour contract fix: returns exact Tints (destructured) — was returning 4-field Phase rows; assignability ≠ exactness — exact object shape is test-only territory | lab diagnosis, human-applied fix |
| 2026-09-06 | npm run verify = npm test && tsc && npm run map && npm run build, halt-on-error — the ship ritual as one command and the future CI spec; deploy stays a separate deliberate act | user action |
| Date | Decision | Source |
|---|---|---|
| 2026-09-07 | **Data-table format rule (the wall, probe-confirmed):** JSON string values widen to `string` — literal-union fields cannot satisfy from raw JSON; union facts must live in keys. Standing rule: JSON doors for key-carried unions + numeric values (typechart); TS modules (`as const satisfies`) for union-valued fields (moves; stones/ladders in Lab C). U18's pipeline targets each table's ruled format | user ruling |
| 2026-09-07 | **Spirit is a ninth type:** the typechart gains a ninth row/column — spirit defensively resists Jupiter (½), is weak to Mars (2), and Saturn is immune to spirit (spirit→Saturn 0); all other spirit cells neutral (×1) as defaults. `MoveType` folds into `SpiritType`; enforcement is free — growing the union reddens the chart door until the ninth row exists | user ruling |
| 2026-09-07 | **Shared-24 gap rulings:** strike categories follow each stone's stronger stat *for now* (noted: every spirit will carry physical and special moves down the line); status types daze-snap jupiter / sleep-pollen venus / cinder-bite mars / glare-gaze luna; scatter-gust mercury (spa); utility+setup mostly spirit (noted: specialized utility may be typed later); weights ward 6 / endure 4 / center 4 / twin-bite 3 / leech 5 / scatter 5; Rally atk+1/def+1; **Center spa+1/spd+1** — the middle tier of a line running +1 spa → +1/+1 → +2/+2, mirroring the rally progression | user rulings |
| 2026-09-07 | **Moves-door shape (two courts demonstrated):** `as const satisfies` rows make the table a union of literal shapes — MoveId derives, but optional-field access fails on the union (26 TS2339s; tests green, tsc red). Fix: private `MOVE_ROWS` (literal, derivation) + public `MOVES: readonly Move[]` (uniform view) | lab diagnosis, human-applied fix |
| 2026-09-07 | U7 Lab A challenge (the wheel∪cross-edges join test) skipped by user ruling | user ruling |
| 2026-09-10 | **Move table extended 24 → 37** (U7 Lab B): 13 rows added — strike 50/3, fang-barrage 75/5/pen 15, true-strike 95/8, quickstep 40/2/eva+1, fade-step 50/3/eva+1 + foe acc−1, ghost-step 60/8/accuracy 100/priority 1/pen 10/eva+1 + foe acc−1, attune line (atk +1 → +1/+1 → +2/+2, wt 4/6/8), curl line (def +1 → +1/+1 → +2/+2, wt 4/6/8), dawn-bolt 75/5 (sol spa). Per the consolidated math-update plan; agent-applied with explicit .clinerules override | user ruling, session override |
| 2026-09-10 | **The same-sitting transcription rule:** when the move table grows, every whole-table pin (id list, power/weight triples, stage payloads) re-transcribes in the same sitting — stale pins typecheck fine (tsc can't catch them) and fail only at runtime; the count pin's test title ("exactly the 37") is itself the audit anchor | lab diagnosis |

Not started

Units U7–U23, milestones 2–4, CI. U7 next: the data tables — typechart, moves, stones as JSON + TS validation; the pre-L50 power gate lives in the move tables (ruled). A wild-stat-derivation canon line is needed by U7/U13. Units 6 and Milestone 1 are complete.