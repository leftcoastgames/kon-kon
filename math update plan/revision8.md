# 📊 HP Math Analysis with 8× Multiplier

Let me calculate exactly what 8× HP does to the battle math.

## The Formula

```typescript
/** HP as a stat, grown along the curve like other stats. */
export function hpStat(
  hpCap: number,
  level: number,
  curve: GrowthCurve = FOX_CURVE
): number {
  return actualStat(hpCap, level, curve)
}

/** Battle HP = HP stat × multiplier. */
export function battleHp(
  hpCap: number,
  level: number,
  multiplier: number = 8,
  curve: GrowthCurve = FOX_CURVE
): number {
  return hpStat(hpCap, level, curve) * multiplier
}
```

## HP Values (Cap = 150, FOX_CURVE)

The growth curve for FOX_CURVE is: `stat = 150 × (0.5 + 0.5 × (L/255))`

| Level | HP Stat (150 cap) | Battle HP (8×) | Battle HP (4×) | Battle HP (5×) | Battle HP (6×) |
|-------|-------------------|----------------|----------------|----------------|----------------|
| 1 | 75 | 600 | 300 | 375 | 450 |
| 50 | 90 | 720 | 360 | 450 | 540 |
| 100 | 104 | 832 | 416 | 520 | 624 |
| 150 | 119 | 952 | 476 | 595 | 714 |
| 200 | 134 | 1072 | 536 | 670 | 804 |
| 255 | 150 | 1200 | 600 | 750 | 900 |

## Damage Reference (100 Power, Equal ATK/DEF)

```
Damage = (2L/5 + 2) × Power × A/D / 50 + 2
       = (2L/5 + 2) × 100 × 1 / 50 + 2
       = (4L/5 + 6)
```

| Level | Neutral Damage | Type Adv (2.0x) | Type Dis (0.5x) |
|-------|---------------|-----------------|-----------------|
| 50 | 46 | 92 | 23 |
| 100 | 86 | 172 | 43 |
| 150 | 126 | 252 | 63 |
| 200 | 166 | 332 | 83 |
| 255 | 210 | 420 | 105 |

## Hits to KO — The Critical Math

### With 8× Multiplier

| Level | HP | Neutral | Type Adv | Type Dis | Assessment |
|-------|-----|---------|----------|----------|------------|
| 50 | 720 | 16 hits | 8 hits | 32 hits | ❌ **TOO SLOW** |
| 100 | 832 | 10 hits | 5 hits | 20 hits | ⚠️ **Slow** |
| 150 | 952 | 8 hits | 4 hits | 16 hits | ⚠️ **Borderline** |
| 200 | 1072 | 7 hits | 4 hits | 14 hits | ⚠️ **Borderline** |
| 255 | 1200 | 6 hits | 3 hits | 12 hits | ✅ **OK** |

### With 5× Multiplier (For Comparison)

| Level | HP | Neutral | Type Adv | Type Dis | Assessment |
|-------|-----|---------|----------|----------|------------|
| 50 | 450 | 10 hits | 5 hits | 20 hits | ⚠️ **Slow but acceptable** |
| 100 | 520 | 7 hits | 3 hits | 13 hits | ✅ **Good** |
| 150 | 595 | 5 hits | 3 hits | 10 hits | ✅ **Good** |
| 200 | 670 | 5 hits | 3 hits | 9 hits | ✅ **Good** |
| 255 | 750 | 4 hits | 2 hits | 8 hits | ✅ **Fast but fair** |

### With 4× Multiplier (For Comparison)

| Level | HP | Neutral | Type Adv | Type Dis | Assessment |
|-------|-----|---------|----------|----------|------------|
| 50 | 360 | 8 hits | 4 hits | 16 hits | ✅ **OK** |
| 100 | 416 | 5 hits | 3 hits | 10 hits | ✅ **Good** |
| 150 | 476 | 4 hits | 2 hits | 8 hits | ✅ **Good** |
| 200 | 536 | 4 hits | 2 hits | 7 hits | ⚠️ **Fast** |
| 255 | 600 | 3 hits | 2 hits | 6 hits | ⚠️ **Fast** |

## The Core Problem with 8×

```mermaid
xychart-beta
    title "Hits to KO (Neutral Matchup, 100 Power)"
    x-axis "Level" [50, 100, 150, 200, 255]
    y-axis "Hits" 0 --> 20
    line "8x Multiplier" [16, 10, 8, 7, 6]
    line "5x Multiplier" [10, 7, 5, 5, 4]
    line "4x Multiplier" [8, 5, 4, 4, 3]
```

**The issue:** At low levels, 8× makes battles drag on forever. 16 hits at level 50 means the player is pressing attack 16 times before the enemy dies. That's tedious.

**The math ratio:**
```
Hits to KO ≈ HP / Damage
           ≈ (8 × 150 × growth) / (4L/5 + 6)
           ≈ 1200 × growth / (4L/5 + 6)
           ≈ 1200 × (0.5 + 0.5L/255) / (4L/5 + 6)
```

As L → 255: ratio → 1200 / 210 = 5.7 hits
As L → 0: ratio → 600 / 6 = 100 hits (theoretical minimum)

## My Recommendation: 5× Multiplier

```typescript
/** The HP multiplier — converts the HP stat to battle HP. */
export const HP_MULTIPLIER = 5

/** Battle HP: the HP stat × multiplier, giving a satisfying number while keeping battles paced. */
export function battleHp(
  hpCap: number,
  level: number,
  curve: GrowthCurve = FOX_CURVE
): number {
  return hpStat(hpCap, level, curve) * HP_MULTIPLIER
}
```

**Why 5× works best:**

| Criterion | 4× | 5× | 6× | 8× |
|-----------|----|----|----|-----|
| Low level pacing (L50) | 8 hits ✅ | 10 hits ⚠️ | 12 hits ❌ | 16 hits ❌ |
| Mid level pacing (L100) | 5 hits ✅ | 7 hits ✅ | 8 hits ⚠️ | 10 hits ❌ |
| High level pacing (L255) | 3 hits ⚠️ | 4 hits ✅ | 5 hits ✅ | 6 hits ✅ |
| Type advantage feels good | 2 hits ⚠️ | 2-3 hits ✅ | 3 hits ✅ | 3-4 hits ✅ |
| "Big number" satisfaction | 600 max ❌ | 750 max ⚠️ | 900 max ✅ | 1200 max ✅ |
| 1-hit KO risk (no type adv) | High ❌ | Medium ⚠️ | Low ✅ | Very Low ✅ |

## Updated Forms with HP Cap

```typescript
/** Extended stat keys with HP. */
export type StatKey = "hp" | "atk" | "def" | "spa" | "spd" | "spe"

/** Fox forms with HP cap at 150 — same across all forms for now. */
export const FOX_FORMS_V2: readonly Form[] = [
  { id: "base", name: "Base", caps: { hp: 150, atk: 150, def: 140, spa: 150, spd: 140, spe: 170 } },
  { id: "sol", name: "Sol", caps: { hp: 150, atk: 125, def: 130, spa: 175, spd: 165, spe: 155 } },
  { id: "luna", name: "Luna", caps: { hp: 150, atk: 100, def: 135, spa: 160, spd: 165, spe: 190 } },
  { id: "mercury", name: "Mercury", caps: { hp: 150, atk: 180, def: 120, spa: 110, spd: 140, spe: 200 } },
  { id: "venus", name: "Venus", caps: { hp: 150, atk: 115, def: 145, spa: 170, spd: 165, spe: 155 } },
  { id: "mars", name: "Mars", caps: { hp: 150, atk: 200, def: 110, spa: 130, spd: 135, spe: 175 } },
  { id: "jupiter", name: "Jupiter", caps: { hp: 150, atk: 125, def: 120, spa: 200, spd: 140, spe: 165 } },
  { id: "saturn", name: "Saturn", caps: { hp: 150, atk: 145, def: 175, spa: 145, spd: 175, spe: 110 } },
  { id: "terra", name: "Terra", caps: { hp: 150, atk: 170, def: 200, spa: 105, spd: 160, spe: 115 } }
]
```

## Transformation HP Handling

```typescript
/**
 * HP persistence through transformation.
 * 
 * Rule: If HP caps differ between forms, maintain the PERCENTAGE of max HP.
 * Example: At 80% HP in Form A (HP cap 150), transform to Form B (HP cap 200)
 *          → Still at 80% HP, but now that's 80% of the new max.
 */
export function transformHp(
  currentHp: number,
  currentMaxHp: number,
  newHpCap: number,
  newLevel: number,
  curve: GrowthCurve = FOX_CURVE
): { newHp: number; newMaxHp: number } {
  // Calculate percentage of max HP
  const hpPercentage = currentHp / currentMaxHp
  
  // Calculate new max HP with the new cap
  const newMaxHp = battleHp(newHpCap, newLevel, curve)
  
  // Apply percentage to new max
  const newHp = Math.floor(newMaxHp * hpPercentage)
  
  return { newHp, newMaxHp }
}
```

## Final Numbers with 5× Multiplier

| Level | HP Stat | Battle HP | Avg Damage (100 power) | Hits (Neutral) | Hits (Type Adv) |
|-------|---------|-----------|----------------------|----------------|-----------------|
| 1 | 75 | 375 | 6.8 | 56 hits | 28 hits |
| 25 | 82 | 410 | 26 | 16 hits | 8 hits |
| 50 | 90 | 450 | 46 | 10 hits | 5 hits |
| 75 | 97 | 485 | 66 | 7 hits | 4 hits |
| 100 | 104 | 520 | 86 | 6 hits | 3 hits |
| 125 | 111 | 555 | 106 | 5 hits | 3 hits |
| 150 | 119 | 595 | 126 | 5 hits | 3 hits |
| 175 | 126 | 630 | 146 | 4 hits | 2 hits |
| 200 | 134 | 670 | 166 | 4 hits | 2 hits |
| 225 | 142 | 710 | 186 | 4 hits | 2 hits |
| 255 | 150 | 750 | 210 | 4 hits | 2 hits |

**Battle pacing targets:**
- **Levels 1-50**: Slow, grinding battles (10+ hits) — early game exploration
- **Levels 50-100**: Standard battles (5-7 hits) — mid game content
- **Levels 100-200**: Faster battles (4-5 hits) — late game challenges
- **Levels 200-255**: Quick battles (3-4 hits) — end game/post-game

This creates a natural difficulty curve where battles feel appropriately paced for the stage of the game. Do you want to adjust the multiplier, or does 5× work for your vision?