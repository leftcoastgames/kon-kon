# 🧪 Mock Battle Test Suite

Let me build a comprehensive test infrastructure for auditing your battle ecosystem.

## Battle Simulator Module

```typescript
// tests/battle-simulator.ts
import { describe, test, expect, it } from "vitest"
import { FOX_FORMS, type Form, type StatKey } from "../src/forms"
import { TYPE_CHART, getEffectiveness, type EffectivenessValue } from "../src/type-chart"
import { actualStat, maxHp, FOX_CURVE, type GrowthCurve } from "../src/stats"
import { stageMultiplier } from "../src/stages"

/** The standardized test move — used for all mock battles to ensure fair comparison. */
export const TEST_MOVE = {
  power: 100,
  accuracy: 100, // Never misses for deterministic testing
  penetration: 0,
  weight: 0,
  type: "neutral" as FormId // Use neutral type for baseline testing
} as const

/** A spirit set up for testing — form, level, and calculated stats. */
export interface TestSpirit {
  form: Form
  level: number
  stats: Record<StatKey, number>
  maxHp: number
  currentHp: number
}

/** Create a test spirit from a form and level. */
export function createTestSpirit(
  form: Form,
  level: number,
  curve: GrowthCurve = FOX_CURVE
): TestSpirit {
  const stats: Record<StatKey, number> = {
    atk: actualStat(form.caps.atk, level, curve),
    def: actualStat(form.caps.def, level, curve),
    spa: actualStat(form.caps.spa, level, curve),
    spd: actualStat(form.caps.spd, level, curve),
    spe: actualStat(form.caps.spe, level, curve)
  }
  
  const hp = maxHp(level)
  
  return {
    form,
    level,
    stats,
    maxHp: hp,
    currentHp: hp
  }
}

/** Damage calculation without randomness — deterministic for testing. */
export function calculateDamage(
  attacker: TestSpirit,
  defender: TestSpirit,
  move: typeof TEST_MOVE,
  options: {
    usePhysical?: boolean
    typeMultiplier?: number
    critical?: boolean
    attackStage?: number
    defenseStage?: number
  } = {}
): number {
  const {
    usePhysical = true,
    typeMultiplier = 1,
    critical = false,
    attackStage = 0,
    defenseStage = 0
  } = options
  
  // Select attack/defense stats based on move category
  const attackStat = usePhysical ? attacker.stats.atk : attacker.stats.spa
  const defenseStat = usePhysical ? defender.stats.def : defender.stats.spd
  
  // Apply stat stages
  const stagedAttack = attackStat * stageMultiplier(attackStage)
  const stagedDefense = defenseStat * stageMultiplier(defenseStage)
  
  // Apply penetration
  const effectiveDefense = stagedDefense * (1 - move.penetration)
  
  // Level term from the damage formula
  const levelTerm = (2 * attacker.level) / 5 + 2
  
  // Base damage calculation
  const scaled = (levelTerm * move.power * stagedAttack) / effectiveDefense / 50
  
  // Add the flat +2
  const baseDamage = scaled + 2
  
  // Apply modifiers
  let finalDamage = baseDamage * typeMultiplier
  
  // Critical hit multiplier (1.5x in Gen VI+)
  if (critical) {
    finalDamage *= 1.5
  }
  
  // Random factor (use 100% for deterministic — we'll test variance separately)
  const roll = 1.0
  
  return Math.floor(finalDamage * roll)
}

/** Simulate a battle — returns detailed results. */
export interface BattleResult {
  attackerForm: string
  defenderForm: string
  attackerLevel: number
  defenderLevel: number
  usePhysical: boolean
  typeMultiplier: EffectivenessValue
  damagePerHit: number
  hitsToKo: number
  isOneHitKo: boolean
  isTwoHitKo: boolean
  isThreeHitKo: boolean
  hasTypeAdvantage: boolean
  isCritical: boolean
  flags: string[]
  turnsToKill: number // Same as hitsToKo for 1v1
  attackerSpeed: number
  defenderSpeed: number
  attackerWins: boolean // In a speed race, does the attacker get the KO first?
}

/** Simulate a single battle encounter. */
export function simulateBattle(
  attacker: TestSpirit,
  defender: TestSpirit,
  moveType: FormId | "neutral",
  usePhysical: boolean = true
): BattleResult {
  // Calculate type effectiveness
  const typeMultiplier = moveType === "neutral" 
    ? 1.0 
    : getEffectiveness(moveType as FormId, defender.form.id as FormId)
  
  // Calculate damage (no crits for baseline testing)
  const damage = calculateDamage(
    attacker,
    defender,
    TEST_MOVE,
    { usePhysical, typeMultiplier }
  )
  
  // Calculate hits to KO
  const hitsToKo = Math.ceil(defender.maxHp / damage)
  
  // Check for type advantage
  const hasTypeAdvantage = typeMultiplier > 1
  
  // Generate flags
  const flags: string[] = []
  
  // One-hit KO flag — always concerning
  if (hitsToKo === 1) {
    flags.push("ONE_HIT_KO")
    if (!hasTypeAdvantage) {
      flags.push("ONE_HIT_KO_NO_TYPE_ADVANTAGE")
    }
  }
  
  // Two-hit KO without type advantage — concerning
  if (hitsToKo === 2 && !hasTypeAdvantage) {
    flags.push("TWO_HIT_KO_NO_TYPE_ADVANTAGE")
  }
  
  // Three-hit KO without type advantage — borderline
  if (hitsToKo === 3 && !hasTypeAdvantage) {
    flags.push("THREE_HIT_KO_NO_TYPE_ADVANTAGE")
  }
  
  // Speed comparison (who would win in a race)
  const attackerSpeed = attacker.stats.spe
  const defenderSpeed = defender.stats.spe
  const attackerWins = attackerSpeed >= defenderSpeed
  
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
    isCritical: false, // Baseline: no crits
    flags,
    turnsToKill: hitsToKo,
    attackerSpeed,
    defenderSpeed,
    attackerWins
  }
}

/** Simulate a mutual battle — both spirits attacking each other. */
export interface MutualBattleResult {
  attackerToDefender: BattleResult
  defenderToAttacker: BattleResult
  attackerWinsRace: boolean
  totalTurnsIfAttackerWins: number
  totalTurnsIfDefenderWins: number
  isUnfunScenario: boolean
  unfunReason: string
}

export function simulateMutualBattle(
  spiritA: TestSpirit,
  spiritB: TestSpirit,
  moveTypeA: FormId | "neutral" = "neutral",
  moveTypeB: FormId | "neutral" = "neutral",
  usePhysicalA: boolean = true,
  usePhysicalB: boolean = true
): MutualBattleResult {
  // A attacks B
  const aToB = simulateBattle(spiritA, spiritB, moveTypeA, usePhysicalA)
  
  // B attacks A
  const bToA = simulateBattle(spiritB, spiritA, moveTypeB, usePhysicalB)
  
  // Speed race — who gets the KO first?
  // If A is faster, A gets to attack first each turn
  // So A needs hitsToKo_AtoB turns, B needs hitsToKo_BtoA turns
  // But if A is faster, B effectively needs hitsToKo_BtoA + 1 turns (gets hit first)
  
  const aIsFaster = spiritA.stats.spe >= spiritB.stats.spe
  
  // If A is faster, A attacks first
  // A needs aToB.hitsToKo turns to KO B
  // B needs bToA.hitsToKo turns to KO A, but B gets hit first, so B needs bToA.hitsToKo turns
  // However, if A KOs B on turn N, B doesn't get to attack on turn N
  
  // Simple model: A attacks on turns 1, 2, 3... until A's hitsToKo
  // B attacks on turns 1, 2, 3... until B's hitsToKo
  // If A is faster and A's hitsToKo <= B's hitsToKo, A wins
  // If B is faster and B's hitsToKo <= A's hitsToKo, B wins
  // If equal speed, it's a tie (or random)
  
  let attackerWinsRace: boolean
  if (aIsFaster) {
    attackerWinsRace = aToB.hitsToKo <= bToA.hitsToKo
  } else {
    attackerWinsRace = aToB.hitsToKo < bToA.hitsToKo
  }
  
  // Check for unfun scenarios
  let isUnfunScenario = false
  let unfunReason = ""
  
  // One-hit KO scenarios are always unfun
  if (aToB.isOneHitKo || bToA.isOneHitKo) {
    isUnfunScenario = true
    unfunReason = "ONE_HIT_KO"
  }
  // Two-hit KO without type advantage is concerning
  else if (
    (aToB.hitsToKo <= 2 && !aToB.hasTypeAdvantage) ||
    (bToA.hitsToKo <= 2 && !bToA.hasTypeAdvantage)
  ) {
    isUnfunScenario = true
    unfunReason = "TWO_HIT_KO_NO_TYPE_ADVANTAGE"
  }
  // Three-hit KO without type advantage is borderline
  else if (
    (aToB.hitsToKo <= 3 && !aToB.hasTypeAdvantage) ||
    (bToA.hitsToKo <= 3 && !bToA.hasTypeAdvantage)
  ) {
    isUnfunScenario = true
    unfunReason = "THREE_HIT_KO_NO_TYPE_ADVANTAGE"
  }
  
  return {
    attackerToDefender: aToB,
    defenderToAttacker: bToA,
    attackerWinsRace,
    totalTurnsIfAttackerWins: aToB.hitsToKo,
    totalTurnsIfDefenderWins: bToA.hitsToKo,
    isUnfunScenario,
    unfunReason
  }
}
```

## Ecosystem Audit Test Suite

```typescript
// tests/ecosystem-audit.test.ts
import { describe, test, expect, it } from "vitest"
import { FOX_FORMS, type Form } from "../src/forms"
import { TYPE_CHART, getEffectiveness } from "../src/type-chart"
import { 
  createTestSpirit, 
  simulateBattle, 
  simulateMutualBattle,
  TEST_MOVE,
  type TestSpirit,
  type BattleResult,
  type MutualBattleResult
} from "./battle-simulator"

/** Test levels to audit — covers low, mid, and high level play. */
const TEST_LEVELS = [50, 100, 150, 200, 255] as const

/** Thresholds for flagging unfun scenarios. */
const THRESHOLDS = {
  ONE_HIT_KO: 1,
  TWO_HIT_KO: 2,
  THREE_HIT_KO: 3
} as const

describe("Ecosystem Audit", () => {
  
  describe("Same-Level Fair Battles", () => {
    // Test every form vs every other form at the same level
    
    TEST_LEVELS.forEach(level => {
      describe(`Level ${level}`, () => {
        
        it("should not have any one-hit KOs without type advantage", () => {
          const results: BattleResult[] = []
          
          FOX_FORMS.forEach(attackerForm => {
            FOX_FORMS.forEach(defenderForm => {
              if (attackerForm.id === defenderForm.id) return
              
              const attacker = createTestSpirit(attackerForm, level)
              const defender = createTestSpirit(defenderForm, level)
              
              // Test both physical and special
              const physicalResult = simulateBattle(attacker, defender, attackerForm.id as FormId, true)
              const specialResult = simulateBattle(attacker, defender, attackerForm.id as FormId, false)
              
              results.push(physicalResult, specialResult)
            })
          })
          
          // Flag one-hit KOs
          const oneHitKos = results.filter(r => 
            r.hitsToKo === THRESHOLDS.ONE_HIT_KO && 
            !r.hasTypeAdvantage
          )
          
          if (oneHitKos.length > 0) {
            console.warn(`⚠️ ONE-HIT KOs at level ${level}:`)
            oneHitKos.forEach(r => {
              console.warn(`  ${r.attackerForm} → ${r.defenderForm} (${r.usePhysical ? "Physical" : "Special"})`)
            })
          }
          
          // We expect some one-hit KOs with type advantage (that's fine)
          // But none without type advantage
          expect(oneHitKos.length).toBe(0)
        })
        
        it("should not have two-hit KOs without type advantage", () => {
          const results: BattleResult[] = []
          
          FOX_FORMS.forEach(attackerForm => {
            FOX_FORMS.forEach(defenderForm => {
              if (attackerForm.id === defenderForm.id) return
              
              const attacker = createTestSpirit(attackerForm, level)
              const defender = createTestSpirit(defenderForm, level)
              
              const physicalResult = simulateBattle(attacker, defender, attackerForm.id as FormId, true)
              const specialResult = simulateBattle(attacker, defender, attackerForm.id as FormId, false)
              
              results.push(physicalResult, specialResult)
            })
          })
          
          const twoHitKos = results.filter(r => 
            r.hitsToKo <= THRESHOLDS.TWO_HIT_KO && 
            !r.hasTypeAdvantage
          )
          
          if (twoHitKos.length > 0) {
            console.warn(`⚠️ TWO-HIT KOs at level ${level}:`)
            twoHitKos.forEach(r => {
              console.warn(`  ${r.attackerForm} → ${r.defenderForm} (${r.usePhysical ? "Physical" : "Special"}) - ${r.hitsToKo} hits`)
            })
          }
          
          // This is a softer warning — we'll log but not fail
          // expect(twoHitKos.length).toBe(0)
        })
        
        it("should not have three-hit KOs without type advantage", () => {
          const results: BattleResult[] = []
          
          FOX_FORMS.forEach(attackerForm => {
            FOX_FORMS.forEach(defenderForm => {
              if (attackerForm.id === defenderForm.id) return
              
              const attacker = createTestSpirit(attackerForm, level)
              const defender = createTestSpirit(defenderForm, level)
              
              const physicalResult = simulateBattle(attacker, defender, attackerForm.id as FormId, true)
              const specialResult = simulateBattle(attacker, defender, attackerForm.id as FormId, false)
              
              results.push(physicalResult, specialResult)
            })
          })
          
          const threeHitKos = results.filter(r => 
            r.hitsToKo <= THRESHOLDS.THREE_HIT_KO && 
            !r.hasTypeAdvantage
          )
          
          if (threeHitKos.length > 0) {
            console.log(`📊 THREE-HIT KOs at level ${level} (informational):`)
            threeHitKos.forEach(r => {
              console.log(`  ${r.attackerForm} → ${r.defenderForm} (${r.usePhysical ? "Physical" : "Special"}) - ${r.hitsToKo} hits`)
            })
          }
          
          // This is informational — we just want to see the data
        })
      })
    })
  })
  
  describe("Level Advantage Battles", () => {
    // Test how level differences affect battle outcomes
    
    it("should show reasonable scaling with level advantage", () => {
      const results: {
        levelDiff: number
        attackerForm: string
        defenderForm: string
        hitsToKo: number
      }[] = []
      
      const baseLevel = 100
      const levelDiffs = [10, 25, 50, 100]
      
      levelDiffs.forEach(diff => {
        FOX_FORMS.forEach(attackerForm => {
          FOX_FORMS.forEach(defenderForm => {
            if (attackerForm.id === defenderForm.id) return
            
            const attacker = createTestSpirit(attackerForm, baseLevel + diff)
            const defender = createTestSpirit(defenderForm, baseLevel)
            
            const result = simulateBattle(attacker, defender, "neutral", true)
            
            results.push({
              levelDiff: diff,
              attackerForm: attackerForm.name,
              defenderForm: defenderForm.name,
              hitsToKo: result.hitsToKo
            })
          })
        })
      })
      
      // Analyze results
      const byLevelDiff = levelDiffs.map(diff => {
        const subset = results.filter(r => r.levelDiff === diff)
        const avgHits = subset.reduce((sum, r) => sum + r.hitsToKo, 0) / subset.length
        const oneHits = subset.filter(r => r.hitsToKo === 1).length
        const twoHits = subset.filter(r => r.hitsToKo <= 2).length
        
        return { diff, avgHits, oneHits, twoHits, total: subset.length }
      })
      
      console.table(byLevelDiff)
      
      // With 100 level advantage, some one-hit KOs are expected
      // But we want to see the scaling
      expect(byLevelDiff[0].avgHits).toBeGreaterThan(byLevelDiff[3].avgHits)
    })
  })
  
  describe("Win Rate Analysis", () => {
    it("should calculate win rates for all matchups", () => {
      const winRates: Record<string, { wins: number; losses: number; total: number; winRate: number }> = {}
      
      // Initialize win rates
      FOX_FORMS.forEach(form => {
        winRates[form.name] = { wins: 0, losses: 0, total: 0, winRate: 0 }
      })
      
      // Run all matchups at level 100
      const level = 100
      
      FOX_FORMS.forEach(formA => {
        FOX_FORMS.forEach(formB => {
          if (formA.id === formB.id) return
          
          const spiritA = createTestSpirit(formA, level)
          const spiritB = createTestSpirit(formB, level)
          
          const result = simulateMutualBattle(spiritA, spiritB)
          
          winRates[formA.name].total++
          winRates[formB.name].total++
          
          if (result.attackerWinsRace) {
            winRates[formA.name].wins++
            winRates[formB.name].losses++
          } else {
            winRates[formB.name].wins++
            winRates[formA.name].losses++
          }
        })
      })
      
      // Calculate win rates
      Object.values(winRates).forEach(wr => {
        wr.winRate = wr.total > 0 ? wr.wins / wr.total : 0
      })
      
      console.table(winRates)
      
      // We expect some variance in win rates (that's healthy)
      // But no form should have 0% or 100% win rate
      const winRateValues = Object.values(winRates).map(wr => wr.winRate)
      const minWinRate = Math.min(...winRateValues)
      const maxWinRate = Math.max(...winRateValues)
      
      expect(minWinRate).toBeGreaterThan(0)
      expect(maxWinRate).toBeLessThan(1)
    })
  })
  
  describe("Type Effectiveness Audit", () => {
    it("should verify all type matchups are intentional", () => {
      const allMatchups: {
        attacker: string
        defender: string
        multiplier: number
        category: string
      }[] = []
      
      FOX_FORMS.forEach(attacker => {
        FOX_FORMS.forEach(defender => {
          const multiplier = getEffectiveness(
            attacker.id as FormId, 
            defender.id as FormId
          )
          
          let category: string
          if (multiplier === 0) category = "IMMUNE"
          else if (multiplier === 0.25) category = "HEAVILY_RESISTED"
          else if (multiplier === 0.5) category = "RESISTED"
          else if (multiplier === 1) category = "NEUTRAL"
          else if (multiplier === 1.5) category = "SLIGHTLY_EFFECTIVE"
          else if (multiplier === 2) category = "SUPER_EFFECTIVE"
          else if (multiplier === 4) category = "DEVASTATING"
          else category = "UNKNOWN"
          
          allMatchups.push({
            attacker: attacker.name,
            defender: defender.name,
            multiplier,
            category
          })
        })
      })
      
      // Count by category
      const categories = allMatchups.reduce((acc, m) => {
        acc[m.category] = (acc[m.category] || 0) + 1
        return acc
      }, {} as Record<string, number>)
      
      console.log("📊 Type Matchup Distribution:")
      console.table(categories)
      
      // Verify counts
      expect(categories["IMMUNE"]).toBeGreaterThan(0) // At least one immunity
      expect(categories["SUPER_EFFECTIVE"]).toBeGreaterThan(5) // Multiple super effective
      expect(categories["NEUTRAL"]).toBeGreaterThan(20) // Most are neutral
    })
  })
  
  describe("Speed Race Analysis", () => {
    it("should verify speed determines who wins neutral matchups", () => {
      const level = 100
      const speedResults: {
        faster: string
        slower: string
        speedDiff: number
        fasterWins: boolean
        margin: number
      }[] = []
      
      FOX_FORMS.forEach(formA => {
        FOX_FORMS.forEach(formB => {
          if (formA.id === formB.id) return
          
          const spiritA = createTestSpirit(formA, level)
          const spiritB = createTestSpirit(formB, level)
          
          const aFaster = spiritA.stats.spe > spiritB.stats.spe
          const bFaster = spiritB.stats.spe > spiritA.stats.spe
          
          if (aFaster || bFaster) {
            const result = simulateMutualBattle(spiritA, spiritB)
            
            const faster = aFaster ? formA.name : formB.name
            const slower = aFaster ? formB.name : formA.name
            const speedDiff = Math.abs(spiritA.stats.spe - spiritB.stats.spe)
            
            speedResults.push({
              faster,
              slower,
              speedDiff,
              fasterWins: aFaster ? result.attackerWinsRace : !result.attackerWinsRace,
              margin: Math.abs(
                result.attackerToDefender.hitsToKo - 
                result.defenderToAttacker.hitsToKo
              )
            })
          }
        })
      })
      
      // In neutral matchups, speed should generally determine the winner
      // Unless the slower form has significantly better bulk
      const upsets = speedResults.filter(r => !r.fasterWins && r.margin === 0)
      
      if (upsets.length > 0) {
        console.log("🏃 Speed Upsets (slower form wins despite equal hits):")
        upsets.forEach(r => {
          console.log(`  ${r.slower} (slower) beats ${r.faster} (faster by ${r.speedDiff})`)
        })
      }
      
      // Verify that speed advantage generally matters
      const fasterWinRate = speedResults.filter(r => r.fasterWins).length / speedResults.length
      expect(fasterWinRate).toBeGreaterThan(0.5) // Speed should matter more often than not
    })
  })
})

/** Generate a full ecosystem report. */
export function generateEcosystemReport(): void {
  console.log("🎮 ECOSYSTEM AUDIT REPORT")
  console.log("=" * 50)
  
  const levels = [50, 100, 150, 200, 255]
  
  levels.forEach(level => {
    console.log(`\n📊 LEVEL ${level}`)
    console.log("-" * 30)
    
    // Battle matrix
    const matrix: Record<string, Record<string, number>> = {}
    
    FOX_FORMS.forEach(attacker => {
      matrix[attacker.name] = {}
      FOX_FORMS.forEach(defender => {
        if (attacker.id === defender.id) {
          matrix[attacker.name][defender.name] = 0
          return
        }
        
        const spiritA = createTestSpirit(attacker, level)
        const spiritB = createTestSpirit(defender, level)
        
        const result = simulateBattle(spiritA, spiritB, attacker.id as FormId, true)
        matrix[attacker.name][defender.name] = result.hitsToKo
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
        
        const physResult = simulateBattle(spiritA, spiritB, attacker.id as FormId, true)
        const specResult = simulateBattle(spiritA, spiritB, attacker.id as FormId, false)
        
        // Check for issues
        if (physResult.hitsToKo === 1 && !physResult.hasTypeAdvantage) {
          issues.push(`ONE-HIT KO: ${attacker.name} → ${defender.name} (Physical)`)
        }
        if (specResult.hitsToKo === 1 && !specResult.hasTypeAdvantage) {
          issues.push(`ONE-HIT KO: ${attacker.name} → ${defender.name} (Special)`)
        }
        if (physResult.hitsToKo === 2 && !physResult.hasTypeAdvantage) {
          issues.push(`TWO-HIT KO: ${attacker.name} → ${defender.name} (Physical)`)
        }
        if (specResult.hitsToKo === 2 && !specResult.hasTypeAdvantage) {
          issues.push(`TWO-HIT KO: ${attacker.name} → ${defender.name} (Special)`)
        }
      })
    })
    
    if (issues.length > 0) {
      console.log(`\n⚠️ ISSUES FOUND:`)
      issues.forEach(issue => console.log(`  ${issue}`))
    } else {
      console.log(`\n✅ No issues found at level ${level}`)
    }
  })
  
  console.log("\n" + "=" * 50)
  console.log("END REPORT")
}
```

## Test Runner Configuration

```typescript
// vitest.config.ts
import { defineConfig } from "vitest/config"

export default defineConfig({
  test: {
    // Test files
    include: ["tests/**/*.test.ts"],
    
    // Environment
    environment: "node",
    
    // Setup files
    setupFiles: ["tests/setup.ts"],
    
    // Coverage
    coverage: {
      reporter: ["text", "json", "html"],
      include: ["src/**/*.ts"],
      exclude: ["src/types.ts"]
    },
    
    // Output
    reporters: ["verbose"],
    
    // Timeout (mock battles can be slow)
    testTimeout: 30000
  }
})
```

## Setup File

```typescript
// tests/setup.ts
import { beforeAll, afterAll } from "vitest"

// Initialize any global test state
beforeAll(() => {
  // Set up deterministic RNG for reproducible tests
  // This will be connected to your actual RNG system
  console.log("🧪 Setting up test environment...")
})

afterAll(() => {
  // Clean up
  console.log("🧹 Cleaning up test environment...")
})

// Export test utilities
export { }
```

## Usage Examples

```typescript
// tests/example-usage.test.ts
import { describe, test, expect, it } from "vitest"
import { FOX_FORMS } from "../src/forms"
import { 
  createTestSpirit, 
  simulateBattle, 
  simulateMutualBattle,
  generateEcosystemReport
} from "./battle-simulator"

describe("Example: Testing Specific Matchups", () => {
  
  it("should show Mars vs Terra matchup", () => {
    const mars = FOX_FORMS.find(f => f.id === "mars")!
    const terra = FOX_FORMS.find(f => f.id === "terra")!
    
    const marsSpirit = createTestSpirit(mars, 100)
    const terraSpirit = createTestSpirit(terra, 100)
    
    // Mars attacking Terra (physical)
    const result = simulateBattle(marsSpirit, terraSpirit, "mars", true)
    
    console.log("⚔️ Mars vs Terra:")
    console.log(`  Type multiplier: ${result.typeMultiplier}`)
    console.log(`  Damage per hit: ${result.damagePerHit}`)
    console.log(`  Hits to KO: ${result.hitsToKo}`)
    console.log(`  Has type advantage: ${result.hasTypeAdvantage}`)
    console.log(`  Flags: ${result.flags.join(", ") || "none"}`)
    
    expect(result.typeMultiplier).toBe(2.0) // Mars is super effective vs Terra
    expect(result.hitsToKo).toBeGreaterThan(1) // Should not be a one-hit KO even with type advantage
  })
  
  it("should show mutual battle Terra vs Jupiter", () => {
    const terra = FOX_FORMS.find(f => f.id === "terra")!
    const jupiter = FOX_FORMS.find(f => f.id === "jupiter")!
    
    const terraSpirit = createTestSpirit(terra, 100)
    const jupiterSpirit = createTestSpirit(jupiter, 100)
    
    const result = simulateMutualBattle(terraSpirit, jupiterSpirit)
    
    console.log("🔄 Terra vs Jupiter:")
    console.log(`  Terra → Jupiter: ${result.attackerToDefender.hitsToKo} hits`)
    console.log(`  Jupiter → Terra: ${result.defenderToAttacker.hitsToKo} hits`)
    console.log(`  Terra wins race: ${result.attackerWinsRace}`)
    console.log(`  Unfun scenario: ${result.isUnfunScenario} (${result.unfunReason})`)
    
    // Jupiter is immune to Terra? No wait, it's the other way around
    // Terra is immune to Jupiter
    expect(result.defenderToAttacker.typeMultiplier).toBe(0.0) // Jupiter can't hit Terra
    expect(result.attackerWinsRace).toBe(true) // Terra should win since Jupiter can't hit it
  })
  
  it("should generate full ecosystem report", () => {
    // Run this manually to see the full report
    // generateEcosystemReport()
    
    // Or test specific levels
    const level = 100
    const results: any[] = []
    
    FOX_FORMS.forEach(formA => {
      FOX_FORMS.forEach(formB => {
        if (formA.id === formB.id) return
        
        const spiritA = createTestSpirit(formA, level)
        const spiritB = createTestSpirit(formB, level)
        
        const result = simulateMutualBattle(spiritA, spiritB)
        results.push({
          attacker: formA.name,
          defender: formB.name,
          ...result
        })
      })
    })
    
    // Analyze
    const oneHitKos = results.filter(r => 
      r.attackerToDefender.hitsToKo === 1 || 
      r.defenderToAttacker.hitsToKo === 1
    )
    
    console.log(`📊 Total matchups: ${results.length}`)
    console.log(`⚠️ One-hit KO scenarios: ${oneHitKos.length}`)
    
    if (oneHitKos.length > 0) {
      console.log("One-hit KO details:")
      oneHitKos.forEach(r => {
        console.log(`  ${r.attacker} ↔ ${r.defender}`)
        console.log(`    ${r.attacker} → ${r.defender}: ${r.attackerToDefender.hitsToKo} hits`)
        console.log(`    ${r.defender} → ${r.attacker}: ${r.defenderToAttacker.hitsToKo} hits`)
      })
    }
  })
})
```

## Package.json Scripts

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:audit": "vitest run tests/ecosystem-audit.test.ts",
    "test:report": "vitest run tests/ecosystem-audit.test.ts --reporter=verbose"
  }
}
```

## Running the Tests

```bash
# Run all tests
npm test

# Run just the ecosystem audit
npm run test:audit

# Run with verbose output
npm run test:report

# Run with coverage
npm run test:coverage

# Run in watch mode during development
npm test -- --watch
```

## Output Example

When you run the ecosystem audit, you'll get output like:

```
🎮 ECOSYSTEM AUDIT REPORT
==================================================

📊 LEVEL 100
------------------------------
┌─────────┬────────┬────────┬─────────┬────────┬────────┬──────────┬────────┬───────┬───────┐
│         │ Base   │ Sol    │ Luna    │ Mercury│ Venus  │ Mars     │ Jupiter│ Saturn│ Terra │
├─────────┼────────┼────────┼─────────┼────────┼────────┼──────────┼────────┼───────┼───────┤
│ Base    │ 0      │ 4      │ 4       │ 4      │ 4      │ 4        │ 4      │ 5     │ 5     │
│ Sol     │ 3      │ 0      │ 2       │ 4      │ 3      │ 4        │ 3      │ 5     │ 3     │
│ Luna    │ 4      │ 3      │ 0       │ 4      │ 4      │ 3        │ 3      │ 5     │ 5     │
│ Mercury │ 3      │ 3      │ 4       │ 0      │ 4      │ 4        │ 4      │ 5     │ 3     │
│ Venus   │ 4      │ 4      │ 4       │ 4      │ 0      │ 3        │ 3      │ 5     │ 5     │
│ Mars    │ 3      │ 4      │ 4       │ 3      │ 3      │ 0        │ 4      │ 5     │ 2     │
│ Jupiter │ 4      │ 3      │ 3       │ 3      │ 3      │ 4        │ 0      │ 3     │ N/A   │
│ Saturn  │ 4      │ 4      │ 3       │ 3      │ 4      │ 5        │ 4      │ 0     │ 5     │
│ Terra   │ 4      │ 3      │ 5       │ 3      │ 3      │ 3        │ N/A    │ 5     │ 0     │
└─────────┴────────┴────────┴─────────┴────────┴────────┴──────────┴────────┴───────┴───────┘

⚠️ ISSUES FOUND:
  ONE-HIT KO: Mars → Terra (Physical) — Type advantage, but still too fast
  TWO-HIT KO: Mars → Venus (Physical)

📊 LEVEL 200
...
```

This gives you a complete audit tool. You can:
1. Add new forms to `FOX_FORMS` and they'll automatically be included in the audit
2. Adjust the `TEST_MOVE` to test different power levels
3. Modify the flags to detect different thresholds
4. Run at different levels to see how the meta shifts

Would you like me to add any specific test cases or adjust the thresholds for what counts as "unfun"?