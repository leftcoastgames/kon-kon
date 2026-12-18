# 🎮 Building a Rich Battle Ecosystem: Extending Your System

Your provisional system has excellent bones — the BST invariant, growth curves, weight/speed tradeoff, and trainer accuracy decay are all novel mechanics. Let's extend it with the subsystems that make Pokémon's ecosystem feel deep, while preparing for multi-species extensibility.

## 🏗️ Architecture Overview

```mermaid
flowchart TD
    subgraph Core["Core Battle Math"]
        DMG[Damage Formula]
        STAT[Stat Calculation]
        HP[HP Calculation]
        STG[Stage Multipliers]
    end
    
    subgraph Types["Type & Effectiveness"]
        TYPE[Type Chart]
        STAB[STAB Bonus]
        TER[Type Effectiveness]
    end
    
    subgraph Status["Status System"]
        SE[Status Effects]
        VOL[Volatile Effects]
        WEAT[Weather/Terrain]
    end
    
    subgraph Moves["Move System"]
        MOVE[Move Data]
        ELEC[Move Effects]
        PP[PP/Resource]
        PRI[Priority]
    end
    
    subgraph Trainer["Trainer System"]
        TA[Trainer Accuracy]
        TF[Trainer Form/Abilities]
        TI[Trainer Items]
    end
    
    subgraph Forms["Form System"]
        FORM[Form Management]
        TRANS[Transformation]
        MAST[Move Mastery]
    end
    
    DMG --> TYPE
    DMG --> STG
    STAT --> FORM
    MOVE --> ELEC
    MOVE --> PRI
    ELEC --> SE
    SE --> WEAT
```

## 1. 🎯 Type System & Effectiveness

Your system needs a type chart. With 9 fox forms, a 9×9 matrix works well:

```typescript
/**
 * The type chart — a 9×9 effectiveness matrix keyed by attacking form type.
 * Values are multipliers: 2.0 super effective, 0.5 not very effective, 0.25 double weak.
 * The chart is symmetric by design: sol beats terra, terra beats mercury, mercury beats sol.
 */
export const TYPE_CHART: Record<FormId, Partial<Record<FormId, number>>> = {
  base:    { mercury: 2.0, jupiter: 2.0 },
  sol:     { terra: 2.0, saturn: 0.5, venus: 0.5 },
  luna:    { sol: 2.0, jupiter: 0.5, mercury: 2.0 },
  mercury: { sol: 2.0, venus: 2.0, luna: 0.5 },
  venus:   { terra: 2.0, luna: 2.0, mars: 0.5 },
  mars:    { venus: 0.5, jupiter: 2.0, terra: 0.5 },
  jupiter: { luna: 2.0, saturn: 2.0, venus: 0.5 },
  saturn:  { mars: 2.0, jupiter: 0.5, sol: 2.0 },
  terra:   { mercury: 2.0, saturn: 2.0, mars: 0.5 }
}

/** STAB: 1.5x if move's type matches user's current form, 1.0 otherwise. */
export function stabMultiplier(moveType: FormId, currentForm: FormId): number {
  return moveType === currentForm ? 1.5 : 1.0
}

/** Type effectiveness: the product of attacker's move type vs defender's form type. */
export function typeEffectiveness(moveType: FormId, defenderForm: FormId): number {
  return TYPE_CHART[moveType]?.[defenderForm] ?? 1.0
}
```

<details>
<summary>📖 Type Chart Design Rationale</summary>

The 9 forms map to a rock-paper-scissors-lizard-Spock expanded system:
- **Elemental Cycle**: sol → terra → mercury → sol (fire beats earth beats metal)
- **Celestial Opposition**: luna ↔ sol, jupiter ↔ saturn
- **Physical vs. Special**: mars (physical) vs. venus (special)
- **Defensive Anchors**: base (neutral), saturn (defensive), terra (tank)

This creates strategic depth where no single form is optimal, and the 200 BST invariant ensures fairness across choices.
</details>

## 2. ⚔️ Enhanced Damage Formula

Extend your damage formula with type effectiveness, STAB, and critical hits:

```typescript
/**
 * The enhanced damage input — everything the battle math needs for one hit.
 * Extends the provisional input with type effectiveness, STAB, criticals, and weight.
 */
export type EnhancedDamageInput = DamageInput & {
  moveType: FormId
  attackerForm: FormId
  defenderForm: FormId
  criticalStage?: number
  isCritical?: boolean
  statusEffects?: StatusEffect[]
  weather?: WeatherType
  terrain?: TerrainType
}

/** Critical hit multipliers by generation-equivalent stage. */
const CRIT_MULTIPLIERS = [1.0, 1.5, 1.5, 2.0, 2.0, 2.0, 2.0]

/** The enhanced damage: provisional math + type/STAB/crit/status/weather/terrain. */
export function enhancedDamage(input: EnhancedDamageInput, die: Die): number {
  // Base calculation from provisional system
  const baseDamage = damage(input, die)
  
  // Type effectiveness
  const typeMult = typeEffectiveness(input.moveType, input.defenderForm)
  
  // STAB bonus
  const stabMult = stabMultiplier(input.moveType, input.attackerForm)
  
  // Critical hit (if not pre-determined, calculate)
  const critMult = input.isCritical 
    ? CRIT_MULTIPLIERS[Math.min(input.criticalStage ?? 0, 6)]
    : 1.0
  
  // Status effect modifiers (burn halves physical, etc.)
  const statusMult = calculateStatusMultiplier(input.statusEffects ?? [], input.moveType)
  
  // Weather modifier
  const weatherMult = calculateWeatherMultiplier(input.weather, input.moveType)
  
  // Terrain modifier
  const terrainMult = calculateTerrainMultiplier(input.terrain, input.moveType)
  
  // Combine all multipliers
  const totalMultiplier = typeMult * stabMult * critMult * statusMult * weatherMult * terrainMult
  
  return Math.floor(baseDamage * totalMultiplier)
}

/** Status effect damage multipliers — burn halves physical, nothing else affects damage directly. */
function calculateStatusMultiplier(effects: StatusEffect[], moveCategory: "physical" | "special"): number {
  const burnIndex = effects.findIndex(e => e.type === "burn")
  if (burnIndex !== -1 && moveCategory === "physical") {
    return 0.5
  }
  return 1.0
}

/** Weather damage multipliers — sun boosts fire-type moves 1.5x, rain boosts water-type 1.5x. */
function calculateWeatherMultiplier(weather: WeatherType, moveType: FormId): number {
  if (weather === "sun" && (moveType === "sol" || moveType === "mars")) return 1.5
  if (weather === "rain" && (moveType === "venus" || moveType === "luna")) return 1.5
  if (weather === "sandstorm" && moveType === "terra") return 1.5
  if (weather === "hail" && (moveType === "luna" || moveType === "saturn")) return 1.5
  return 1.0
}

/** Terrain damage multipliers — electric terrain boosts electric moves 1.3x, etc. */
function calculateTerrainMultiplier(terrain: TerrainType, moveType: FormId): number {
  if (terrain === "electric" && moveType === "mercury") return 1.3
  if (terrain === "grassy" && (moveType === "venus" || moveType === "terra")) return 1.3
  if (terrain === "misty" && moveType === "luna") return 1.3
  if (terrain === "psychic" && (moveType === "sol" || moveType === "luna")) return 1.3
  return 1.0
}
```

## 3. 🎲 Critical Hit System

A stage-based critical hit system like Pokémon's, but adapted to your 0-255 stat range:

```typescript
/**
 * Critical hit stages — 0 to +5, each stage increasing the crit chance.
 * Base chance is 1/16 (6.25%), +1 is 1/8 (12.5%), up to +5 which is 1/2 (50%).
 */
export type CriticalStages = 0 | 1 | 2 | 3 | 4 | 5

const CRIT_CHANCES: Record<CriticalStages, number> = {
  0: 1/16,
  1: 1/8,
  2: 1/4,
  3: 1/3,
  4: 1/2,
  5: 1/2 // Max stage, capped at 50%
}

/** Calculate critical hit chance given stage and any bonuses from moves/abilities. */
export function criticalHitChance(stage: CriticalStages, bonus: number = 0): number {
  const baseChance = CRIT_CHANCES[stage]
  return Math.min(0.5, baseChance + bonus)
}

/** Roll for a critical hit — returns true if the hit is critical. */
export function rollCriticalHit(stage: CriticalStages, die: Die, bonus: number = 0): boolean {
  const chance = criticalHitChance(stage, bonus)
  const roll = die(1, 1000) / 1000 // 0.001 precision
  return roll <= chance
}
```

## 4. 🧪 Status Effect System

A comprehensive status effect system with types, durations, and effects:

```typescript
/**
 * Status effect types — the seven major status conditions from Pokémon, adapted to the fox forms.
 */
export type StatusEffectType = 
  | "burn"      // 1/8 HP per turn, halves physical damage
  | "poison"    // 1/8 HP per turn (1/16 for badly poisoned)
  | "paralysis" // 25% chance to not move, speed reduced 75%
  | "sleep"     // Cannot move for 1-3 turns
  | "freeze"    // Cannot move, 20% chance to thaw
  | "confusion" // 33% chance to hurt self
  | "infatuation" // 50% chance to not move against opposite form

/** One status effect instance — type, duration, and source. */
export type StatusEffect = {
  type: StatusEffectType
  turnsRemaining: number
  source: string // Move or ability that caused it
  severity?: number // For poison: 1 = normal, 2 = badly
}

/** Volatile battle effects — temporary, cleared on switch/form change. */
export type VolatileEffect = {
  type: "flinch" | "protect" | "substitute" | "leech-seed" | "focus-energy" | "charge"
  turnsRemaining: number
  data?: Record<string, number | string>
}

/** Apply status effect damage at end of turn. */
export function statusDamage(hp: number, effect: StatusEffect): number {
  switch (effect.type) {
    case "burn":
    case "poison": {
      const denominator = effect.severity === 2 ? 16 : 8
      return Math.max(1, Math.floor(hp / denominator))
    }
    default:
      return 0
  }
}

/** Calculate paralysis speed modifier. */
export function paralysisSpeedModifier(spe: number): number {
  return Math.floor(spe * 0.25)
}

/** Check if a status effect allows the Pokémon to act this turn. */
export function canActWithStatus(effect: StatusEffect, die: Die): boolean {
  switch (effect.type) {
    case "paralysis":
      return die(1, 100) > 25 // 75% chance to act
    case "sleep":
      return effect.turnsRemaining === 0
    case "freeze":
      return die(1, 100) <= 20 // 20% chance to thaw
    case "confusion":
      return die(1, 100) > 33 // 67% chance to act correctly
    default:
      return true
  }
}
```

## 5. 🌦️ Weather & Terrain System

Environmental effects that persist across turns:

```typescript
/**
 * Weather types — persist for 5 turns (or 8 with certain items/abilities).
 */
export type WeatherType = "sun" | "rain" | "sandstorm" | "hail" | null

/**
 * Terrain types — persist for 5 turns, affect damage and certain move effects.
 */
export type TerrainType = "electric" | "grassy" | "misty" | "psychic" | null

/** Weather state — type and remaining turns. */
export type WeatherState = {
  type: WeatherType
  turnsRemaining: number
}

/** Terrain state — type and remaining turns. */
export type TerrainState = {
  type: TerrainType
  turnsRemaining: number
}

/** Apply end-of-turn weather damage (sandstorm/hail). */
export function weatherDamage(hp: number, weather: WeatherState, formId: FormId): number {
  if (weather.type === "sandstorm" && formId !== "terra" && formId !== "sol" && formId !== "saturn") {
    return Math.max(1, Math.floor(hp / 16))
  }
  if (weather.type === "hail" && formId !== "luna" && formId !== "terra" && formId !== "saturn") {
    return Math.max(1, Math.floor(hp / 16))
  }
  return 0
}

/** Update weather at end of turn. */
export function updateWeather(weather: WeatherState): WeatherState {
  if (weather.type === null) return weather
  if (weather.turnsRemaining <= 1) return { type: null, turnsRemaining: 0 }
  return { ...weather, turnsRemaining: weather.turnsRemaining - 1 }
}
```

## 6. 📊 Move System Extension

Extend your move system with effects, priority, and PP:

```typescript
/**
 * Move categories — physical, special, or status (non-damaging).
 */
export type MoveCategory = "physical" | "special" | "status"

/**
 * Move effects — what a move does besides damage.
 * A move can have multiple effects, applied in sequence.
 */
export type MoveEffect = 
  | { type: "stat-stage", stat: StatKey | "accuracy" | "evasion" | "critical", stages: number, target: "self" | "opponent", chance?: number }
  | { type: "status", status: StatusEffectType, target: "opponent", chance: number, turns?: number }
  | { type: "heal", amount: number | "half-max" | "half-damage-dealt" }
  | { type: "recoil", fraction: number } // Fraction of damage dealt as recoil
  | { type: "flinch", chance: number }
  | { type: "multi-hit", minHits: number, maxHits: number }
  | { type: "drain", fraction: number } // Heal fraction of damage dealt
  | { type: "protect" } // Blocks moves this turn
  | { type: "weather", weather: WeatherType }
  | { type: "terrain", terrain: TerrainType }
  | { type: "switch-form", formId: FormId } // For form-specific moves
  | { type: "custom", handler: string } // Reference to custom effect handler

/** One complete move — all data needed for battle execution. */
export type Move = {
  id: string
  name: string
  type: FormId // Which form's "type" this move counts as
  category: MoveCategory
  power: number // 0 for status moves
  accuracy: number // 0-100, 0 = never miss
  penetration: number // 0-1, fraction of defense to ignore
  weight: number // Reduces speed
  priority: number // Default 0
  pp: number // Power points
  maxPp: number
  effects?: MoveEffect[]
  contact: boolean // Contact moves can trigger certain abilities
  sound: boolean // Sound moves bypass Substitute
  description: string
}

/** PP cost tracking. */
export type MoveSlot = {
  move: Move
  currentPp: number
  maxPp: number
}
```

## 7. 👤 Trainer System with Accuracy Decay

Implement the trainer's support actions with diminishing accuracy:

```typescript
/**
 * Trainer action types — support, utility, or transformation.
 */
export type TrainerActionType = 
  | "heal"           // Restore HP
  | "cure-status"    // Remove status effect
  | "stat-boost"     // Boost a stat stage
  | "protect"        // Grant protection
  | "transform"      // Switch form
  | "item"           // Use an item
  | "buff"           // Grant a temporary buff

/** One trainer action — what it does, its cost, and its accuracy decay. */
export type TrainerAction = {
  id: string
  name: string
  type: TrainerActionType
  power?: number // For heals/boosts
  stat?: StatKey | "accuracy" | "evasion"
  weight: number // Reduces trainer speed
  baseAccuracy: number // Starting accuracy 0-100
  accuracyDecay: number // Accuracy lost per use
  maxUses?: number // Maximum uses per battle
  cooldown?: number // Turns between uses
  description: string
}

/** Trainer state — accuracy tracking per action and current weight. */
export type TrainerState = {
  speed: number // Base 200
  actionHistory: Record<string, number> // Action id -> times used
  totalWeight: number
}

/** Calculate current accuracy for a trainer action. */
export function trainerActionAccuracy(
  action: TrainerAction,
  state: TrainerState
): number {
  const timesUsed = state.actionHistory[action.id] ?? 0
  const accuracy = action.baseAccuracy - (timesUsed * action.accuracyDecay)
  
  // Check if max uses reached
  if (action.maxUses && timesUsed >= action.maxUses) {
    return 0
  }
  
  return Math.max(0, Math.min(100, accuracy))
}

/** Calculate trainer speed given current action weight. */
export function trainerSpeed(baseSpeed: number, totalWeight: number): number {
  return Math.max(1, baseSpeed - totalWeight)
}

/** Use a trainer action — update history and check accuracy. */
export function useTrainerAction(
  action: TrainerAction,
  state: TrainerState,
  die: Die
): { success: boolean; newAccuracy: number } {
  const currentAccuracy = trainerActionAccuracy(action, state)
  
  // Roll for success
  const roll = die(1, 100)
  const success = roll <= currentAccuracy
  
  // Update history regardless of success (attempted uses count)
  const timesUsed = (state.actionHistory[action.id] ?? 0) + 1
  state.actionHistory[action.id] = timesUsed
  
  return {
    success,
    newAccuracy: trainerActionAccuracy(action, { ...state, actionHistory: state.actionHistory })
  }
}
```

## 8. 🔄 Form Transformation System

```typescript
/**
 * Form transformation rules — when and how the fox can change forms.
 */
export type TransformationRules = {
  cost: number // PP or resource cost
  cooldown: number // Turns between transformations
  allowedForms: FormId[] // Which forms this spirit can access
  requiresTrainerAction: boolean // Must be done on trainer's turn
}

/** Form mastery state — XP and learned moves per form. */
export type FormMastery = {
  formId: FormId
  xp: number
  level: number
  knownMoves: MoveSlot[]
  masteredMoves: string[] // IDs of moves at max mastery
}

/** Calculate form mastery level from XP. */
export function formMasteryLevel(xp: number): number {
  // Simple: 100 XP per level, max 255
  return Math.min(255, Math.floor(xp / 100))
}

/** XP required to reach a form mastery level. */
export function formMasteryXpForLevel(level: number): number {
  return level * 100
}

/** Check if a move can be learned at current mastery level. */
export function canLearnMove(mastery: FormMastery, move: Move): boolean {
  const requiredMastery = move.pp * 10 // Simple: higher PP moves require higher mastery
  return mastery.level >= requiredMastery
}
```

## 9. 🎒 Item System

```typescript
/**
 * Item types — held, consumable, or trainer-use.
 */
export type ItemType = "held" | "consumable" | "key-item"

/** One item — effect and usage restrictions. */
export type Item = {
  id: string
  name: string
  type: ItemType
  description: string
  effect: ItemEffect
}

export type ItemEffect = 
  | { type: "stat-boost", stat: StatKey, multiplier: number } // Choice Band: 1.5x
  | { type: "type-boost", formType: FormId, multiplier: number } // Type-enhancing items
  | { type: "accuracy-boost", multiplier: number } // Wide Lens: 1.1x
  | { type: "critical-boost", stages: number } // Scope Lens: +1
  | { type: "heal", amount: number | "half-max" } // Potion, Super Potion
  | { type: "cure-status", statuses: StatusEffectType[] } // Antidote, etc.
  | { type: "restore-pp", amount: number } // Ether, Max Ether
  | { type: "weather-duration", turns: number } // Damp Rock: 8 turns
  | { type: "priority", priority: number } // Quick Claw
  | { type: "transformation", formId: FormId } // Evolution stones
```

## 10. 🎯 Priority & Speed Calculation

```typescript
/**
 * Calculate effective speed — base speed, weight penalty, paralysis, priority.
 */
export function effectiveSpeed(
  baseSpe: number,
  moveWeight: number,
  statusEffects: StatusEffect[],
  priority: number = 0
): number {
  let speed = baseSpe - moveWeight
  
  // Paralysis reduces speed by 75%
  if (statusEffects.some(e => e.type === "paralysis")) {
    speed = Math.floor(speed * 0.25)
  }
  
  // Priority doesn't affect speed but determines turn order
  // This is used in the battle loop to determine who goes first
  
  return Math.max(1, speed)
}

/** Determine turn order — priority first, then speed. */
export function determineTurnOrder(
  playerSpeed: number,
  playerPriority: number,
  opponentSpeed: number,
  opponentPriority: number
): "player" | "opponent" | "tie" {
  // Higher priority goes first
  if (playerPriority > opponentPriority) return "player"
  if (opponentPriority > playerPriority) return "opponent"
  
  // Same priority: higher speed goes first
  if (playerSpeed > opponentSpeed) return "player"
  if (opponentSpeed > playerSpeed) return "opponent"
  
  // Tie: 50/50 (or speed tiebreak)
  return "tie"
}
```

## 11. 🏗️ Extensible Species System

Design for multiple species beyond the fox:

```typescript
/**
 * Species definition — everything needed to add a new creature type.
 */
export type Species = {
  id: string
  name: string
  category: string
  forms: Form[]
  growthCurve: GrowthCurve
  learnsets: Record<FormId, { level: number; moveId: string }[]>
  abilities: string[] // Ability IDs
  eggGroups?: string[]
  genderRatio?: number
  baseXpYield: number
  captureRate: number
  baseHappiness: number
}

/** The registry — all species in the game. */
export const SPECIES_REGISTRY: Record<string, Species> = {
  fox: {
    id: "fox",
    name: "Fox",
    category: "Nine-Tailed",
    forms: FOX_FORMS,
    growthCurve: FOX_CURVE,
    learnsets: {}, // To be filled with move data
    abilities: ["adaptability", "early-bird"],
    baseXpYield: 62,
    captureRate: 45,
    baseHappiness: 70
  }
}
```

## 12. 🎲 Unified Battle Engine

```typescript
/**
 * The battle engine — orchestrates all systems into a coherent battle flow.
 */
export type BattleState = {
  turn: number
  playerSpirit: BattleSpirit
  opponentSpirit: BattleSpirit
  playerTrainer: TrainerState
  opponentTrainer: TrainerState
  weather: WeatherState
  terrain: TerrainState
  log: BattleLogEntry[]
}

export type BattleSpirit = {
  speciesId: string
  currentForm: FormId
  level: number
  currentHp: number
  maxHp: number
  stats: Record<StatKey, number>
  moveSlots: MoveSlot[]
  statusEffects: StatusEffect[]
  volatileEffects: VolatileEffect[]
  heldItem?: Item
  formMasteries: Record<FormId, FormMastery>
}

/** Execute one turn of battle. */
export function executeTurn(
  state: BattleState,
  playerAction: BattleAction,
  opponentAction: BattleAction,
  die: Die
): BattleState {
  // 1. Determine turn order
  // 2. Execute actions in order
  // 3. Apply end-of-turn effects
  // 4. Check for fainting
  // 5. Return new state
  
  return state // Simplified for now
}
```

## 📋 Implementation Priority

```mermaid
timeline
    title Implementation Roadmap
    Phase 1 : Core Extensions
        : Type System & STAB
        : Enhanced Damage Formula
        : Critical Hits
    Phase 2 : Battle Depth  
        : Status Effects
        : Weather/Terrain
        : Move Effects
    Phase 3 : Trainer & Forms
        : Trainer Accuracy Decay
        : Form Transformation
        : Move Mastery
    Phase 4 : Content Systems
        : Items & Held Items
        : Abilities
        : Multiple Species
```

## 🎯 Next Steps

1. **Start with the type chart and enhanced damage formula** — these immediately add strategic depth
2. **Add status effects next** — they're the most impactful for battle variety
3. **Implement trainer accuracy decay** — your unique anti-spam mechanic
4. **Build the form transformation system** — core to your game's identity
5. **Add move effects and priority** — makes each move feel unique
6. **Create the item system** — adds build variety
7. **Design for multiple species** — ensures long-term extensibility

Your provisional system is well-designed — the weight mechanic, BST invariant, and trainer accuracy decay are genuinely novel. With these additions, you'll have a battle ecosystem that rivals Pokémon's depth while maintaining your unique identity.

Would you like me to dive deeper into any specific system, or start writing the complete TypeScript implementations for particular subsystems?