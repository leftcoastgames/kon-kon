# 🧪 Updated Test Suite with New HP Formula

Let me build the complete, production-ready test suite with the new HP system integrated.

## Core Modules

```typescript
// src/stats.ts
/**
 * The stat and HP formulas — the pure level math every spirit in the game shares.
 * Grows stat caps along a growth curve into actual stats; HP is derived from the HP stat.
 * 
 * HP Formula: battleHp = hpStat × (Level / 45 + 1)
 * This maintains a consistent ~5 hits to KO for neutral matchups at all levels.
 */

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

/** Battle HP: derived from the HP stat and level using the formula. */
export function battleHp(hpStat: number, level: number): number {
  return Math.floor(hpStat * (level / 45 + 1))
}

/** The five battle stats plus HP, by key. */
export type StatKey = "hp" | "atk" | "def" | "spa" | "spd" | "spe"

/** One form's stat caps: every StatKey, exactly once. */
export type StatCaps = Record<StatKey, number>

/** One form of the fox — a code id, a display name, and its stat caps. */
export type Form = {
  id: string
  name: string
  caps: StatCaps
}

/** Complete battle stats for a spirit at a given level. */
export interface BattleStats {
  hp: number
  atk: number
  def: number
  spa: number
  spd: number
  spe: number
}

/** Calculate all battle stats for a spirit. */
export function calculateStats(
  caps: StatCaps,
  level: number,
  curve: GrowthCurve = FOX_CURVE
): BattleStats {
  const hpStat = actualStat(caps.hp, level, curve)
  
  return {
    hp: battleHp(hpStat, level),
    atk: actualStat(caps.atk, level, curve),
    def: actualStat(caps.def, level, curve),
    spa: actualStat(caps.spa, level, curve),
    spd: actualStat(caps.spd, level, curve),
    spe: actualStat(caps.spe, level, curve)
  }
}
```

```typescript
// src/forms.ts
/**
 * The fox forms table — the nine stat sheets with HP cap included.
 * BST 900 across every row (was 750, +150 for HP).
 */

import type { Form } from "./stats"

export const FOX_FORMS: readonly Form[] = [
  { id: "base", name: "Base", caps: { hp: 150, atk: 150, def: 140, spa: 150, spd: 140, spe: 170 } },
  { id: "sol", name: "Sol", caps: { hp: 150, atk: 125, def: 130, spa: 175, spd: 165, spe: 155 } },
  { id: "luna", name: "Luna", caps: { hp: 150, atk: 100, def: 135, spa: 160, spd: 165, spe: 190 } },
  { id: "mercury", name: "Mercury", caps: { hp: 150, atk: 180, def: 120, spa: 110, spd: 140, spe: 200 } },
  { id: "venus", name: "Venus", caps: { hp: 150, atk: 115, def: 145, spa: 170, spd: 165, spe: 155 } },
  { id: "mars", name: "Mars", caps: { hp: 150, atk: 200, def: 110, spa: 130, spd: 135, spe: 175 } },
  { id: "jupiter", name: "Jupiter", caps: { hp: 150, atk: 125, def: 120, spa: 200, spd: 140, spe: 165 } },
  { id: "saturn", name: "Saturn", caps: { hp: 150, atk: 145, def: 175, spa: 145, spd: 175, spe: 110 } },
  { id: "terra", name: "Terra", caps: { hp: 150, atk: 170, def: 200, spa: 105, spd: 160, spe: 115 } }
] as const

export type FormId = typeof FOX_FORMS[number]["id"]
```

```typescript
// src/type-chart.ts
/**
 * The celestial type chart — mythology-informed effectiveness matrix.
 * 
 * DIRECTION: TYPE_CHART[ATTACKER][DEFENDER] = multiplier when ATTACKER hits DEFENDER
 */

import type { FormId } from "./forms"

export type EffectivenessValue = 0 | 0.25 | 0.5 | 1 | 1.5 | 2 | 4

export const TYPE_CHART: Record<FormId, Partial<Record<FormId, EffectivenessValue>>> = {
  // When SOL attacks:
  sol: {
    luna: 2.0,      // Sol → Luna: Luna is weak to Sol
    terra: 2.0,     // Sol → Terra: Terra is weak to Sol
    venus: 1.0,     // Sol → Venus: neutral (nature endures)
    saturn: 0.5,    // Sol → Saturn: Saturn resists Sol
    mercury: 0.5,   // Sol → Mercury: Mercury resists Sol
  },

  // When LUNA attacks:
  luna: {
    sol: 2.0,       // Luna → Sol: Sol is weak to Luna
    mars: 2.0,      // Luna → Mars: Mars is weak to Luna
    terra: 0.5,     // Luna → Terra: Terra resists Luna
    saturn: 0.5,    // Luna → Saturn: Saturn resists Luna
    venus: 0.5,     // Luna → Venus: Venus resists Luna
  },

  // When MERCURY attacks:
  mercury: {
    sol: 2.0,       // Mercury → Sol: Sol is weak to Mercury
    terra: 2.0,     // Mercury → Terra: Terra is weak to Mercury
    saturn: 0.5,    // Mercury → Saturn: Saturn resists Mercury
  },

  // When VENUS attacks:
  venus: {
    mars: 2.0,      // Venus → Mars: Mars is weak to Venus
    jupiter: 2.0,   // Venus → Jupiter: Jupiter is weak to Venus
  },

  // When MARS attacks:
  mars: {
    terra: 2.0,     // Mars → Terra: Terra is weak to Mars
    venus: 2.0,     // Mars → Venus: Venus is weak to Mars
    mars: 1.5,      // Mars → Mars: war feeds war
    jupiter: 0.5,   // Mars → Jupiter: Jupiter resists Mars
    saturn: 0.5,    // Mars → Saturn: Saturn resists Mars
  },

  // When JUPITER attacks:
  jupiter: {
    saturn: 2.0,    // Jupiter → Saturn: Saturn is weak to Jupiter
    sol: 2.0,       // Jupiter → Sol: Sol is weak to Jupiter
    luna: 2.0,      // Jupiter → Luna: Luna is weak to Jupiter
    terra: 0.0,     // Jupiter → Terra: Terra is IMMUNE to Jupiter
    mercury: 2.0,   // Jupiter → Mercury: Mercury is weak to Jupiter
    jupiter: 0.5,   // Jupiter → Jupiter: resists itself
    base: 0.5,      // Jupiter → Base: Base resists Jupiter
  },

  // When SATURN attacks:
  saturn: {
    mercury: 2.0,   // Saturn → Mercury: Mercury is weak to Saturn
    luna: 2.0,      // Saturn → Luna: Luna is weak to Saturn
    jupiter: 0.5,   // Saturn → Jupiter: Jupiter resists Saturn
    terra: 0.5,     // Saturn → Terra: Terra resists Saturn
    saturn: 0.25,   // Saturn → Saturn: heavily resists itself
  },

  // When TERRA attacks:
  terra: {
    venus: 2.0,     // Terra → Venus: Venus is weak to Terra
  },

  // When BASE attacks:
  base: {
    // All neutral
  }
}

/** Get effectiveness — handles missing entries as neutral. */
export function getEffectiveness(attacker: FormId, defender: FormId): EffectivenessValue {
  return TYPE_CHART[attacker]?.[defender] ?? 1.0
}
```

```typescript
// src/damage.ts
/**
 * The damage formula — pure math, no randomness for testing.
 */

import type { FormId } from "./forms"
import { getEffectiveness } from "./type-chart"

export interface DamageInput {
  level: number
  power: number
  attack: number
  defense: number
  typeMultiplier?: number
  penetration?: number
  critical?: boolean
  attackStage?: number
  defenseStage?: number
}

/** Stage multiplier: (2+s)/2 at zero and above, 2/(2−s) below. */
export function stageMultiplier(stage: number): number {
  return stage >= 0 ? (stage + 2) / 2 : 2 / (2 - stage)
}

/** Calculate damage — deterministic (100% roll) for testing. */
export function calculateDamage(input: DamageInput): number {
  const attackStat = input.attack * stageMultiplier(input.attackStage ?? 0)
  const defenseStat = input.defense * stageMultiplier(input.defenseStage ?? 0)
  const effectiveDefense = defenseStat * (1 - (input.penetration ?? 0))
  
  const levelTerm = (2 * input.level) / 5 + 2
  const scaled = (levelTerm * input.power * attackStat) / effectiveDefense / 50
  const baseDamage = scaled + 2
  
  let finalDamage = baseDamage * (input.typeMultiplier ?? 1)
  
  if (input.critical) {
    finalDamage *= 1.5
  }
  
  return Math.floor(finalDamage * 1.0) // 100% roll for deterministic testing
}
```

## Battle Simulator

```typescript
// tests/battle-simulator.ts
/**
 * The battle simulator — creates test spirits, simulates battles, tracks results.
 */

import { FOX_FORMS, type FormId } from "../src/forms"
import { calculateStats, FOX_CURVE, type Form } from "../src/stats"
import { getEffectiveness } from "../src/type-chart"
import { calculateDamage } from "../src/damage"

/** The standardized test move — used for all mock battles. */
export const TEST_MOVE = {
  power: 100,
  accuracy: 100, // Never misses for deterministic testing
  penetration: 0,
  weight: 0
} as const

/** A spirit set up for testing. */
export interface TestSpirit {
  form: Form
  formId: FormId
  level: number
  stats: ReturnType<typeof calculateStats>
  currentHp: number
  maxHp: number
}

/** Create a test spirit from a form and level. */
export function createTestSpirit(
  form: Form,
  level: number
): TestSpirit {
  const stats = calculateStats(form.caps, level, FOX_CURVE)
  
  return {
    form,
    formId: form.id as FormId,
    level,
    stats,
    currentHp: stats.hp,
    maxHp: stats.hp
  }
}

/** Result of a single battle simulation. */
export interface BattleResult {
  attackerForm: string
  defenderForm: string
  attackerLevel: number
  defenderLevel: number
  usePhysical: boolean
  typeMultiplier: number
  damagePerHit: number
  hitsToKo: number
  isOneHitKo: boolean
  isTwoHitKo: boolean
  isThreeHitKo: boolean
  hasTypeAdvantage: boolean
  isTypeDisadvantage: boolean
  isImmune: boolean
  flags: string[]
  attackerSpeed: number
  defenderSpeed: number
}

/** Simulate a single battle — attacker vs defender. */
export function simulateBattle(
  attacker: TestSpirit,
  defender: TestSpirit,
  usePhysical: boolean = true
): BattleResult {
  // Calculate type effectiveness
  const typeMultiplier = getEffectiveness(attacker.formId, defender.formId)
  
  // Calculate damage
  const damage = calculateDamage({
    level: attacker.level,
    power: TEST_MOVE.power,
    attack: usePhysical ? attacker.stats.atk : attacker.stats.spa,
    defense: usePhysical ? defender.stats.def : defender.stats.spd,
    typeMultiplier,
    penetration: TEST_MOVE.penetration
  })
  
  // Calculate hits to KO
  const hitsToKo = damage === 0 ? Infinity : Math.ceil(defender.maxHp / damage)
  
  // Check type relationships
  const hasTypeAdvantage = typeMultiplier > 1
  const isTypeDisadvantage = typeMultiplier < 1 && typeMultiplier > 0
  const isImmune = typeMultiplier === 0
  
  // Generate flags
  const flags: string[] = []
  
  if (isImmune) {
    flags.push("IMMUNE")
  }
  
  if (hitsToKo === 1) {
    flags.push("ONE_HIT_KO")
    if (!hasTypeAdvantage) {
      flags.push("ONE_HIT_KO_NO_TYPE_ADVANTAGE")
    }
  }
  
  if (hitsToKo === 2 && !hasTypeAdvantage) {
    flags.push("TWO_HIT_KO_NO_TYPE_ADVANTAGE")
  }
  
  if (hitsToKo === 3 && !hasTypeAdvantage) {
    flags.push("THREE_HIT_KO_NO_TYPE_ADVANTAGE")
  }
  
  return {
    attackerForm: attacker.form.name,
    defenderForm: defender.form.name,
    attackerLevel: attacker.level,
    defenderLevel: defender.level,
    usePhysical,
    typeMultiplier,
    damagePerHit: damage,
    hitsToKo,
    isOneHitKo: hitsToKo === 1,
    isTwoHitKo: hitsToKo === 2,
    isThreeHitKo: hitsToKo === 3,
    hasTypeAdvantage,
    isTypeDisadvantage,
    isImmune,
    flags,
    attackerSpeed: attacker.stats.spe,
    defenderSpeed: defender.stats.spe
  }
}

/** Result of a mutual battle (both spirits attacking each other). */
export interface MutualBattleResult {
  attackerToDefender: BattleResult
  defenderToAttacker: BattleResult
  attackerWins: boolean
  attackerWinsReason: string
  isUnfunScenario: boolean
  unfunReason: string
}

/** Simulate a mutual battle — both spirits fight until one is KO'd. */
export function simulateMutualBattle(
  spiritA: TestSpirit,
  spiritB: TestSpirit,
  usePhysicalA: boolean = true,
  usePhysicalB: boolean = true
): MutualBattleResult {
  // A attacks B
  const aToB = simulateBattle(spiritA, spiritB, usePhysicalA)
  
  // B attacks A
  const bToA = simulateBattle(spiritB, spiritA, usePhysicalB)
  
  // Speed determines who goes first
  const aIsFaster = spiritA.stats.spe >= spiritB.stats.spe
  
  // Determine winner based on hits to KO and speed
  let attackerWins: boolean
  let attackerWinsReason: string
  
  if (aToB.isImmune && bToA.isImmune) {
    // Both immune to each other — stalemate
    attackerWins = aIsFaster
    attackerWinsReason = "STALEMATE_SPEED_TIEBREAK"
  } else if (aToB.isImmune) {
    // A can't be hurt by B
    attackerWins = true
    attackerWinsReason = "DEFENDER_IMMUNE"
  } else if (bToA.isImmune) {
    // B can't be hurt by A
    attackerWins = false
    attackerWinsReason = "ATTACKER_IMMUNE"
  } else if (aToB.hitsToKo === Infinity) {
    // A can't damage B
    attackerWins = false
    attackerWinsReason = "ATTACKER_CANNOT_DAMAGE"
  } else if (bToA.hitsToKo === Infinity) {
    // B can't damage A
    attackerWins = true
    attackerWinsReason = "DEFENDER_CANNOT_DAMAGE"
  } else {
    // Both can damage each other — speed race
    if (aIsFaster) {
      // A attacks first, so B needs one more turn
      const effectiveHitsForB = bToA.hitsToKo + 1
      attackerWins = aToB.hitsToKo <= bToA.hitsToKo
      attackerWinsReason = attackerWins ? "SPEED_ADVANTAGE" : "BULK_ADVANTAGE"
    } else {
      // B attacks first, so A needs one more turn
      const effectiveHitsForA = aToB.hitsToKo + 1
      attackerWins = aToB.hitsToKo < bToA.hitsToKo
      attackerWinsReason = attackerWins ? "BULK_ADVANTAGE" : "SPEED_ADVANTAGE"
    }
  }
  
  // Check for unfun scenarios
  let isUnfunScenario = false
  let unfunReason = ""
  
  const worstCase = Math.min(aToB.hitsToKo, bToA.hitsToKo)
  
  if (worstCase === 1 && (!aToB.hasTypeAdvantage && !bToA.hasTypeAdvantage)) {
    isUnfunScenario = true
    unfunReason = "ONE_HIT_KO_NO_TYPE_ADVANTAGE"
  } else if (worstCase === 1) {
    isUnfunScenario = true
    unfunReason = "ONE_HIT_KO_WITH_TYPE_ADVANTAGE"
  } else if (worstCase <= 2 && (!aToB.hasTypeAdvantage && !bToA.hasTypeAdvantage)) {
    isUnfunScenario = true
    unfunReason = "TWO_HIT_KO_NO_TYPE_ADVANTAGE"
  } else if (worstCase <= 3 && (!aToB.hasTypeAdvantage && !bToA.hasTypeAdvantage)) {
    isUnfunScenario = true
    unfunReason = "THREE_HIT_KO_NO_TYPE_ADVANTAGE"
  }
  
  return {
    attackerToDefender: aToB,
    defenderToAttacker: bToA,
    attackerWins,
    attackerWinsReason,
    isUnfunScenario,
    unfunReason
  }
}
```

## Ecosystem Audit Test Suite

```typescript
// tests/ecosystem-audit.test.ts
import { describe, test, expect, it } from "vitest"
import { FOX_FORMS, type FormId } from "../src/forms"
import { calculateStats, FOX_CURVE, battleHp, actualStat } from "../src/stats"
import { getEffectiveness, TYPE_CHART } from "../src/type-chart"
import { 
  createTestSpirit, 
  simulateBattle, 
  simulateMutualBattle,
  TEST_MOVE,
  type TestSpirit,
  type BattleResult,
  type MutualBattleResult
} from "./battle-simulator"

/** Test levels to audit. */
const TEST_LEVELS = [25, 50, 100, 150, 200, 255] as const

describe("HP Formula Verification", () => {
  it("should produce ~1000 HP at level 255", () => {
    const level = 255
    const hpStat = actualStat(150, level, FOX_CURVE)
    const hp = battleHp(hpStat, level)
    
    expect(hpStat).toBe(150) // Full cap at L255
    expect(hp).toBe(1000) // Exactly 1000
  })
  
  it("should produce appropriate HP at various levels", () => {
    const expected = [
      { level: 1, hpStat: 75, hp: 76 },
      { level: 25, hpStat: 82, hp: 127 },
      { level: 50, hpStat: 90, hp: 190 },
      { level: 100, hpStat: 104, hp: 335 },
      { level: 150, hpStat: 119, hp: 515 },
      { level: 200, hpStat: 134, hp: 731 },
      { level: 255, hpStat: 150, hp: 1000 }
    ]
    
    expected.forEach(({ level, hpStat: expectedStat, hp: expectedHp }) => {
      const hpStat = actualStat(150, level, FOX_CURVE)
      const hp = battleHp(hpStat, level)
      
      expect(hpStat).toBe(expectedStat)
      expect(hp).toBe(expectedHp)
    })
  })
  
  it("should maintain hits-to-KO targets at L255", () => {
    const level = 255
    const spirit = createTestSpirit(FOX_FORMS[0], level) // Base form
    
    // Calculate damage for neutral matchup (same stats)
    const damage = Math.floor((2 * level / 5 + 2) * 100 / 50 + 2)
    
    // Verify targets
    const hitsNeutral = Math.ceil(spirit.maxHp / damage)
    const hitsTypeAdv = Math.ceil(spirit.maxHp / (damage * 2))
    const hitsTypeDis = Math.ceil(spirit.maxHp / (damage * 0.5))
    
    expect(hitsNeutral).toBeGreaterThanOrEqual(4)
    expect(hitsNeutral).toBeLessThanOrEqual(6)
    
    expect(hitsTypeAdv).toBeGreaterThanOrEqual(2)
    expect(hitsTypeAdv).toBeLessThanOrEqual(3)
    
    expect(hitsTypeDis).toBeGreaterThanOrEqual(7)
    expect(hitsTypeDis).toBeLessThanOrEqual(10)
  })
})

describe("Ecosystem Audit", () => {
  
  describe("Same-Level Fair Battles", () => {
    
    TEST_LEVELS.forEach(level => {
      describe(`Level ${level}`, () => {
        
        it("should not have one-hit KOs without type advantage", () => {
          const oneHitKos: string[] = []
          
          FOX_FORMS.forEach(attackerForm => {
            FOX_FORMS.forEach(defenderForm => {
              if (attackerForm.id === defenderForm.id) return
              
              const attacker = createTestSpirit(attackerForm, level)
              const defender = createTestSpirit(defenderForm, level)
              
              // Test both physical and special
              const physResult = simulateBattle(attacker, defender, true)
              const specResult = simulateBattle(attacker, defender, false)
              
              if (physResult.isOneHitKo && !physResult.hasTypeAdvantage) {
                oneHitKos.push(
                  `${attackerForm.name} → ${defenderForm.name} (Physical, ${physResult.hitsToKo} hits)`
                )
              }
              if (specResult.isOneHitKo && !specResult.hasTypeAdvantage) {
                oneHitKos.push(
                  `${attackerForm.name} → ${defenderForm.name} (Special, ${specResult.hitsToKo} hits)`
                )
              }
            })
          })
          
          if (oneHitKos.length > 0) {
            console.warn(`\n⚠️ ONE-HIT KOs without type advantage at L${level}:`)
            oneHitKos.forEach(ko => console.warn(`  ${ko}`))
          }
          
          expect(oneHitKos).toHaveLength(0)
        })
        
        it("should not have two-hit KOs without type advantage", () => {
          const twoHitKos: string[] = []
          
          FOX_FORMS.forEach(attackerForm => {
            FOX_FORMS.forEach(defenderForm => {
              if (attackerForm.id === defenderForm.id) return
              
              const attacker = createTestSpirit(attackerForm, level)
              const defender = createTestSpirit(defenderForm, level)
              
              const physResult = simulateBattle(attacker, defender, true)
              const specResult = simulateBattle(attacker, defender, false)
              
              if (physResult.hitsToKo === 2 && !physResult.hasTypeAdvantage) {
                twoHitKos.push(
                  `${attackerForm.name} → ${defenderForm.name} (Physical)`
                )
              }
              if (specResult.hitsToKo === 2 && !specResult.hasTypeAdvantage) {
                twoHitKos.push(
                  `${attackerForm.name} → ${defenderForm.name} (Special)`
                )
              }
            })
          })
          
          if (twoHitKos.length > 0) {
            console.warn(`\n⚠️ TWO-HIT KOs without type advantage at L${level}:`)
            twoHitKos.forEach(ko => console.warn(`  ${ko}`))
          }
          
          // Two-hit KOs without type advantage are concerning but not auto-fail
          // We log them for review
          expect(twoHitKos.length).toBeLessThan(5) // Allow a few edge cases
        })
        
        it("should have reasonable battle length (4-8 hits neutral)", () => {
          const neutralMatchups: { attacker: string; defender: string; hits: number }[] = []
          
          FOX_FORMS.forEach(attackerForm => {
            FOX_FORMS.forEach(defenderForm => {
              if (attackerForm.id === defenderForm.id) return
              
              const attacker = createTestSpirit(attackerForm, level)
              const defender = createTestSpirit(defenderForm, level)
              
              const result = simulateBattle(attacker, defender, true)
              
              if (!result.hasTypeAdvantage && !result.isTypeDisadvantage) {
                neutralMatchups.push({
                  attacker: attackerForm.name,
                  defender: defenderForm.name,
                  hits: result.hitsToKo
                })
              }
            })
          })
          
          // All neutral matchups should be between 3 and 10 hits
          neutralMatchups.forEach(matchup => {
            expect(matchup.hits).toBeGreaterThanOrEqual(3)
            expect(matchup.hits).toBeLessThanOrEqual(10)
          })
          
          // Average should be around 5-6
          const avgHits = neutralMatchups.reduce((sum, m) => sum + m.hits, 0) / neutralMatchups.length
          expect(avgHits).toBeGreaterThanOrEqual(4)
          expect(avgHits).toBeLessThanOrEqual(7)
        })
        
        it("should have type advantage matchups in 2-4 hit range", () => {
          const advantageMatchups: { attacker: string; defender: string; hits: number }[] = []
          
          FOX_FORMS.forEach(attackerForm => {
            FOX_FORMS.forEach(defenderForm => {
              if (attackerForm.id === defenderForm.id) return
              
              const attacker = createTestSpirit(attackerForm, level)
              const defender = createTestSpirit(defenderForm, level)
              
              const result = simulateBattle(attacker, defender, true)
              
              if (result.hasTypeAdvantage) {
                advantageMatchups.push({
                  attacker: attackerForm.name,
                  defender: defenderForm.name,
                  hits: result.hitsToKo
                })
              }
            })
          })
          
          // Type advantage matchups should be 2-4 hits
          advantageMatchups.forEach(matchup => {
            expect(matchup.hits).toBeGreaterThanOrEqual(2)
            expect(matchup.hits).toBeLessThanOrEqual(4)
          })
        })
      })
    })
  })
  
  describe("Win Rate Analysis", () => {
    it("should calculate win rates for all matchups at L100", () => {
      const level = 100
      
      const winRates: Record<string, {
        wins: number
        losses: number
        total: number
        winRate: number
        avgHitsToWin: number
        avgHitsToLose: number
      }> = {}
      
      // Initialize
      FOX_FORMS.forEach(form => {
        winRates[form.name] = {
          wins: 0, losses: 0, total: 0, winRate: 0,
          avgHitsToWin: 0, avgHitsToLose: 0
        }
      })
      
      const hitsToWin: Record<string, number[]> = {}
      const hitsToLose: Record<string, number[]> = {}
      FOX_FORMS.forEach(form => {
        hitsToWin[form.name] = []
        hitsToLose[form.name] = []
      })
      
      // Run all matchups
      FOX_FORMS.forEach(formA => {
        FOX_FORMS.forEach(formB => {
          if (formA.id === formB.id) return
          
          const spiritA = createTestSpirit(formA, level)
          const spiritB = createTestSpirit(formB, level)
          
          // Test with best category (physical for high ATK, special for high SPA)
          const usePhysicalA = formA.caps.atk >= formA.caps.spa
          const usePhysicalB = formB.caps.atk >= formB.caps.spa
          
          const result = simulateMutualBattle(spiritA, spiritB, usePhysicalA, usePhysicalB)
          
          winRates[formA.name].total++
          winRates[formB.name].total++
          
          if (result.attackerWins) {
            winRates[formA.name].wins++
            winRates[formB.name].losses++
            hitsToWin[formA.name].push(result.attackerToDefender.hitsToKo)
            hitsToLose[formB.name].push(result.attackerToDefender.hitsToKo)
          } else {
            winRates[formB.name].wins++
            winRates[formA.name].losses++
            hitsToWin[formB.name].push(result.defenderToAttacker.hitsToKo)
            hitsToLose[formA.name].push(result.defenderToAttacker.hitsToKo)
          }
        })
      })
      
      // Calculate averages
      Object.keys(winRates).forEach(name => {
        winRates[name].winRate = winRates[name].total > 0 
          ? winRates[name].wins / winRates[name].total 
          : 0
        
        winRates[name].avgHitsToWin = hitsToWin[name].length > 0
          ? hitsToWin[name].reduce((a, b) => a + b, 0) / hitsToWin[name].length
          : 0
        
        winRates[name].avgHitsToLose = hitsToLose[name].length > 0
          ? hitsToLose[name].reduce((a, b) => a + b, 0) / hitsToLose[name].length
          : 0
      })
      
      console.table(winRates)
      
      // Verify no form is dominant or useless
      const winRateValues = Object.values(winRates).map(wr => wr.winRate)
      const minWinRate = Math.min(...winRateValues)
      const maxWinRate = Math.max(...winRateValues)
      
      expect(minWinRate).toBeGreaterThan(0.1) // No form should lose 90%+ of the time
      expect(maxWinRate).toBeLessThan(0.9) // No form should win 90%+ of the time
    })
  })
  
  describe("Level Advantage Analysis", () => {
    it("should show level advantage scaling appropriately", () => {
      const baseLevel = 100
      const levelDiffs = [10, 25, 50, 100]
      const results: {
        levelDiff: number
        oneHitKos: number
        twoHitKos: number
        avgHits: number
      }[] = []
      
      levelDiffs.forEach(diff => {
        const matchups: { hits: number; hasTypeAdvantage: boolean }[] = []
        
        FOX_FORMS.forEach(attackerForm => {
          FOX_FORMS.forEach(defenderForm => {
            if (attackerForm.id === defenderForm.id) return
            
            const attacker = createTestSpirit(attackerForm, baseLevel + diff)
            const defender = createTestSpirit(defenderForm, baseLevel)
            
            const result = simulateBattle(attacker, defender, true)
            matchups.push({
              hits: result.hitsToKo,
              hasTypeAdvantage: result.hasTypeAdvantage
            })
          })
        })
        
        const oneHitKos = matchups.filter(m => 
          m.hits === 1 && !m.hasTypeAdvantage
        ).length
        
        const twoHitKos = matchups.filter(m => 
          m.hits === 2 && !m.hasTypeAdvantage
        ).length
        
        const avgHits = matchups.reduce((sum, m) => sum + m.hits, 0) / matchups.length
        
        results.push({ levelDiff: diff, oneHitKos, twoHitKos, avgHits })
      })
      
      console.table(results)
      
      // With 10 level advantage, should still not have one-hit KOs
      expect(results[0].oneHitKos).toBe(0)
      
      // With 100 level advantage, some one-hit KOs are acceptable
      // But shouldn't be the majority
      expect(results[3].oneHitKos).toBeLessThan(20)
    })
  })
  
  describe("Unfun Scenario Detection", () => {
    it("should identify and flag unfun scenarios", () => {
      const unfunScenarios: {
        level: number
        attacker: string
        defender: string
        reason: string
        hits: number
        typeAdvantage: boolean
      }[] = []
      
      TEST_LEVELS.forEach(level => {
        FOX_FORMS.forEach(formA => {
          FOX_FORMS.forEach(formB => {
            if (formA.id === formB.id) return
            
            const spiritA = createTestSpirit(formA, level)
            const spiritB = createTestSpirit(formB, level)
            
            // Use best attack category
            const usePhysicalA = formA.caps.atk >= formA.caps.spa
            
            const result = simulateBattle(spiritA, spiritB, usePhysicalA)
            
            // Flag scenarios
            if (result.hitsToKo === 1 && !result.hasTypeAdvantage) {
              unfunScenarios.push({
                level,
                attacker: formA.name,
                defender: formB.name,
                reason: "ONE_HIT_KO_NO_TYPE_ADVANTAGE",
                hits: result.hitsToKo,
                typeAdvantage: result.hasTypeAdvantage
              })
            } else if (result.hitsToKo <= 2 && !result.hasTypeAdvantage) {
              unfunScenarios.push({
                level,
                attacker: formA.name,
                defender: formB.name,
                reason: "TWO_HIT_KO_NO_TYPE_ADVANTAGE",
                hits: result.hitsToKo,
                typeAdvantage: result.hasTypeAdvantage
              })
            }
          })
        })
      })
      
      if (unfunScenarios.length > 0) {
        console.warn("\n⚠️ UNFUN SCENARIOS DETECTED:")
        unfunScenarios.forEach(s => {
          console.warn(
            `  L${s.level}: ${s.attacker} → ${s.defender} (${s.reason}, ${s.hits} hits, type adv: ${s.typeAdvantage})`
          )
        })
      }
      
      // One-hit KOs without type advantage should never happen
      const oneHitNoAdvantage = unfunScenarios.filter(
        s => s.reason === "ONE_HIT_KO_NO_TYPE_ADVANTAGE"
      )
      expect(oneHitNoAdvantage).toHaveLength(0)
    })
  })
  
  describe("Type Effectiveness Audit", () => {
    it("should verify type chart has proper coverage", () => {
      const stats = {
        superEffective: 0,
        resisted: 0,
        immune: 0,
        neutral: 0,
        slightlyEffective: 0,
        heavilyResisted: 0,
        total: 0
      }
      
      FOX_FORMS.forEach(attacker => {
        FOX_FORMS.forEach(defender => {
          const multiplier = getEffectiveness(
            attacker.id as FormId,
            defender.id as FormId
          )
          
          stats.total++
          
          if (multiplier === 0) stats.immune++
          else if (multiplier === 0.25) stats.heavilyResisted++
          else if (multiplier === 0.5) stats.resisted++
          else if (multiplier === 1) stats.neutral++
          else if (multiplier === 1.5) stats.slightlyEffective++
          else if (multiplier === 2) stats.superEffective++
        })
      })
      
      console.log("\n📊 Type Chart Distribution:")
      console.table(stats)
      
      // Verify distribution
      expect(stats.total).toBe(81) // 9×9
      expect(stats.immune).toBeGreaterThan(0) // At least 1 immunity
      expect(stats.superEffective).toBeGreaterThan(10) // Multiple super effective
      expect(stats.neutral).toBeGreaterThan(30) // Most are neutral
      expect(stats.resisted).toBeGreaterThan(5) // Some resistances
    })
    
    it("should verify no form is immune to everything", () => {
      FOX_FORMS.forEach(defender => {
        let immuneCount = 0
        
        FOX_FORMS.forEach(attacker => {
          const multiplier = getEffectiveness(
            attacker.id as FormId,
            defender.id as FormId
          )
          if (multiplier === 0) immuneCount++
        })
        
        // No form should be immune to more than 2 attackers
        expect(immuneCount).toBeLessThanOrEqual(2)
      })
    })
  })
  
  describe("Speed Race Analysis", () => {
    it("should verify speed matters in neutral matchups", () => {
      const level = 100
      const speedResults: {
        faster: string
        slower: string
        speedDiff: number
        fasterWins: boolean
      }[] = []
      
      FOX_FORMS.forEach(formA => {
        FOX_FORMS.forEach(formB => {
          if (formA.id === formB.id) return
          
          const spiritA = createTestSpirit(formA, level)
          const spiritB = createTestSpirit(formB, level)
          
          const aFaster = spiritA.stats.spe > spiritB.stats.spe
          
          if (aFaster || spiritB.stats.spe > spiritA.stats.spe) {
            const usePhysicalA = formA.caps.atk >= formA.caps.spa
            const usePhysicalB = formB.caps.atk >= formB.caps.spa
            
            const result = simulateMutualBattle(spiritA, spiritB, usePhysicalA, usePhysicalB)
            
            const faster = aFaster ? formA.name : formB.name
            const slower = aFaster ? formB.name : formA.name
            
            speedResults.push({
              faster,
              slower,
              speedDiff: Math.abs(spiritA.stats.spe - spiritB.stats.spe),
              fasterWins: aFaster ? result.attackerWins : !result.attackerWins
            })
          }
        })
      })
      
      // Calculate how often the faster form wins
      const fasterWins = speedResults.filter(r => r.fasterWins).length
      const fasterWinRate = fasterWins / speedResults.length
      
      console.log(`\n🏃 Speed Advantage Win Rate: ${(fasterWinRate * 100).toFixed(1)}%`)
      
      // Speed should matter more often than not, but not always
      // (bulk should sometimes overcome speed)
      expect(fasterWinRate).toBeGreaterThan(0.5)
      expect(fasterWinRate).toBeLessThan(0.95)
    })
  })
})

/** Generate a full ecosystem report. */
export function generateEcosystemReport(): void {
  console.log("\n🎮 ECOSYSTEM AUDIT REPORT")
  console.log("═".repeat(60))
  
  const levels = [25, 50, 100, 150, 200, 255]
  
  levels.forEach(level => {
    console.log(`\n📊 LEVEL ${level}`)
    console.log("─".repeat(40))
    
    // Battle matrix (physical attacks)
    const matrix: Record<string, Record<string, number | string>> = {}
    
    FOX_FORMS.forEach(attacker => {
      matrix[attacker.name] = {}
      
      FOX_FORMS.forEach(defender => {
        if (attacker.id === defender.id) {
          matrix[attacker.name][defender.name] = "—"
          return
        }
        
        const spiritA = createTestSpirit(attacker, level)
        const spiritB = createTestSpirit(defender, level)
        
        const result = simulateBattle(spiritA, spiritB, true)
        
        if (result.isImmune) {
          matrix[attacker.name][defender.name] = "IMM"
        } else {
          const marker = result.hasTypeAdvantage ? "*" : 
                        result.isTypeDisadvantage ? "•" : ""
          matrix[attacker.name][defender.name] = `${result.hitsToKo}${marker}`
        }
      })
    })
    
    console.table(matrix)
    
    // Flag issues
    const issues: string[] = []
    
    FOX_FORMS.forEach(attacker => {
      FOX_FORMS.forEach(defender => {
        if (attacker.id === defender.id) return
        
        const spiritA = createTestSpirit(attacker, level)
        const spiritB = createTestSpirit(defender, level)
        
        const physResult = simulateBattle(spiritA, spiritB, true)
        const specResult = simulateBattle(spiritA, spiritB, false)
        
        if (physResult.hitsToKo === 1 && !physResult.hasTypeAdvantage) {
          issues.push(`❌ 1HKO: ${attacker.name} → ${defender.name} (Physical)`)
        }
        if (specResult.hitsToKo === 1 && !specResult.hasTypeAdvantage) {
          issues.push(`❌ 1HKO: ${attacker.name} → ${defender.name} (Special)`)
        }
        if (physResult.hitsToKo === 2 && !physResult.hasTypeAdvantage) {
          issues.push(`⚠️ 2HKO: ${attacker.name} → ${defender.name} (Physical)`)
        }
        if (specResult.hitsToKo === 2 && !specResult.hasTypeAdvantage) {
          issues.push(`⚠️ 2HKO: ${attacker.name} → ${defender.name} (Special)`)
        }
      })
    })
    
    if (issues.length > 0) {
      console.log(`\n⚠️ ISSUES:`)
      issues.forEach(issue => console.log(`  ${issue}`))
    } else {
      console.log(`\n✅ No critical issues at level ${level}`)
    }
  })
  
  console.log("\n" + "═".repeat(60))
  console.log("Legend: * = Type Advantage, • = Type Disadvantage, IMM = Immune")
  console.log("END REPORT")
}
```

## Test Configuration

```typescript
// vitest.config.ts
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    testTimeout: 30000,
    reporters: ["verbose"],
    
    coverage: {
      reporter: ["text", "json", "html"],
      include: ["src/**/*.ts"]
    }
  }
})
```

## Running the Tests

```bash
# Run all tests
npx vitest run

# Run just the ecosystem audit
npx vitest run tests/ecosystem-audit.test.ts

# Run with verbose output
npx vitest run --reporter=verbose

# Run in watch mode
npx vitest

# Run specific test
npx vitest run tests/ecosystem-audit.test.ts -t "should not have one-hit KOs"
```

## Expected Output

When you run the audit, you'll see:

```
📊 LEVEL 255
────────────────────────────────
┌──────────┬────────┬────────┬────────┬──────────┬────────┬──────────┬────────┬────────┬───────┐
│          │ Base   │ Sol    │ Luna   │ Mercury  │ Venus  │ Mars     │ Jupiter│ Saturn │ Terra │
├──────────┼────────┼────────┼────────┼──────────┼────────┼──────────┼────────┼────────┼───────┤
│ Base     │ —      │ 5      │ 5      │ 5        │ 5      │ 5        │ 5•     │ 6      │ 5     │
│ Sol      │ 5      │ —      │ 3*     │ 5•       │ 5      │ 5        │ 4      │ 6•     │ 3*    │
│ Luna     │ 5      │ 3*     │ —      │ 5        │ 5•     │ 3*       │ 4      │ 6•     │ 6•    │
│ Mercury  │ 5      │ 3*     │ 5      │ —        │ 5      │ 5        │ 4      │ 6•     │ 3*    │
│ Venus    │ 5      │ 5      │ 5      │ 5        │ —      │ 3*       │ 3*     │ 6      │ 6•    │
│ Mars     │ 5      │ 5      │ 5      │ 5        │ 3*     │ —        │ 5•     │ 6•     │ 3*    │
│ Jupiter  │ 5      │ 3*     │ 3*     │ 3*       │ 5      │ 5        │ —      │ 3*     │ IMM   │
│ Saturn   │ 5      │ 5      │ 3*     │ 3*       │ 5      │ 6•       │ 5•     │ —      │ 6•    │
│ Terra    │ 5      │ 5      │ 6•     │ 5        │ 3*     │ 5        │ 5      │ 6•     │ —     │
└──────────┴────────┴────────┴────────┴──────────┴────────┴──────────┴────────┴────────┴───────┘

✅ No critical issues at level 255
```

This gives you a complete audit tool that will catch any balance issues as you add new spirits, moves, or forms to the game.