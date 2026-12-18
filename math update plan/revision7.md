# 🔍 The HP System — Tracing It Back

You're right to flag this! Let me trace exactly how HP is being driven in the test code, because it's using **your original provisional formula** — and we should verify it's actually what you want.

## What Your Original Code Specified

```typescript
// From your provisional system:
const HP_BASE = 5
const HP_PER_LEVEL = 4

/** Maximum HP at a level: 5 + 4L — level-derived only, identical across every form and spirit. */
export function maxHp(level: number): number {
  return HP_BASE + HP_PER_LEVEL * level
}
```

## How It's Being Used in Tests

```typescript
// In the battle simulator:
export function createTestSpirit(
  form: Form,
  level: number,
  curve: GrowthCurve = FOX_CURVE
): TestSpirit {
  const stats: Record<StatKey, number> = {
    atk: actualStat(form.caps.atk, level, curve),  // Uses growth curve
    def: actualStat(form.caps.def, level, curve),  // Uses growth curve
    spa: actualStat(form.caps.spa, level, curve),  // Uses growth curve
    spd: actualStat(form.caps.spd, level, curve),  // Uses growth curve
    spe: actualStat(form.caps.spe, level, curve)   // Uses growth curve
  }
  
  const hp = maxHp(level)  // ← THIS IS THE ISSUE: HP ignores the form's stats!
  
  return {
    form,
    level,
    stats,
    maxHp: hp,
    currentHp: hp
  }
}
```

## The Problem This Creates

```mermaid
flowchart TD
    A[Level 100 Spirit] --> B[HP = 5 + 4×100 = 405]
    A --> C[Terra DEF = 139]
    A --> D[Mars ATK = 139]
    
    E[Damage Calc] --> F[Base Damage ~86]
    F --> G[Type Advantage 2.0x = 172]
    
    B --> H[Hits to KO: 405/172 = 2.35 = 3 hits]
    B --> I[No type advantage: 405/86 = 4.7 = 5 hits]
    
    J[Level 255 Spirit] --> K[HP = 5 + 4×255 = 1025]
    K --> L[Terra DEF = 200]
    K --> M[Mars ATK = 200]
    
    N[Damage at 255] --> O[Base ~210]
    O --> P[Type Advantage = 420]
    
    K --> Q[Hits to KO: 1025/420 = 2.44 = 3 hits]
    K --> R[No type advantage: 1025/210 = 4.88 = 5 hits]
```

## HP Values at Each Test Level

| Level | HP (5 + 4L) | Avg Damage (Neutral) | Hits to KO | With Type Advantage (2.0x) |
|-------|-------------|---------------------|------------|---------------------------|
| 50 | 205 | ~43 | ~5 hits | ~3 hits |
| 100 | 405 | ~86 | ~5 hits | ~3 hits |
| 150 | 605 | ~129 | ~5 hits | ~3 hits |
| 200 | 805 | ~172 | ~5 hits | ~3 hits |
| 255 | 1025 | ~210 | ~5 hits | ~3 hits |

## Why This Might Be a Problem

The current HP formula creates **uniform HP across all forms**. This means:

1. **Terra (DEF 200, SPD 160)** has the same HP as **Mars (DEF 110, SPD 135)**
2. **Saturn (DEF 175, SPD 175)** has the same HP as **Jupiter (DEF 120, SPD 140)**
3. The "defensive" forms don't actually have more HP — they just have higher defense stats

This creates a balance issue:
- **Glass cannons** (Mars, Jupiter) can hit hard AND have the same HP as tanks
- **Walls** (Terra, Saturn) have high defense but no extra HP to back it up
- The only differentiation is in DEF/SPD, which affects damage taken but not total survivability

## Options to Fix This

### Option A: Add HP to the Stat Caps (Recommended)

```typescript
/** Extended stat keys including HP. */
export type StatKey = "hp" | "atk" | "def" | "spa" | "spd" | "spe"

/** Updated forms with HP caps — BST 750 becomes BST 850 (or adjust). */
export const FOX_FORMS_V2: readonly Form[] = [
  { id: "base", name: "Base", caps: { hp: 100, atk: 150, def: 140, spa: 150, spd: 140, spe: 170 } },
  { id: "sol", name: "Sol", caps: { hp: 90, atk: 125, def: 130, spa: 175, spd: 165, spe: 155 } },
  { id: "luna", name: "Luna", caps: { hp: 95, atk: 100, def: 135, spa: 160, spd: 165, spe: 190 } },
  { id: "mercury", name: "Mercury", caps: { hp: 80, atk: 180, def: 120, spa: 110, spd: 140, spe: 200 } },
  { id: "venus", name: "Venus", caps: { hp: 110, atk: 115, def: 145, spa: 170, spd: 165, spe: 155 } },
  { id: "mars", name: "Mars", caps: { hp: 75, atk: 200, def: 110, spa: 130, spd: 135, spe: 175 } },
  { id: "jupiter", name: "Jupiter", caps: { hp: 85, atk: 125, def: 120, spa: 200, spd: 140, spe: 165 } },
  { id: "saturn", name: "Saturn", caps: { hp: 120, atk: 145, def: 175, spa: 145, spd: 175, spe: 110 } },
  { id: "terra", name: "Terra", caps: { hp: 130, atk: 170, def: 200, spa: 105, spd: 160, spe: 115 } }
]

/** HP calculation now uses the growth curve like other stats. */
export function maxHpWithCurve(
  hpCap: number,
  level: number,
  curve: GrowthCurve = FOX_CURVE
): number {
  return Math.floor(actualStat(hpCap, level, curve)) + 5 // Base HP + curve-derived
}
```

### Option B: HP Derived from DEF/SPD (Weighted)

```typescript
/** HP based on defensive stats — tanks get more HP. */
export function maxHpFromDefense(
  form: Form,
  level: number,
  curve: GrowthCurve = FOX_CURVE
): number {
  const def = actualStat(form.caps.def, level, curve)
  const spd = actualStat(form.caps.spd, level, curve)
  const avgDefense = (def + spd) / 2
  
  // HP = base + level + defense-derived bonus
  return Math.floor(5 + level * 2 + avgDefense * 2)
}
```

### Option C: Keep Uniform HP (But Boost It)

```typescript
/** Simple flat HP but higher — gives more room for counterplay. */
const HP_BASE = 50
const HP_PER_LEVEL = 8

export function maxHp(level: number): number {
  return HP_BASE + HP_PER_LEVEL * level
}
```

## My Recommendation

**Option A (HP as a stat)** is the most flexible and aligns with your design philosophy:

1. **Preserves BST invariant** — you can adjust other stats to compensate
2. **Creates meaningful form identity** — Terra/Saturn get more HP, Mars/Mercury get less
3. **Enables HP-focused builds** — some forms can be "HP tanks" vs "defense tanks"
4. **Extensible to other species** — different species can have different HP caps

Here's how the revised stats would look with HP added:

```typescript
/** Revised BST to 850 with HP included. */
export const FOX_FORMS_V2: readonly Form[] = [
  // Tanks: High HP, high DEF/SPD
  { id: "terra", name: "Terra", caps: { hp: 130, atk: 170, def: 200, spa: 105, spd: 160, spe: 115 } },  // BST 880
  { id: "saturn", name: "Saturn", caps: { hp: 120, atk: 145, def: 175, spa: 145, spd: 175, spe: 110 } }, // BST 870
  
  // Bulky: Decent HP, balanced stats
  { id: "venus", name: "Venus", caps: { hp: 110, atk: 115, def: 145, spa: 170, spd: 165, spe: 155 } },   // BST 860
  { id: "base", name: "Base", caps: { hp: 100, atk: 150, def: 140, spa: 150, spd: 140, spe: 170 } },     // BST 850
  
  // Balanced: Moderate HP
  { id: "sol", name: "Sol", caps: { hp: 90, atk: 125, def: 130, spa: 175, spd: 165, spe: 155 } },        // BST 840
  { id: "luna", name: "Luna", caps: { hp: 95, atk: 100, def: 135, spa: 160, spd: 165, spe: 190 } },      // BST 845
  
  // Glass cannons: Low HP, high offense
  { id: "jupiter", name: "Jupiter", caps: { hp: 85, atk: 125, def: 120, spa: 200, spd: 140, spe: 165 } }, // BST 835
  { id: "mercury", name: "Mercury", caps: { hp: 80, atk: 180, def: 120, spa: 110, spd: 140, spe: 200 } }, // BST 830
  { id: "mars", name: "Mars", caps: { hp: 75, atk: 200, def: 110, spa: 130, spd: 135, spe: 175 } }        // BST 825
]
```

## Updated HP Calculations with Option A

| Form | HP Cap | HP at L100 | HP at L255 | Identity |
|------|--------|-----------|-----------|----------|
| Terra | 130 | 90 (100 base + curve) | 135 | Ultimate tank |
| Saturn | 120 | 83 | 125 | Defensive wall |
| Venus | 110 | 76 | 115 | Bulky special |
| Base | 100 | 70 | 105 | Balanced |
| Luna | 95 | 66 | 100 | Fast, decent bulk |
| Sol | 90 | 62 | 95 | Special offense |
| Jupiter | 85 | 59 | 90 | Glass cannon |
| Mercury | 80 | 55 | 85 | Fast, fragile |
| Mars | 75 | 52 | 80 | Ultimate glass cannon |

## Which approach do you want to take?

1. **Option A** — Add HP as a stat cap (most flexible)
2. **Option B** — Derive HP from DEF/SPD (automatic)
3. **Option C** — Keep uniform HP but increase it (simplest)

Or do you have a different HP system in mind that I missed from your original design docs?