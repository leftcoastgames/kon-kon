# Contributing to kon-kon

The fleet contributor guide lives in the standards repo and applies here
unchanged:
[standards/templates/CONTRIBUTING.md](https://github.com/leftcoastgames/standards/blob/main/templates/CONTRIBUTING.md).

Short version: kon-kon is a **learning project** (`mode: learning`) —
the human types every line; the agent instructs, reviews, and keeps
records, editing only the `docs/` bank. Ride a feature branch, use
conventional commits, no secrets.

Repo specifics:

- **Stack**: Phaser 4 + TypeScript + Vite on Node 24 (caret-pinned).
- **The gate**: `npm run check` — tests, tsc, the docstring audit
  (`npm run map`), and the build.
- **The learning law**: `docs/instructions.md` governs; the agent never
  implements, and `.clinerules` / `AGENTS.md` are untouchable symlinks
  into the shared standards repo.