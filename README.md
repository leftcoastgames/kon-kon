# kon-kon

A learning project: the human owner is the student, the game is the
curriculum. Every line of code is typed by the human; the AI agent's role
is instructor, reviewer, and record-keeper — never implementer (see
`docs/instructions.md`).

A 2D game built with Phaser 4 + TypeScript + Vite.

**Docs:** [kon-kon.readthedocs.io](https://kon-kon.readthedocs.io/en/latest/) — the gate, the project map, the curriculum.

![KON KON — the fox on the town green, villagers and statue](docs/assets/hero.png)

[![Documentation Status](https://readthedocs.org/projects/kon-kon/badge/?version=latest)](https://kon-kon.readthedocs.io/en/latest/)

Status: experimental · the human learns TypeScript by building KON KON

## The gate

```sh
npm install
npm run check      # vitest + tsc + project map + build
npm run dev        # the vite dev server
```

## Layout

- `src/` — the game (typed by the student)
- `docs/` — the memory bank: `instructions.md` (the learning contract),
  `design.md` + `syllabus.md` (canon), `current_plan.md`, `dev_log.md`,
  `techContext.md`, `archive/`, and the generated `PROJECT_MAP.md`
- `licenses/` — third-party asset licenses (sprites, fonts)
- `tiled/` — tilemaps

## Credits

KON KON is built by Corey Dunaway (corey@dunaway.io) as a learning
project — every line is hand-typed by the student. The fleet
conventions live in the
[standards repo](https://github.com/leftcoastgames/standards).

## License

- **Code**: GPL-3.0-or-later — see [`LICENSE`](LICENSE)
- **Art**: self-made under CC-BY-SA-4.0
  ([`LICENSE.ASSETS`](LICENSE.ASSETS)); third-party sprites/fonts keep
  their own licenses (see [`licenses/`](licenses))
