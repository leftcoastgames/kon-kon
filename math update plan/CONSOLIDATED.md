# KON KON — Battle Math Update Plan (Consolidated)

**Status:** Proposal — amends canon (`memory-bank/design.md` v1.0) where noted. **Not yet implemented** in `src/`.
**Consolidated:** 2026-09-09, from `baseline.md` + `revision1.md`–`revision12.md` in this folder.
**Precedence:** Later revisions overrule earlier ones. Where docs conflict, the latest revision's ruling is stated as current and the overruled content is listed in the ledger below. Content that was superseded is *not* reproduced here.

---

## 0. Superseded-docs ledger

| Doc | What survived into this doc | What was overruled |
|---|---|---|
| `baseline.md` | Nothing. Generic Pokémon reference (IV/EV/natures/generational formulas) — never adopted by this game's design. | Entire doc. Kept only as background reading. |
| `revision1` | The idea of extending the provisional system toward a full battle ecosystem. | Its type chart (v1), STAB rule, ability design, form-mastery sketch — all superseded by later revisions. |
| `revision2` | **Weight system** (subtractive speed), the **hard Channeler/Spirit actor split** (Channeler = support-only, untargetable; Spirit = offense/setup), **one-use Channeler items**, **seeded injectable RNG**. | Its type chart (v2), curse list (v1), weather/terrain lists (v1), ability system (v1), equipment model (pre-pip). |
| `revision3` | **Celestial weather** theme + the transition-roll concept (1d4 at expiry); mythological grounding for matchups. | Its type chart (v3) — superseded by rev5. Its self-interactions survive via rev5. |
| `revision4` | The **chart-direction ruling**: `TYPE_CHART[ATTACKER][DEFENDER]` = multiplier when ATTACKER hits DEFENDER (retained verbatim by rev5). | Its chart body (v4). |
| `revision5` | **The final type chart** (§4 here) — stat-identity-aligned, with unique self-interactions. | Nothing — this is the current chart. |
| `revision6` | The audit *concept* (mock battles, hits-to-KO tables, unfun detection). | Its simulator code — superseded by rev10's. |
| `revision7` | The diagnosis: uniform level-derived HP breaks tank/glass-cannon identity; **HP should become a 6th stat cap** (its "Option A"). | Its per-form HP cap table (150/130/…/75) and BST-850-ish sketch — superseded by rev9's uniform 150 cap. |
| `revision8` | Nothing numeric. Its 4×/5×/6×/8× multiplier analysis was the stepping stone to rev9's level-scaled formula. | The flat-multiplier approach entirely (too slow at low levels / too fast at high). |
| `revision9` | **The final HP formula**: `battleHp = hpStat × (L/45 + 1)` (§2.2 here). | Nothing — current. |
| `revision10` | **The final core modules** (stats/forms/type-chart/damage as one coherent set) and **the ecosystem-audit test suite** (§7 here). | Its chart is the last full-table pass, so where rev5's per-row sketches diverge from it, **rev10 wins** (e.g., sol→venus becomes neutral instead of 2.0; mercury→venus becomes neutral instead of 0.5; terra→venus 2.0 kept). §4.2–§4.3 are the consistent final set. |
| `revision11` | The **gap analysis** — kept as the open-items ledger (§8 here), with the items rev12 answered marked resolved. | Nothing — its open questions were either answered by rev12 or remain open. |
| `revision12` | **The complete battle engine** (§5 here): turn resolution, transformation, pip accuracy decay, curses, weather transitions, move/PP model, speed formulas. | Nothing — the latest revision. |

**Net ruling chain:** type chart = rev5 (+rev4's direction) → corrected wholesale by rev10's table · HP = rev9 · core modules & tests = rev10 · battle engine = rev12 · open items = rev11 (as amended by rev12).

---

## 1. Scope and canon relationship

- This plan proposes three amendments to canon design-lock v1.0:
  1. **HP becomes a stat** with cap 150 on every form; battle HP derives from it (§2.2) — replaces canon §5.1's `HP = 5 + 4L` and the shipped `src/core/stats.ts` `maxHp()`. BST 750 → **900**.
  2. **Channeler soft-resource values** — the pip/accuracy decay table here (§5.4) vs canon §7.4's Wane percentages; the pip *mechanic* (pips, consecutive-use double cost, profiles) matches canon; the *values* differ and need a human ruling.
  3. **A ruled turn structure** (§5.1) — canon does not pin whether Channeler and Spirit act in the same turn; this plan rules: yes, simultaneously selected, priority-then-speed order, transformation cancels the same-side Spirit's action.
- Everything else here (damage formula, stage table, type chart, weight-speed, one-use items, seeded RNG) either matches canon §5–§7 or extends it without contradicting it.
- Per repo rules, these amendments take effect in the memory bank only by human ruling; until then this doc is the working plan.

---

## 2. Core stats

### 2.1 Stat model (unchanged from canon / shipped code)

```typescript
// src/stats.ts — the pure level math every spirit shares.
const LEVEL_CAP = 255
const STAT_CEILING = 255

/** A growth curve: the share of its cap a spirit is born with, and how the rest arrives with level. */
export type GrowthCurve = { start: number; exponent: number }

/** The fox's curve — born at half its caps, growing straight to them by L255. */
export const FOX_CURVE: GrowthCurve = { start: 0.5, exponent: 1 }

/** The actual stat at a level: the cap grown along the curve, floored, clamped to the 255 ceiling. */
export function actualStat(cap: number, level: number, curve: GrowthCurve): number {
  const growth = curve.start + (1 - curve.start) * Math.pow(level / LEVEL_CAP, curve.exponent)
  return Math.min(STAT_CEILING, Math.floor(cap * growth))
}

/** The six stat keys — HP joins the five battle stats (§2.2). */
export type StatKey = "hp" | "atk" | "def" | "spa" | "spd" | "spe"

/** One form's stat caps: every StatKey, exactly once. */
export type StatCaps = Record<StatKey, number>

/** One form of the fox — a code id, a display name, and its stat caps. */
export type Form = { id: string; name: string; caps: StatCaps }
```

### 2.2 HP — the rev9 formula (amends canon §5.1)

HP grows along the curve like every other stat, then battle HP is derived from the HP stat and level:

```typescript
/** Battle HP: hpStat × (Level/45 + 1) — keeps ~5 hits-to-KO neutral at every level. */
export function battleHp(hpStat: number, level: number): number {
  return Math.floor(hpStat * (level / 45 + 1))
}

/** All battle stats for a spirit: HP derived, the rest grown straight from caps. */
export function calculateStats(caps: StatCaps, level: number, curve: GrowthCurve = FOX_CURVE) {
  const hpStat = actualStat(caps.hp, level, curve)
  return {
    hp: battleHp(hpStat, level),
    atk: actualStat(caps.atk, level, curve),
    def: actualStat(caps.def, level, curve),
    spa: actualStat(caps.spa, level, curve),
    spd: actualStat(caps.spd, level, curve),
    spe: actualStat(caps.spe, level, curve),
  }
}
```

Why this formula: damage scales linearly with level — at equal stats, a 100-power hit deals ≈ `4L/5 + 6`. HP scaled as `hpStat × (L/45 + 1)` tracks that growth, so the hits-to-KO ratio stays roughly constant across the whole 1–255 range (the rev8 flat multipliers 4×–8× could not do this: 8× was 16 hits at L50 but 6 at L255).

Reference values (cap 150, FOX_CURVE, 100-power neutral mirror):

| Level | HP stat | Battle HP | Damage | Hits neutral | Hits type-adv (2×) | Hits type-dis (0.5×) |
|---|---|---|---|---|---|---|
| 1 | 75 | 76 | 6 | 13 | 7 | 26 |
| 10 | 76 | 93 | 14 | 7 | 4 | 14 |
| 25 | 82 | 127 | 26 | 5 | 3 | 10 |
| 50 | 90 | 190 | 46 | 5 | 3 | 9 |
| 75 | 97 | 258 | 66 | 4 | 2 | 8 |
| 100 | 104 | 335 | 86 | 4 | 2 | 8 |
| 125 | 111 | 419 | 106 | 4 | 2 | 8 |
| 150 | 119 | 515 | 126 | 5 | 3 | 9 |
| 175 | 126 | 618 | 146 | 5 | 3 | 9 |
| 200 | 134 | 731 | 166 | 5 | 3 | 9 |
| 225 | 142 | 851 | 186 | 5 | 3 | 10 |
| 255 | 150 | 1000 | 210 | 5 | 3 | 10 |

**Design targets (rev9, verified by the audit suite in §7):** neutral 4–6 hits · type advantage 2–3 hits · type disadvantage 7–10 hits. Low levels run slightly slower (13 hits at L1 mirror) — accepted; an early-boost fade-by-L50 option was sketched and rejected as unnecessary.

### 2.3 The nine forms — caps with HP (BST 900)

All forms carry HP cap 150 (uniform for now; the system supports per-form values). Battle-stat caps are the canon §5.2 sheet, unchanged. BST 750 → 900 with the HP column.

```typescript
// src/forms.ts
export const FOX_FORMS: readonly Form[] = [
  { id: "base",    name: "Base",    caps: { hp: 150, atk: 150, def: 140, spa: 150, spd: 140, spe: 170 } },
  { id: "sol",     name: "Sol",     caps: { hp: 150, atk: 125, def: 130, spa: 175, spd: 165, spe: 155 } },
  { id: "luna",    name: "Luna",    caps: { hp: 150, atk: 100, def: 135, spa: 160, spd: 165, spe: 190 } },
  { id: "mercury", name: "Mercury", caps: { hp: 150, atk: 180, def: 120, spa: 110, spd: 140, spe: 200 } },
  { id: "venus",   name: "Venus",   caps: { hp: 150, atk: 115, def: 145, spa: 170, spd: 165, spe: 155 } },
  { id: "mars",    name: "Mars",    caps: { hp: 150, atk: 200, def: 110, spa: 130, spd: 135, spe: 175 } },
  { id: "jupiter", name: "Jupiter", caps: { hp: 150, atk: 125, def: 120, spa: 200, spd: 140, spe: 165 } },
  { id: "saturn",  name: "Saturn",  caps: { hp: 150, atk: 145, def: 175, spa: 145, spd: 175, spe: 110 } },
  { id: "terra",   name: "Terra",   caps: { hp: 150, atk: 170, def: 200, spa: 105, spd: 160, spe: 115 } },
] as const

export type FormId = typeof FOX_FORMS[number]["id"]
```

### 2.4 Speed & weight (rev2 → rev12 ruling)

- **Spirit effective speed = actual Spe − selected move weight**, × Spe-stage multiplier, × curse modifiers, floored, minimum 1:

```typescript
export function effectiveSpiritSpeed(spirit: SpiritState, selectedMoveWeight: number): number {
  let speed = spirit.stats.spe
  speed -= selectedMoveWeight                       // the selected move's weight, subtractive
  const stageMult = spirit.statStages.spe >= 0
    ? (spirit.statStages.spe + 2) / 2
    : 2 / (2 - spirit.statStages.spe)
  speed = Math.floor(speed * stageMult)
  if (spirit.curses.some(c => c.type === "binding")) speed = Math.floor(speed * 0.25)   // −75%
  const torpor = spirit.curses.find(c => c.type === "torpor")
  if (torpor) speed = Math.floor(speed * (1 - (torpor.severity ?? 0) * 0.0625))          // −6.25%/stack
  return Math.max(1, speed)
}
```

- **Channeler effective speed = 200 − Σ(move weights) − Σ(item weights) + persistent speed boosts**, floored at 1 (canon §5.1, extended by persistent buffs).
- rev11's open question "subtractive vs multiplicative vs diminishing" is ruled **subtractive** (rev12), and speed bottoms out at 1, never below.

---

## 3. Damage math (rev10, compatible with shipped `src/core/damage.ts`)

### 3.1 The formula

```
damage = ((2L/5 + 2) × Power × stagedAttack / (stagedDefense × (1 − Pen))) / 50 + 2, all × roll
```

```typescript
// src/damage.ts
export type DamageInput = {
  level: number
  power: number
  attack: number
  defense: number
  attackStage?: number
  defenseStage?: number
  pen?: number
  typeMultiplier?: number
  critical?: boolean
}

/** Stage multiplier: (2+s)/2 at zero and above, 2/(2−s) below — the canon ±6 table (src/core/stages.ts). */
export function stageMultiplier(stage: number): number {
  return stage >= 0 ? (stage + 2) / 2 : 2 / (2 - stage)
}

/** One hit's damage. The shipped module applies the ruled 85–100% damage roll via an injected die;
 *  the rev10 test version pins the roll at 100% for determinism — same formula, impurity injected by the caller. */
export function calculateDamage(input: DamageInput): number {
  const attackStat = input.attack * stageMultiplier(input.attackStage ?? 0)
  const defenseStat = input.defense * stageMultiplier(input.defenseStage ?? 0)
  const effectiveDefense = defenseStat * (1 - (input.pen ?? 0))
  const levelTerm = (2 * input.level) / 5 + 2
  const scaled = (levelTerm * input.power * attackStat) / effectiveDefense / 50
  const baseDamage = scaled + 2
  let finalDamage = baseDamage * (input.typeMultiplier ?? 1)
  if (input.critical) finalDamage *= 1.5
  return Math.floor(finalDamage * 1.0)
}

/** Hits to KO: the HP pool divided by per-hit damage, rounded up. */
export function hitsToKo(hp: number, perHit: number): number {
  return perHit === 0 ? Infinity : Math.ceil(hp / perHit)
}
```

Application order (pinned): **stage both stats → apply penetration to the staged defense → compute the level/power term → apply type effectiveness → apply critical (1.5×) → apply the damage roll → floor.**

### 3.2 Criticals

- Multiplier **1.5×** on the post-effectiveness damage.
- Crit rate determination remains **open** (rev11 item #17) — not ruled by any revision.

### 3.3 Rule-of-500 relationship

Canon §5.1's Rule of 500 (same-level neutral mirror hits-to-KO ≈ 500 ÷ Power) is preserved by the rev9 HP formula at mid/high levels: at L255, Battle HP 1000 ÷ 200 (100-power mirror) = 5 ≈ 500/100. The audit suite in §7 pins this.

---

## 4. The type chart (rev4 direction → rev5 identities → rev10 final table)

### 4.1 Direction ruling (rev4, retained verbatim)

```typescript
// TYPE_CHART[ATTACKER][DEFENDER] = multiplier when ATTACKER hits DEFENDER.
// To find what a form is WEAK to: entries where that form is the DEFENDER with value > 1.0.
// To find what a form RESISTS: entries where that form is the DEFENDER with value < 1.0.
// To find what a form is IMMUNE to: entries where that form is the DEFENDER with value = 0.0.
```

Missing entries are neutral (1.0). Value set: `0 | 0.25 | 0.5 | 1 | 1.5 | 2 | 4` (4.0 is reserved for double-weakness; no current matchup uses it).

### 4.2 The final chart (rev10 — the last full-table pass)

```typescript
// src/type-chart.ts
export type EffectivenessValue = 0 | 0.25 | 0.5 | 1 | 1.5 | 2 | 4

export const TYPE_CHART: Record<FormId, Partial<Record<FormId, EffectivenessValue>>> = {
  // When SOL attacks: radiance dispels darkness, scorches earth; tricksters evade, restriction dims.
  sol: {
    luna: 2.0,      // Luna weak to Sol
    terra: 2.0,     // Terra weak to Sol
    venus: 1.0,     // neutral (rev10: nature endures — rev5's 2.0 overruled)
    saturn: 0.5,    // Saturn resists Sol
    mercury: 0.5,   // Mercury resists Sol
  },

  // When LUNA attacks: eclipses the sun, calms the warrior; earth absorbs tides, time controls cycles.
  luna: {
    sol: 2.0,       // Sol weak to Luna
    mars: 2.0,      // Mars weak to Luna
    terra: 0.5,     // Terra resists Luna
    saturn: 0.5,    // Saturn resists Luna
    venus: 0.5,     // Venus resists Luna
  },

  // When MERCURY attacks: steals from the sun, shapes the earth; the king catches the trickster.
  mercury: {
    sol: 2.0,       // Sol weak to Mercury
    terra: 2.0,     // Terra weak to Mercury
    saturn: 0.5,    // Saturn resists Mercury
  },

  // When VENUS attacks: tames war, ensnares the king.
  venus: {
    mars: 2.0,      // Mars weak to Venus
    jupiter: 2.0,   // Jupiter weak to Venus
  },

  // When MARS attacks: ravages earth and nature; war feeds war; authority and time contain it.
  mars: {
    terra: 2.0,     // Terra weak to Mars
    venus: 2.0,     // Venus weak to Mars
    mars: 1.5,      // war feeds war (unique self-boost)
    jupiter: 0.5,   // Jupiter resists Mars
    saturn: 0.5,    // Saturn resists Mars
  },

  // When JUPITER attacks: overthrows Saturn, blinds Sol, disrupts Luna and Mercury; earth grounds it.
  jupiter: {
    saturn: 2.0,    // Saturn weak to Jupiter
    sol: 2.0,       // Sol weak to Jupiter
    luna: 2.0,      // Luna weak to Jupiter
    mercury: 2.0,   // Mercury weak to Jupiter
    terra: 0.0,     // IMMUNE — earth grounds lightning
    jupiter: 0.5,   // resists itself
    base: 0.5,      // Base resists Jupiter
  },

  // When SATURN attacks: binds the trickster, controls the cycles; heavily resists itself.
  saturn: {
    mercury: 2.0,   // Mercury weak to Saturn
    luna: 2.0,      // Luna weak to Saturn
    jupiter: 0.5,   // Jupiter resists Saturn
    terra: 0.5,     // Terra resists Saturn
    saturn: 0.25,   // heavily resists itself
  },

  // When TERRA attacks: the wall's one threat — the foundation controls nature.
  terra: {
    venus: 2.0,     // Venus weak to Terra
  },

  // When BASE attacks: all neutral — the Normal equivalent.
  base: {},
}

/** Effectiveness — missing entries are neutral. */
export function getEffectiveness(attacker: FormId, defender: FormId): EffectivenessValue {
  return TYPE_CHART[attacker]?.[defender] ?? 1.0
}
```

### 4.3 Defensive profiles (derived from the chart)

| Form | Weak to | Resists | Immune to |
|---|---|---|---|
| Base | — | Jupiter | — |
| Sol | Luna, Mercury, Jupiter | — | — |
| Luna | Sol, Jupiter, Saturn | Venus | — |
| Mercury | Jupiter, Saturn | — | — |
| Venus | Mars, Terra | Luna | — |
| Mars | Luna, Venus | — | — |
| Jupiter | Venus | Mars, Jupiter | — |
| Saturn | Jupiter | Mars, Mercury, Saturn (0.25×) | — |
| Terra | Sol, Mercury, Mars | Luna, Saturn | Jupiter |

**Unique self-interactions (rev3/rev5, retained):** Mars attacks itself at 1.5×, Jupiter at 0.5×, Saturn at 0.25×; no universal self-resistance. **Single immunity:** Terra is immune to Jupiter (hard counter — Jupiter is the delete button, Terra the wall that deletes it back).

### 4.4 Strategic identities (rev5 cross-reference with stat spreads)

| Form | Stats say | Chart says | Verdict |
|---|---|---|---|
| Terra | Physical wall (DEF 200) | Wall — 3 resist, 1 immune | ✅ match |
| Saturn | Balanced wall (175/175) | Wall — heavy self-resist | ✅ match |
| Mars | Glass cannon (ATK 200) | Glass cannon — 0 resist | ✅ match |
| Base | Balanced/fast | Neutral/safe | ✅ match |
| Venus | Defensive special | Defensive — 2 resist, 2 weak | ✅ match (rev5's fix) |
| Sol | Special bulky | Fragile — 0 resist | ⚠ accepted tension (high SpD is the bulk) |
| Jupiter | Glass cannon (SpA 200) | Glass cannon after rev5 | ✅ match |
| Mercury | Fast/fragile | Fragile — 0 resist | ✅ match |
| Luna | Fast/special bulky | Mixed — 1 resist, 3 weak | ⚠ accepted tension (speed is the defense) |

rev5's headline fix: **Venus** was a stat-sheet tank but chart glass-cannon; the final chart gives Venus resistances (Luna) and only 2 weaknesses, matching its defensive identity.

---

## 5. The battle engine (rev12)

### 5.1 Turn structure (rules rev11's open questions)

- **Both actors act every turn:** the player selects the Channeler action *and* the Spirit action simultaneously; the enemy does the same. Four actions per turn maximum.
- **Resolution order:** priority (desc) → speed (desc) → original index (stable tiebreak).
- **Transformation** is a Channeler action. When it resolves, the **same-side Spirit's action is cancelled** (the fox refocuses mid-change). Transformation is blocked by the **Bound** curse — if bound, the transform fizzles and the Spirit keeps its action.
- **Stat stages persist through transformation; volatiles are cleared; HP carries over as a percentage of the new max; move slots are fully replaced** by the new form's equipped slots.
- **Resources (Spirit PP, Channeler pips) restore between battles.** No in-battle PP restoration ruled.

```mermaid
flowchart TD
    A[Turn Start] --> B[Start-of-turn effects<br/>weather damage, curse damage]
    B --> C[Action selection<br/>both sides: Channeler + Spirit]
    C --> D[Build queue: priority → speed → stable]
    D --> E{Process each action}
    E --> F{Channeler transform?}
    F -->|Yes| G{Spirit Bound?}
    G -->|Yes| H[Transform fizzles<br/>Spirit keeps action]
    G -->|No| I[Transform succeeds<br/>Spirit action cancelled]
    F -->|No| J[Execute move / item]
    H --> K[Check fainting]
    I --> K
    J --> K
    K --> L{Battle over?}
    L -->|Yes| M[End battle]
    L -->|No| N{More actions?}
    N -->|Yes| E
    N -->|No| O[End-of-turn cleanup<br/>weather roll, terrain & curse tick]
    O --> P[Increment turn]
    P --> A
```

### 5.2 Battle state (the data that runs it)

```typescript
// src/battle/types.ts (condensed — full shape per rev12)
export interface SpiritState {
  formId: FormId
  level: number
  currentHp: number
  maxHp: number
  stats: { atk: number; def: number; spa: number; spd: number; spe: number }
  statStages: StatStages          // persists through transformation
  curses: ActiveCurse[]           // persists through transformation
  volatileEffects: VolatileEffect[] // cleared on transformation
  moveSlots: SpiritMoveSlot[]     // replaced on transformation
  abilityId: string | null        // Powers: open (§8)
  fainted: boolean
}

export interface ChannelerState {
  speed: number                   // 200 − weights
  moveSlots: ChannelerMoveSlot[]  // pip-tracked rites
  itemSlots: (ChannelerItemSlot | null)[]
  persistentBuffs: {
    statBoosts: Partial<Record<StatKey, number>>
    accuracyBoost: number
    speedBoost: number
  }
}

export interface BattleState {
  turn: number
  weather: WeatherState
  terrain: TerrainState
  player: { spirit: SpiritState; channeler: ChannelerState }
  enemy: { spirit: SpiritState; channeler: ChannelerState }
  battleLog: BattleLogEntry[]
  battleResult: "ongoing" | "player-win" | "enemy-win" | "draw"
}

export type ChannelerAction =
  | { type: "use-move"; moveSlotIndex: number }
  | { type: "use-item"; itemSlotIndex: number }
  | { type: "transform"; targetForm: FormId }
  | { type: "wait" }

export type SpiritAction =
  | { type: "use-move"; moveSlotIndex: number }
  | { type: "wait" }
```

Battle format: **1v1, one spirit per side** (ruled for v1; multi-spirit enemy teams remain open, §8).

### 5.3 Spirit moves & PP

```typescript
export type SpiritMoveCategory = "physical" | "special" | "setup" | "hex" | "status"

export type SpiritMoveEffect =
  | { type: "damage"; category: "physical" | "special"; power: number; penetration: number }
  | { type: "stat-stage"; stat: StatKey; stages: number; target: "self" | "opponent" }
  | { type: "multi-stat-stage"; stats: Partial<Record<StatKey, number>>; target: "self" | "opponent" }
  | { type: "curse"; curse: CurseType; chance: number; turns: number }
  | { type: "recoil"; fraction: number }
  | { type: "drain"; fraction: number }
  | { type: "multi-hit"; minHits: number; maxHits: number }

export interface SpiritMove {
  id: string
  name: string
  category: SpiritMoveCategory
  formType: FormId          // which form's "type" this move counts as
  effects: SpiritMoveEffect[]
  accuracy: number          // 0–100; setup moves never miss
  weight: number            // subtracted from the user's speed
  priority: number          // default 0
  pp: number                // uses per battle — reliable 10, moderate 5, unreliable 3
  maxPp: number
}

export interface SpiritMoveSlot { move: SpiritMove; currentPp: number; maxPp: number }
```

PP guidance (rev12): reliable offense 10 PP · moderate setup 5 PP · heavy/unreliable 3 PP. Setup moves are accuracy-100. Exhausted moveslot is unusable for the battle; no Struggle fallback ruled yet (§8).

**Base form starting kit (rev12 — note: canon §5.4 names these differently; reconcile at implementation):**

| Slot | Move | Numbers | Notes |
|---|---|---|---|
| Offense (normal) | Strike | 80 power / 100 acc / wt 10 | PP 10 |
| Offense (priority) | Swift Strike | 40 power / 100 acc / wt 5 | priority +1, PP 10 |
| Setup (physical) | Fortify | +1 Atk, +1 Def, self | wt 15, PP 5 |
| Setup (special) | Focus | +1 SpA, +1 SpD, self | wt 15, PP 5 |

### 5.4 Channeler moves & the pip accuracy system (rev12 — deviates from canon §7.4 values)

Channeler moves ("rites") have **infinite uses**; the soft resource is accuracy decay through discrete pips. Mechanic matches canon §7.4 Wane (pips, consecutive-use double cost, profiles, reset between battles); the **accuracy values below are rev12's and need a human ruling against canon's 100/75/55/40/30**.

```typescript
export type ChannelerMoveStability = "stable" | "neutral" | "unstable"

export interface ChannelerMove {
  id: string
  name: string
  category: "heal" | "cure" | "weather" | "terrain" | "transform" | "protect"
          | "buff" | "utility" | "interrupt"
  effects: ChannelerMoveEffect[]
  stability: ChannelerMoveStability
  accuracy: number
  weight: number
  priority: number
}

export interface ChannelerMoveSlot {
  move: ChannelerMove
  currentPips: number       // 0 = full accuracy
  lastUsedTurn: number      // consecutive-use detection
  disabled: boolean
}

export const ACCURACY_BY_PIPS: readonly number[] = [100, 75, 66, 50, 33, 0] // canon §7.4 says 100/75/55/40/30
export const PIP_COST: Record<ChannelerMoveStability, number> = { stable: 1, neutral: 2, unstable: 3 }
export const MAX_PIPS = 5

export function getCurrentAccuracy(slot: ChannelerMoveSlot): number {
  return ACCURACY_BY_PIPS[Math.min(slot.currentPips, MAX_PIPS)]
}

export function calculatePipCost(slot: ChannelerMoveSlot, currentTurn: number): number {
  const base = PIP_COST[slot.move.stability]
  return slot.lastUsedTurn === currentTurn - 1 ? base * 2 : base  // consecutive reuse doubles
}

export function applyPipCost(slot: ChannelerMoveSlot, currentTurn: number): ChannelerMoveSlot {
  const cost = calculatePipCost(slot, currentTurn)
  const newPips = Math.min(slot.currentPips + cost, MAX_PIPS)
  return { ...slot, currentPips: newPips, lastUsedTurn: currentTurn, disabled: newPips >= MAX_PIPS }
}

export function rollAccuracy(slot: ChannelerMoveSlot, rng: () => number): boolean {
  return rng() * 100 <= getCurrentAccuracy(slot)
}

/** Between battles: full reset. */
export function resetAccuracy(slot: ChannelerMoveSlot): ChannelerMoveSlot {
  return { ...slot, currentPips: 0, lastUsedTurn: -1, disabled: false }
}
```

- Stability tiers: **stable** rites (−1 pip/use), **neutral** (−2), **unstable** (−3). Canon §7.4 profiles map: Steady→stable, Fragile→unstable (heals, Peal), Enduring→stable (hexes) — exact per-rite assignments not yet specified.
- No recovery during battle. `estimateRemainingUses` walks the cost curve for UI display.

### 5.5 Stat stages (canon table, persistence ruled rev12)

- Range **−6 to +6** for atk/def/spa/spd/spe/accuracy/evasion; **0 to +5** for critical stage.
- Multiplier: canon ±6 table — `(s+2)/2` at 0+, `2/(2−s)` below (shipped `src/core/stages.ts` pins it).
- Changes clamp at ±6 (`applyStageChange`). Stages **persist through transformation** (ruled; rev11's "do stages reset?" answered NO).
- Accuracy/evasion stages modify move hit chance; the exact hit-roll composition (acc stage × move accuracy × Channeler pip) is not fully specified — open (§8).

### 5.6 Curses (rev12's typed list supersedes rev2's v1)

```typescript
export interface ActiveCurse {
  type: CurseType
  turnsRemaining: number
  source: string
  severity?: number   // stacking counter (blight, torpor)
}

export const CURSE_DAMAGE_RATES: Partial<Record<CurseType, number>> = {
  hex: 1/8,       // 12.5% max HP per turn
  blight: 1/16,   // 6.25% base, +1/16 per 2 severity (stacks)
  wither: 1/8,    // 12.5% max HP, halves physical damage
}
```

| Curse | Effect | Persists through transform? |
|---|---|---|
| Hex | ⅛ max HP per turn | Yes |
| Blight | ⅟₁₆ max HP per turn, stacks +⅟₁₆ per 2 stacks | Yes |
| Wither | ⅛ max HP per turn, halves physical damage | Yes |
| Binding | Speed ×0.25, 25% chance to be unable to act | Yes |
| Bound | Cannot transform | Yes |
| Slumber | Cannot act while it lasts | Yes |
| Petrification | Cannot act; 20% chance each turn to recover | Yes |
| Torpor | Speed −6.25% × severity per turn | Yes |

Rules: re-applying a curse **refreshes duration** (max of old/new), never stacks — except **Blight**, which gains +1 severity and refreshes. Curse damage = `floor(maxHp × rate)` at start of turn. Curses tick down at end of turn and expire at 0.

### 5.7 Weather & terrain (rev3 theme → rev12 integration)

- Weather/terrain are single-slot states with `type` and `turnsRemaining`; one field per battle.
- **Transition rolls:** when a field's duration expires, roll 1d4 — 1: transition to first progression · 2: second progression · 3: extend one more turn · 4: end.

```typescript
export const WEATHER_TRANSITIONS: Record<string, [string | null, string | null]> = {
  "full-moon": ["new-moon", "solar-eclipse"],
  "new-moon": ["full-moon", "comet-pass"],
  "solar-flare": ["solar-eclipse", "comet-pass"],
  "solar-eclipse": ["full-moon", "solar-flare"],
  "mercury-retrograde": ["comet-pass", "jupiter-storm"],
  "venus-transit": ["comet-pass", "meteor-shower"],
  "mars-opposition": ["saturn-rings", "meteor-shower"],
  "jupiter-storm": ["saturn-rings", "comet-pass"],
  "saturn-rings": ["comet-pass", "meteor-shower"],
  "meteor-shower": ["comet-pass", null],
  "comet-pass": [null, null],
}
```

- **Field-anchored weather damage (rev12):** Mars Opposition chips every non-Mars spirit ⅟₁₆ max HP; Saturn Rings chips every non-Saturn/non-Terra spirit ⅟₁₆ max HP. Other weathers' chip effects not yet specified (§8).
- Terrain ticks down simply (no transition roll). Canon §7.5 Field-Rites (each carried stone's field, ±30/−20% type damage) remain the design target; rev12's field model is the implementation skeleton.
- Durations: rev12 resets transitions to 3 turns; base duration when first set not pinned in the final docs (rev3 used 4) — open (§8).

---

## 6. Channeler items (rev2 model, unchanged through rev12)

- **One use per battle** per item; used items mark `used: true` and cannot be reused.
- Base **4 item slots**, max 4 (item-pouch effects once sketched +capacity — never finalized; treat as 4 flat).
- Items have **weight**, which subtracts from Channeler speed (§2.4) — carrying items slows the Channeler.
- Item use is a Channeler action at priority 0; using marks the slot consumed.
- Complete item list with effects: **open** (§8).

---

## 7. Testing & balance audit (rev10, supersedes rev6)

### 7.1 Battle simulator (`tests/battle-simulator.ts`)

```typescript
import { FOX_FORMS, type FormId } from "../src/forms"
import { calculateStats, FOX_CURVE, type Form } from "../src/stats"
import { getEffectiveness } from "../src/type-chart"
import { calculateDamage } from "../src/damage"

/** The standardized test move — 100 power, 100 acc, no penetration, no weight. */
export const TEST_MOVE = { power: 100, accuracy: 100, penetration: 0, weight: 0 } as const

export interface TestSpirit {
  form: Form
  formId: FormId
  level: number
  stats: ReturnType<typeof calculateStats>
  currentHp: number
  maxHp: number
}

export function createTestSpirit(form: Form, level: number): TestSpirit {
  const stats = calculateStats(form.caps, level, FOX_CURVE)
  return { form, formId: form.id as FormId, level, stats, currentHp: stats.hp, maxHp: stats.hp }
}

/** Single-direction battle: per-hit damage (deterministic 100% roll), hits to KO, flags. */
export function simulateBattle(attacker: TestSpirit, defender: TestSpirit, usePhysical = true): BattleResult {
  const typeMultiplier = getEffectiveness(attacker.formId, defender.formId)
  const damage = calculateDamage({
    level: attacker.level,
    power: TEST_MOVE.power,
    attack: usePhysical ? attacker.stats.atk : attacker.stats.spa,
    defense: usePhysical ? defender.stats.def : defender.stats.spd,
    typeMultiplier,
    penetration: TEST_MOVE.penetration,
  })
  const hitsToKo = damage === 0 ? Infinity : Math.ceil(defender.maxHp / damage)
  const hasTypeAdvantage = typeMultiplier > 1
  // ... flags: IMMUNE, ONE_HIT_KO(_NO_TYPE_ADVANTAGE), TWO/THREE_HIT_KO_NO_TYPE_ADVANTAGE
  // ... full result shape (damagePerHit, hitsToKo, speeds, flags[]) per rev10 — the reference implementation
}
```

`simulateMutualBattle` adds: both directions, speed decides who strikes first (the faster side lands hits on its own cadence; the slower side effectively needs one extra hit window), win/loss reason (`SPEED_ADVANTAGE` / `BULK_ADVANTAGE` / `*_IMMUNE` / `STALEMATE_SPEED_TIEBREAK`), and **unfun detection**:

| Flag | Condition |
|---|---|
| ONE_HIT_KO_WITH_TYPE_ADVANTAGE | any 1-hit KO |
| ONE_HIT_KO_NO_TYPE_ADVANTAGE | 1-hit KO, no type advantage |
| TWO_HIT_KO_NO_TYPE_ADVANTAGE | ≤2 hits, no type advantage |
| THREE_HIT_KO_NO_TYPE_ADVANTAGE | ≤3 hits, no type advantage |

### 7.2 Ecosystem audit (`tests/ecosystem-audit.test.ts`)

- **Grid:** every roster pair (9×9) × both channels (physical/special) × levels `[25, 50, 100, 150, 200, 255]`.
- **Assertions:** no 1-hit KO without type advantage at any tested level; hits-to-KO targets hold (neutral 4–6, advantage 2–3, disadvantage 7–10 at L255); Rule-of-500 anchor (mirror hits ≈ 500 ÷ Power at mid/high levels).
- **HP formula pins:** cap 150 → HP stat 75@L1, 90@L50, 104@L100, 119@L150, 134@L200, 150@L255; battle HP 76/190/335/515/731/1000.
- Immune pairs (Jupiter→Terra) report `Infinity`/`N/A`, never a crash.
- Console report: hits-to-KO matrix per level + flagged issues.

### 7.3 Existing test-suite relationship

The repo already pins parts of this math (`damage.test.ts`, `stages.test.ts`, `stats.test.ts`, `matchups.test.ts`). Implementing this plan updates: `stats.test.ts` (HP formula + `calculateStats`), `matchups.test.ts` (final chart), and adds the audit suite. The stage-table tests should pass unchanged.

---

## 8. Open items (rev11 ledger, as amended by rev12)

**Resolved by rev12:**

1. ✅ Turn structure — both actors act, simultaneous selection, priority→speed (§5.1).
2. ✅ Transformation cost — Spirit loses its action; no other resource cost; blocked by Bound (§5.1).
3. ✅ Weight formula — subtractive, floor 1 (§2.4).
4. ✅ Stat stages — ±6, persist through transformation (§5.5).
5. ✅ Fainting & end conditions — HP ≤ 0; both faint = draw (rev12 `checkFainting`).
6. ✅ Battle format v1 — 1v1, one spirit per side (§5.2).
7. ✅ PP existence & rough values — 10/5/3 tiers (§5.3).
8. ✅ Priority system — move `priority` field; transformation and items at priority 0 (§5.1/§5.4).
9. ✅ Items — one-use, 4 slots, weight, Channeler action (§6).

**Still open (needs design or ruling before implementation):**

1. **Channeler accuracy values** — rev12's `100/75/66/50/33/0` vs canon §7.4's `100/75/55/40/30`. Human ruling needed (§5.4).
2. **HP formula ratification** — rev9's `hpStat × (L/45+1)` vs canon §5.1's `5 + 4L` (§2.2).
3. **PP exhaustion fallback** — no Struggle-equivalent; what happens at 0 PP in all 4 slots.
4. **Hit-roll composition** — accuracy stage × move accuracy × pips × evasion: exact formula not pinned (§5.5).
5. **Weather chip damage** — only Mars Opposition and Saturn Rings specified; the other 9 fields need effects (§5.7).
6. **Base weather duration** — 3 (rev12's transition reset) vs 4 (rev3's base) — not pinned.
7. **Terrain effects** — MoodTerrain list exists; no per-terrain effect math.
8. **Crit rate** — how critical stage (0–5) maps to probability; canon has crit-boost effects (§3.2).
9. **Move learning & upgrades** — learning triggers, swap restrictions, cross-form compatibility, base-form starting slots vs canon §5.4 names.
10. **XP & leveling** — canon §5.1's `25 + 10L` cost curve never integrated into the rev docs.
11. **Item catalog** — actual items, weights, effects.
12. **Powers (abilities)** — rev2's trigger-ability system was superseded by canon §8 Powers; no rev rebuilt the implementation, and Powers' interaction with the rev12 engine is unwritten.
13. **Foxfire Split (Mercury)** — HP-pool splitting, independent bodies, Dwindle-50: needs battle-state extension.
14. **Priority grants & interrupts** — `priority-grant` / `interrupt` Channeler effects listed; queue interaction unspecified.
15. **Enemy AI** — rev10's win-rate analysis assumed simplified enemies; real AI policy undecided.

---

## 9. Codebase impact (where this plan lands in `src/`)

| Module | State today | This plan |
|---|---|---|
| `src/core/stages.ts` | Shipped, pins the ±6 table | **Unchanged** |
| `src/core/damage.ts` | Shipped, formula + 85–100% injected roll | **Unchanged** in shape; gains `typeMultiplier`/`critical` inputs when types land |
| `src/core/stats.ts` | Shipped, `maxHp = 5 + 4L` | **Amended** — HP becomes a 6th cap; `battleHp` replaces `maxHp`; `calculateStats` added |
| `src/forms.ts` | Doesn't exist (form data lives in `src/actors/fox.ts`) | **New** — nine-form caps table with HP (§2.3) |
| `src/type-chart.ts` | Doesn't exist | **New** — final chart + `getEffectiveness` (§4.2) |
| `src/battle/` | Empty directory | **New** — `types.ts`, `turn-tracker.ts`, `turn-resolver.ts`, `channeler-accuracy.ts` (§5) |
| `tests/` | damage/stages/stats/matchups/forms tests shipped | **Update** stats & matchups pins; **add** `battle-simulator.ts` + `ecosystem-audit.test.ts` (§7) |

RNG convention: keep the shipped **injected-die** pattern (`Die = (min, max) => number`) — the battle engine consumes a seeded die; tests inject deterministic dice. No `Math.random` in battle math.

---

## 10. Implementation order (rev11's phases, rev12-amended)

1. **Phase 1 — Core battle loop:** stats/HP amendment → forms table → type chart → damage integration → turn resolver + queue → PP → fainting/end.
2. **Phase 2 — Transformation:** the transform action, HP-percentage carry, stage persistence, slot replacement, Bound gating.
3. **Phase 3 — Support layer:** Channeler pip accuracy (after the values ruling), curses, weather/terrain.
4. **Phase 4 — Progression & content:** XP/leveling, move learning, item catalog, Powers, Foxfire Split.
5. **Continuous:** the ecosystem audit gates each phase — no phase ships while the grid reports unfun flags.

---

*End of consolidated plan. Source revisions remain in this folder for git history; this file is the single working document going forward.*











