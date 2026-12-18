# 🌟 Updated System Files with Rulings Applied

Let me implement all your rulings into cohesive, extensible TypeScript modules.

## 1. 🎯 Enhanced Type Chart with Strategic Depth

```typescript
/**
 * The celestial type chart — a 9×9 effectiveness matrix with offensive/defensive texture.
 * 
 * Design Philosophy:
 * - Offensive forms (Mars, Jupiter, Mercury) have many super-effective matchups but are fragile
 * - Defensive forms (Terra, Saturn, Venus) resist many types but have fewer offensive options
 * - Balanced forms (Base, Sol, Luna) sit in the middle with moderate matchups
 * - Immunities exist to create hard counters and strategic depth
 * - Every form has a purpose; none are strictly better than others
 * 
 * Effectiveness Values:
 * - 4.0: Double super effective (devastating weakness)
 * - 2.0: Super effective
 * - 1.0: Neutral
 * - 0.5: Not very effective
 * - 0.25: Double resisted
 * - 0.0: Immune (no effect)
 */
export type EffectivenessValue = 0 | 0.25 | 0.5 | 1 | 2 | 4

export const TYPE_CHART: Record<FormId, Partial<Record<FormId, EffectivenessValue>>> = {
  // BASE: The adaptable neutral — flexible but unspectacular
  base: {
    mercury: 2.0,  // Adaptable strategies outmaneuver rigid metal
    jupiter: 0.5   // Neutrality resists psychic manipulation
  },

  // SOL: The radiant aggressor — strong offense, moderate defense
  sol: {
    luna: 2.0,     // Sunlight evaporates moonlight's water
    venus: 2.0,    // Scorching heat withers nature
    terra: 2.0,    // Sun scorches the earth
    sol: 0.5,      // Fire resists fire
    mars: 0.5,     // Fire resists war's heat
    mercury: 0.5   // Solar radiation degrades metal
  },

  // LUNA: The tidal manipulator — strong defense, utility offense
  luna: {
    sol: 2.0,      // The moon eclipses the sun
    mars: 2.0,     // Water quenches fire
    terra: 0.5,    // Earth absorbs water
    venus: 0.5,    // Plants drink water but resist tidal forces
    luna: 0.5      // Water resists water
  },

  // MERCURY: The swift metal — extreme speed, fragile
  mercury: {
    terra: 2.0,    // Metal pierces earth
    venus: 2.0,    // Blades cut through plants
    saturn: 0.5,   // Restriction contains liquid metal
    sol: 0.5,      // Heat softens metal
    mercury: 0.5   // Metal resists metal
  },

  // VENUS: The natural defender — excellent bulk, weak offense
  venus: {
    terra: 2.0,    // Roots break through earth
    mars: 0.5,     // Love tames war
    venus: 0.5,    // Nature resists nature
    sol: 0.25,     // Plants are doubly scorched by sun
    luna: 0.5      // Plants drink water (but resist)
  },

  // MARS: The relentless warrior — extreme offense, glass cannon
  mars: {
    mercury: 2.0,  // Fire melts metal
    venus: 2.0,    // War destroys nature
    terra: 0.5,    // Earth smothers fire
    luna: 0.5,     // Water quenches fire
    sol: 0.5,      // Fire resists fire
    mars: 0.5      // War understands war
  },

  // JUPITER: The storm lord — powerful but vulnerable to grounding
  jupiter: {
    sol: 2.0,      // Lightning blinds the radiant
    luna: 2.0,     // Thunder disrupts the tides
    venus: 2.0,    // Lightning strikes from above nature
    terra: 0.0,    // IMMUNE: Earth grounds electricity
    saturn: 0.5,   // Restriction contains the storm
    jupiter: 0.5   // Thunder resists thunder
  },

  // SATURN: The patient restrainer — supreme defense, weak offense
  saturn: {
    mercury: 2.0,  // Restriction solidifies liquid metal
    jupiter: 2.0,  // Rings bind the storm
    luna: 0.5,     // Tides erode rings over time
    sol: 0.5,      // Sunlight disperses rings
    saturn: 0.5    // Restriction resists restriction
  },

  // TERRA: The immovable foundation — ultimate defense, slow
  terra: {
    mercury: 2.0,  // Earth corrodes metal over time
    venus: 0.5,    // Roots grow through earth
    mars: 2.0,     // Earth smothers fire
    jupiter: 0.0,  // IMMUNE: Earth is unaffected by electricity
    sol: 0.5,      // Earth absorbs and grounds solar energy
    terra: 0.5     // Earth resists earth
  }
}

/** Count offensive/defensive properties for balance analysis. */
export function analyzeTypeChart() {
  const analysis: Record<FormId, { offensive: number; defensive: number; immunities: number }> = {
    base: { offensive: 0, defensive: 0, immunities: 0 },
    sol: { offensive: 0, defensive: 0, immunities: 0 },
    luna: { offensive: 0, defensive: 0, immunities: 0 },
    mercury: { offensive: 0, defensive: 0, immunities: 0 },
    venus: { offensive: 0, defensive: 0, immunities: 0 },
    mars: { offensive: 0, defensive: 0, immunities: 0 },
    jupiter: { offensive: 0, defensive: 0, immunities: 0 },
    saturn: { offensive: 0, defensive: 0, immunities: 0 },
    terra: { offensive: 0, defensive: 0, immunities: 0 }
  }

  for (const [attacker, matchups] of Object.entries(TYPE_CHART)) {
    for (const [defender, effectiveness] of Object.entries(matchups)) {
      const att = attacker as FormId
      const def = defender as FormId
      
      if (effectiveness === 0) {
        analysis[att].immunities++
      }
      if (effectiveness >= 2) {
        analysis[att].offensive++
      }
      if (effectiveness !== undefined && effectiveness < 1 && effectiveness > 0) {
        analysis[def].defensive++
      }
    }
  }

  return analysis
}
```

## 2. 🌙 Celestial Weather System

```typescript
/**
 * The celestial weather system — astronomical phenomena that empower or hinder forms.
 * 
 * Metaphor: Not simple "weather" but celestial events that affect the battlefield's energies.
 * Each weather corresponds to an astronomical event tied to a form's planetary alignment.
 * 
 * Weather Persistence: 5 turns base, 8 with specific items/abilities.
 */
export type CelestialWeather =
  | "full-moon"      // Luna empowered
  | "new-moon"       // Luna weakened, others boosted
  | "solar-flare"    // Sol empowered, Luna weakened
  | "solar-eclipse"  // Sol weakened, Luna empowered
  | "mercury-retrograde" // Mercury empowered but unpredictable
  | "venus-transit"  // Venus empowered
  | "mars-opposition" // Mars empowered, all defenses weakened
  | "jupiter-storm"  // Jupiter empowered, accuracy reduced globally
  | "saturn-rings"   // Saturn empowered, speed reduced globally
  | "meteor-shower"  // Terra empowered, all damage boosted
  | "comet-pass"     // Neutral, boosts all forms slightly
  | null             // No celestial weather

/** Weather state with persistence tracking. */
export type WeatherState = {
  type: CelestialWeather
  turnsRemaining: number
}

/** Weather modifiers — damage multipliers and stat adjustments. */
export type WeatherModifier = {
  damageMult?: number // Multiplier for damage dealt by the aligned form
  defenseMult?: number // Multiplier for defense of the aligned form
  accuracyMod?: number // Flat accuracy modifier for all moves
  speedMod?: number // Flat speed modifier for all spirits
  priorityMod?: number // Priority adjustment
}

/** Get weather modifiers for a specific form. */
export function getWeatherModifier(
  weather: CelestialWeather,
  formId: FormId
): WeatherModifier {
  switch (weather) {
    case "full-moon":
      return formId === "luna" 
        ? { damageMult: 1.5, defenseMult: 1.25 }
        : {}
    
    case "new-moon":
      return formId === "luna"
        ? { damageMult: 0.5 }
        : { damageMult: 1.2 } // Others empowered by darkness
    
    case "solar-flare":
      return formId === "sol"
        ? { damageMult: 1.5, accuracyMod: 10 }
        : formId === "luna"
          ? { damageMult: 0.5, defenseMult: 0.75 }
          : {}
    
    case "solar-eclipse":
      return formId === "luna"
        ? { damageMult: 1.5 }
        : formId === "sol"
          ? { damageMult: 0.5, accuracyMod: -10 }
          : {}
    
    case "mercury-retrograde":
      return formId === "mercury"
        ? { damageMult: 1.4, speedMod: 20, accuracyMod: -15 } // Powerful but erratic
        : {}
    
    case "venus-transit":
      return formId === "venus"
        ? { defenseMult: 1.5, damageMult: 1.2 }
        : {}
    
    case "mars-opposition":
      return formId === "mars"
        ? { damageMult: 1.5 }
        : { defenseMult: 0.85 } // All others weakened defensively
    
    case "jupiter-storm":
      return formId === "jupiter"
        ? { damageMult: 1.5 }
        : { accuracyMod: -10 } // Global accuracy reduction
    
    case "saturn-rings":
      return formId === "saturn"
        ? { defenseMult: 1.5, damageMult: 1.2 }
        : { speedMod: -15 } // Global speed reduction
    
    case "meteor-shower":
      return formId === "terra"
        ? { damageMult: 1.4, defenseMult: 1.3 }
        : { damageMult: 1.1 } // All damage slightly boosted
    
    case "comet-pass":
      return { damageMult: 1.15, defenseMult: 1.05 } // Universal slight boost
    
    default:
      return {}
  }
}

/** Weather progression — some weathers can transition to others. */
export const WEATHER_TRANSITIONS: Partial<Record<CelestialWeather, CelestialWeather[]>> = {
  "full-moon": ["new-moon", "solar-eclipse"],
  "new-moon": ["full-moon", "comet-pass"],
  "solar-flare": ["solar-eclipse", "comet-pass"],
  "solar-eclipse": ["full-moon", "solar-flare"],
  "mercury-retrograde": ["comet-pass", "jupiter-storm"],
  "mars-opposition": ["saturn-rings", "meteor-shower"],
  "jupiter-storm": ["saturn-rings", "comet-pass"],
  "meteor-shower": ["comet-pass", null]
}

/** Update weather at end of turn. */
export function updateWeather(weather: WeatherState): WeatherState {
  if (weather.type === null) return weather
  
  if (weather.turnsRemaining <= 1) {
    // Check for transition or end
    const transitions = WEATHER_TRANSITIONS[weather.type]
    if (transitions && transitions.length > 0) {
      // For now, just end the weather (transitions handled by moves)
      return { type: null, turnsRemaining: 0 }
    }
    return { type: null, turnsRemaining: 0 }
  }
  
  return { ...weather, turnsRemaining: weather.turnsRemaining - 1 }
}
```

## 3. mood Mood-Based Terrain System

```typescript
/**
 * The mood terrain system — emotional states that settle over the battlefield.
 * 
 * Metaphor: Instead of physical terrain, the battlefield is affected by "moods" 
 * that represent emotional/psychological states aligned with each form's nature.
 * 
 * Moods affect damage, status resistance, and move properties.
 * Duration: 5 turns base, 8 with specific items.
 */
export type MoodTerrain =
  | "aggressive"    // Mars-aligned: boosts physical damage, lowers defense
  | "serene"        // Venus-aligned: boosts healing, resists curses
  | "melancholic"   // Luna-aligned: boosts special damage, lowers speed
  | "focused"       // Mercury-aligned: boosts accuracy, criticals
  | "radiant"       // Sol-aligned: boosts all damage, vulnerability
  | "tempestuous"   // Jupiter-aligned: boosts priority moves, chaos
  | "restrictive"   // Saturn-aligned: boosts defense, lowers speed
  | "grounded"      // Terra-aligned: boosts defense, immune to certain effects
  | "ethereal"      // Base-aligned: boosts status moves, mystery
  | null            // No mood terrain

/** Terrain state with persistence tracking. */
export type TerrainState = {
  type: MoodTerrain
  turnsRemaining: number
}

/** Terrain modifiers — affect damage, stats, and move properties. */
export type TerrainModifier = {
  damageMult?: Partial<Record<"physical" | "special" | "status", number>>
  defenseMult?: number
  speedMod?: number
  accuracyMod?: number
  criticalMod?: number
  curseResistance?: number // 0-1, fraction of curse chance to ignore
  priorityMod?: number
  healingMult?: number
}

/** Get terrain modifiers for a specific form. */
export function getTerrainModifier(
  terrain: MoodTerrain,
  formId: FormId
): TerrainModifier {
  // Base modifier applies to all forms
  let base: TerrainModifier = {}
  
  // Form-specific bonuses
  const formBonus: Partial<Record<FormId, TerrainModifier>> = {
    mars: { damageMult: { physical: 1.15 } },
    venus: { healingMult: 1.2 },
    luna: { damageMult: { special: 1.15 } },
    mercury: { accuracyMod: 10, criticalMod: 1 },
    sol: { damageMult: { physical: 1.1, special: 1.1 } },
    jupiter: { priorityMod: 1 },
    saturn: { defenseMult: 1.15 },
    terra: { defenseMult: 1.2, curseResistance: 0.25 },
    base: { damageMult: { status: 1.2 } }
  }

  switch (terrain) {
    case "aggressive":
      base = {
        damageMult: { physical: 1.3 },
        defenseMult: 0.9,
        curseResistance: -0.1 // More susceptible to curses
      }
      return { ...base, ...(formBonus[formId] ?? {}) }
    
    case "serene":
      base = {
        healingMult: 1.3,
        curseResistance: 0.2,
        damageMult: { physical: 0.9, special: 0.9 }
      }
      return { ...base, ...(formBonus[formId] ?? {}) }
    
    case "melancholic":
      base = {
        damageMult: { special: 1.3 },
        speedMod: -10,
        accuracyMod: -5
      }
      return { ...base, ...(formBonus[formId] ?? {}) }
    
    case "focused":
      base = {
        accuracyMod: 15,
        criticalMod: 2,
        damageMult: { status: 0.85 }
      }
      return { ...base, ...(formBonus[formId] ?? {}) }
    
    case "radiant":
      base = {
        damageMult: { physical: 1.2, special: 1.2 },
        defenseMult: 0.85,
        curseResistance: -0.15
      }
      return { ...base, ...(formBonus[formId] ?? {}) }
    
    case "tempestuous":
      base = {
        priorityMod: 1,
        damageMult: { physical: 1.15, special: 1.15 },
        accuracyMod: -10,
        speedMod: 10
      }
      return { ...base, ...(formBonus[formId] ?? {}) }
    
    case "restrictive":
      base = {
        defenseMult: 1.25,
        speedMod: -15,
        priorityMod: -1,
        damageMult: { physical: 0.85, special: 0.85 }
      }
      return { ...base, ...(formBonus[formId] ?? {}) }
    
    case "grounded":
      base = {
        defenseMult: 1.3,
        curseResistance: 0.3,
        damageMult: { status: 0.8 },
        speedMod: -5
      }
      return { ...base, ...(formBonus[formId] ?? {}) }
    
    case "ethereal":
      base = {
        damageMult: { status: 1.25 },
        curseResistance: 0.15,
        healingMult: 1.1
      }
      return { ...base, ...(formBonus[formId] ?? {}) }
    
    default:
      return formBonus[formId] ?? {}
  }
}

/** Update terrain at end of turn. */
export function updateTerrain(terrain: TerrainState): TerrainState {
  if (terrain.type === null) return terrain
  
  if (terrain.turnsRemaining <= 1) {
    return { type: null, turnsRemaining: 0 }
  }
  
  return { ...terrain, turnsRemaining: terrain.turnsRemaining - 1 }
}
```

## 4. 🧙‍♀️ Curse System (Status Effects)

```typescript
/**
 * The curse system — Wiccan/witchcraft-inspired status effects.
 * 
 * Metaphor: Instead of clinical status effects (burn, poison), spirits can be "cursed"
 * with various afflictions drawn from witchcraft, astrology, and folklore.
 * 
 * Curse Categories:
 * - Hexes: Damage over time
 * - Bindings: Restrict movement or actions
 * - Enfeeblements: Degrade stats over time
 * - Corruptions: Twist the spirit's own power against it
 */
export type CurseType =
  // Hexes (Damage over time)
  | "hex"              // 1/8 max HP per turn (basic hex)
  | "blight"           // 1/16 max HP per turn, but stacks (worsens over time)
  | "wither"           // 1/8 max HP per turn, halves physical damage (like burn)
  
  // Bindings (Movement/Action restrictions)
  | "binding"          // 25% chance to not move (like paralysis)
  | "petrification"    // Cannot move, 20% chance to recover (like freeze)
  | "slumber"          // Cannot move for 1-3 turns (like sleep)
  | "silence"          // Cannot use highest-power move
  
  // Enfeeblements (Stat degradation)
  | "weakness"         // Attack and Special Attack drop by 1/16 each turn
  | "decay"            // Defense and Special Defense drop by 1/16 each turn
  | "torpor"           // Speed drops by 1/16 each turn
  
  // Corruptions (Power twisted)
  | "frenzy"           // 33% chance to attack self (like confusion)
  | "corruption"       // Opponent heals 1/4 of damage you deal
  | "mirror-curse"     // 50% of damage dealt is reflected back
  | "inversion"        // Healing effects damage instead
  
  // Special (Astrological)
  | "retrograde"       // All stat stages inverted (positive becomes negative)
  | "eclipse"          // Cannot benefit from weather or terrain effects

/** One curse instance — type, duration, and source. */
export type Curse = {
  type: CurseType
  turnsRemaining: number
  source: string // Move or ability that caused it
  severity?: number // For stacking curses
}

/** Volatile battle effects — temporary, cleared on form change. */
export type VolatileEffect = {
  type: "flinch" | "protect" | "substitute" | "focus-energy" | "charge" | "leech-seed"
  turnsRemaining: number
  data?: Record<string, number | string>
}

/** Curse damage at end of turn. */
export function curseDamage(hp: number, curse: Curse): number {
  switch (curse.type) {
    case "hex":
    case "wither":
      return Math.max(1, Math.floor(hp / 8))
    
    case "blight":
      // Stacks: 1/16 base, +1/16 per 2 turns elapsed
      const stackCount = Math.floor((curse.severity ?? 0) / 2)
      return Math.max(1, Math.floor(hp / (16 - stackCount)))
    
    default:
      return 0
  }
}

/** Check if a curse allows the spirit to act this turn. */
export function canActWithCurse(curse: Curse, die: Die): boolean {
  switch (curse.type) {
    case "binding":
      return die(1, 100) > 25 // 75% chance to act
    
    case "petrification":
      return die(1, 100) <= 20 // 20% chance to recover
    
    case "slumber":
      return curse.turnsRemaining === 0
    
    case "frenzy":
      return die(1, 100) > 33 // 67% chance to act correctly
    
    default:
      return true
  }
}

/** Apply curse stat modifications. */
export function applyCurseStatModification(
  stat: number,
  curse: Curse,
  turn: number
): number {
  switch (curse.type) {
    case "weakness":
      // Attack/Sp.Atk drop by 1/16 per turn
      return Math.max(1, Math.floor(stat * (1 - (turn * 1/16))))
    
    case "decay":
      // Defense/Sp.Def drop by 1/16 per turn
      return Math.max(1, Math.floor(stat * (1 - (turn * 1/16))))
    
    case "torpor":
      // Speed drops by 1/16 per turn
      return Math.max(1, Math.floor(stat * (1 - (turn * 1/16))))
    
    case "binding":
      // Speed reduced by 75%
      return Math.floor(stat * 0.25)
    
    default:
      return stat
  }
}

/** Curse resistance — some forms or items reduce curse effectiveness. */
export function curseResistance(formId: FormId, terrain: MoodTerrain): number {
  let resistance = 0
  
  // Base resistances by form
  if (formId === "terra") resistance += 0.15 // Grounded, hard to curse
  if (formId === "venus") resistance += 0.10 // Serene, resists malevolence
  if (formId === "saturn") resistance += 0.20 // Restrictive, wards off curses
  
  // Terrain modifiers
  if (terrain === "serene") resistance += 0.20
  if (terrain === "grounded") resistance += 0.30
  if (terrain === "aggressive") resistance -= 0.10
  
  return Math.max(0, Math.min(0.9, resistance))
}

/** Attempt to apply a curse — returns success based on resistance. */
export function attemptCurse(
  targetForm: FormId,
  terrain: MoodTerrain,
  baseChance: number,
  die: Die
): boolean {
  const resistance = curseResistance(targetForm, terrain)
  const effectiveChance = baseChance * (1 - resistance)
  const roll = die(1, 1000) / 1000
  return roll <= effectiveChance
}
```

## 5. ⚔️ Unified Move System with Hard Split

```typescript
/**
 * The move system — hard split between spirit moves and channeler moves.
 * 
 * SPIRIT MOVES: Damaging moves, setup moves (stat stages), and moves that inflict curses.
 * CHANNELER MOVES: Healing, weather, terrain, form switching, protection, support.
 * 
 * This split is enforced at the type level to prevent content design mistakes.
 */
import type { CurseType, CelestialWeather, MoodTerrain, FormId, StatKey } from "./types"

/** Move categories for spirits — what they can do. */
export type SpiritMoveCategory =
  | "physical"    // Uses Attack vs Defense
  | "special"     // Uses Sp.Atk vs Sp.Def
  | "setup"       // Stat stage modifications to self
  | "hex"         // Inflicts a curse on opponent
  | "status"      // Non-damaging effects (lower opponent stats, etc.)

/** Move categories for channelers — support and utility. */
export type ChannelerMoveCategory =
  | "heal"           // Restore spirit HP
  | "cure"           // Remove curses from spirit
  | "weather"        // Set celestial weather
  | "terrain"        // Set mood terrain
  | "transform"      // Switch spirit's form
  | "protect"        // Grant protection to spirit
  | "buff"           // Grant temporary buff to spirit
  | "utility"        // Other support actions

/** Spirit move effects — what spirit moves can do. */
export type SpiritMoveEffect =
  | { type: "damage", category: "physical" | "special", power: number, penetration: number }
  | { type: "stat-stage", stat: StatKey, stages: number, target: "self" | "opponent" }
  | { type: "curse", curse: CurseType, chance: number, turns: number }
  | { type: "multi-hit", minHits: number, maxHits: number }
  | { type: "recoil", fraction: number }
  | { type: "drain", fraction: number }

/** Channeler move effects — what channeler moves can do. */
export type ChannelerMoveEffect =
  | { type: "heal", amount: number | "half-max" | "full" }
  | { type: "cure", curses: CurseType[] | "all" }
  | { type: "weather", weather: CelestialWeather, turns: number }
  | { type: "terrain", terrain: MoodTerrain, turns: number }
  | { type: "transform", formId: FormId } // Specific form, or "next" for cycling
  | { type: "protect", turns: number }
  | { type: "stat-boost", stat: StatKey, stages: number, turns: number }
  | { type: "priority-boost", turns: number } // Spirit moves first
  | { type: "accuracy-boost", amount: number, turns: number }
  | { type: "revive" } // Revive fainted spirit (rare)
  | { type: "cleanse" } // Remove all volatile effects

/** Base move properties shared by all moves. */
export interface BaseMove {
  id: string
  name: string
  description: string
  accuracy: number // 0-100, 0 = never miss
  weight: number // Reduces speed of user
  priority: number // Default 0
}

/** Spirit move — complete definition. */
export type SpiritMove = BaseMove & {
  kind: "spirit"
  category: SpiritMoveCategory
  effects: SpiritMoveEffect[]
  formType: FormId // Which form's "type" this move counts as for STAB/effectiveness
}

/** Channeler move — complete definition. */
export type ChannelerMove = BaseMove & {
  kind: "channeler"
  category: ChannelerMoveCategory
  effects: ChannelerMoveEffect[]
  baseAccuracy: number
  accuracyDecay: number // Accuracy lost per use
  maxUses?: number // Maximum uses per battle
  cooldown?: number // Turns between uses
}

/** Type guard to enforce the hard split. */
export function isSpiritMove(move: SpiritMove | ChannelerMove): move is SpiritMove {
  return move.kind === "spirit"
}

export function isChannelerMove(move: SpiritMove | ChannelerMove): move is ChannelerMove {
  return move.kind === "channeler"
}

/** Spirit move slot — tracking PP and current state. */
export type SpiritMoveSlot = {
  move: SpiritMove
  currentUses: number // For moves with use limits
}

/** Channeler move slot — tracking accuracy degradation. */
export type ChannelerMoveSlot = {
  move: ChannelerMove
  timesUsed: number
  currentAccuracy: number
}
```

## 6. ⚖️ Weight System

```typescript
/**
 * The weight system — moves and items have weight that reduces speed.
 * 
 * Design: This creates a meaningful tradeoff between power and speed.
 * Heavy moves hit harder but slow you down; lightweight builds are fast but weaker.
 * 
 * Weight applies to:
 * - Spirit moves (affects spirit speed)
 * - Channeler moves (affects channeler speed)
 * - Channeler items (affects channeler speed)
 */
import type { SpiritMove, ChannelerMove, ChannelerItem } from "./moves"

/** Weight categories for quick reference. */
export type WeightCategory = "feather" | "light" | "medium" | "heavy" | "anchor"

export const WEIGHT_RANGES: Record<WeightCategory, { min: number; max: number }> = {
  feather: { min: 0, max: 5 },
  light: { min: 6, max: 15 },
  medium: { min: 16, max: 30 },
  heavy: { min: 31, max: 50 },
  anchor: { min: 51, max: 100 }
}

/** Calculate total weight from spirit's equipped moves. */
export function spiritMoveWeight(moves: SpiritMove[]): number {
  return moves.reduce((total, move) => total + move.weight, 0)
}

/** Calculate total weight from channeler's equipped moves. */
export function channelerMoveWeight(moves: ChannelerMove[]): number {
  return moves.reduce((total, move) => total + move.weight, 0)
}

/** Calculate total weight from channeler's equipped items. */
export function channelerItemWeight(items: (ChannelerItem | null)[]): number {
  return items.reduce((total, item) => total + (item?.weight ?? 0), 0)
}

/** Calculate effective spirit speed with weight penalty. */
export function effectiveSpiritSpeed(
  baseSpeed: number,
  moveWeight: number,
  curseEffects: Curse[] = []
): number {
  let speed = baseSpeed - moveWeight
  
  // Apply curse effects (e.g., binding, torpor)
  for (const curse of curseEffects) {
    if (curse.type === "binding") {
      speed = Math.floor(speed * 0.25)
    }
    // Torpor handled in curse system
  }
  
  return Math.max(1, speed)
}

/** Calculate effective channeler speed with weight penalty. */
export function effectiveChannelerSpeed(
  baseSpeed: number, // Typically 200
  moveWeight: number,
  itemWeight: number
): number {
  const totalWeight = moveWeight + itemWeight
  return Math.max(1, baseSpeed - totalWeight)
}

/** Get weight category for display purposes. */
export function getWeightCategory(weight: number): WeightCategory {
  for (const [category, range] of Object.entries(WEIGHT_RANGES)) {
    if (weight >= range.min && weight <= range.max) {
      return category as WeightCategory
    }
  }
  return "medium" // Default
}
```

## 7. 🔄 Transformation System

```typescript
/**
 * The transformation system — form switching that preserves battle state.
 * 
 * Mechanics:
 * - Channeler calls for transformation during their turn
 * - Spirit loses their move for that turn
 * - Transformation executes at the CHANNELER's speed (not spirit's)
 * - Spirit keeps ALL stat stages (like Baton Pass)
 * - Spirit keeps ALL curses (they don't clear on transform)
 * - To remove curses, channeler must use specific cure moves
 * 
 * This makes transformation a strategic commitment — you gain new moves/stats
 * but carry your battle state forward.
 */
import type { FormId, Curse, StatKey } from "./types"

/** Transformation request — what the channeler wants to do. */
export type TransformationRequest = {
  targetForm: FormId
  channelerSpeed: number
}

/** Transformation result — what actually happens. */
export type TransformationResult = {
  success: boolean
  newForm: FormId
  previousForm: FormId
  spiritLostTurn: boolean
  statStagesPreserved: Record<StatKey, number>
  cursesPreserved: Curse[]
  transformationSpeed: number // The speed at which transformation executed
}

/** Stat stage tracking — preserved across transformations. */
export type StatStages = Record<StatKey, number> & {
  accuracy: number
  evasion: number
  critical: number
}

/** Initialize empty stat stages. */
export function emptyStatStages(): StatStages {
  return {
    atk: 0, def: 0, spa: 0, spd: 0, spe: 0,
    accuracy: 0, evasion: 0, critical: 0
  }
}

/** Check if transformation is valid. */
export function canTransform(
  currentForm: FormId,
  targetForm: FormId,
  unlockedForms: FormId[]
): boolean {
  return currentForm !== targetForm && unlockedForms.includes(targetForm)
}

/** Execute transformation — preserves battle state. */
export function executeTransformation(
  currentForm: FormId,
  targetForm: FormId,
  statStages: StatStages,
  curses: Curse[],
  channelerSpeed: number
): TransformationResult {
  // Transformation always succeeds if called (validity checked before)
  // The spirit loses their move this turn
  
  return {
    success: true,
    newForm: targetForm,
    previousForm: currentForm,
    spiritLostTurn: true,
    statStagesPreserved: { ...statStages }, // Deep copy
    cursesPreserved: [...curses], // Deep copy
    transformationSpeed: channelerSpeed
  }
}

/** Apply transformation in battle state. */
export function applyTransformation(
  spirit: {
    currentForm: FormId
    statStages: StatStages
    curses: Curse[]
    moveSlots: SpiritMoveSlot[]
  },
  request: TransformationRequest,
  formMoveSets: Record<FormId, SpiritMoveSlot[]>
): typeof spirit {
  const result = executeTransformation(
    spirit.currentForm,
    request.targetForm,
    spirit.statStages,
    spirit.curses,
    request.channelerSpeed
  )
  
  if (!result.success) {
    return spirit
  }
  
  // Change form
  spirit.currentForm = result.newForm
  
  // Preserve stat stages and curses (they carry over)
  spirit.statStages = result.statStagesPreserved
  spirit.curses = result.cursesPreserved
  
  // Swap move slots to the new form's equipped moves
  spirit.moveSlots = formMoveSets[result.newForm] ?? []
  
  return spirit
}
```

## 8. 📖 Stone Mastery System

```typescript
/**
 * The stone mastery system — form-specific move learning.
 * 
 * Mechanics:
 * - Each form ("stone") has its own XP track that levels up to 255
 * - As stone level increases, more moves become available to learn
 * - 4 moves can be equipped per form
 * - When you transform, the 4 equipped moves become your active moveset
 * - The weight of those 4 moves affects your spirit's speed in that form
 * 
 * This is separate from the spirit's overall level (which affects stats).
 */
import type { FormId, SpiritMove } from "./types"

/** Stone mastery state — one per form. */
export type StoneMastery = {
  formId: FormId
  xp: number
  level: number // 0-255
  unlockedMoves: string[] // Move IDs that can be learned
  equippedMoves: (SpiritMove | null)[] // Exactly 4 slots
}

/** XP required for a stone mastery level. */
export function stoneXpForLevel(level: number): number {
  // Simple: 100 XP per level
  return level * 100
}

/** Calculate stone mastery level from XP. */
export function stoneMasteryLevel(xp: number): number {
  return Math.min(255, Math.floor(xp / 100))
}

/** Learn a move — requires sufficient stone mastery level. */
export function canLearnMove(
  mastery: StoneMastery,
  move: SpiritMove
): boolean {
  // Move requires a minimum stone level to learn
  // Higher power moves require higher mastery
  const requiredLevel = Math.ceil(move.effects[0] && "power" in move.effects[0] 
    ? move.effects[0].power / 10 
    : 10)
  
  return mastery.level >= requiredLevel && 
         !mastery.unlockedMoves.includes(move.id)
}

/** Unlock a move — adds to unlocked list. */
export function unlockMove(
  mastery: StoneMastery,
  moveId: string
): StoneMastery {
  if (mastery.unlockedMoves.includes(moveId)) {
    return mastery
  }
  
  return {
    ...mastery,
    unlockedMoves: [...mastery.unlockedMoves, moveId]
  }
}

/** Equip a move — must be unlocked and slot must be available. */
export function equipMove(
  mastery: StoneMastery,
  move: SpiritMove,
  slotIndex: number // 0-3
): StoneMastery {
  if (slotIndex < 0 || slotIndex > 3) {
    throw new Error(`Invalid slot index: ${slotIndex}`)
  }
  
  if (!mastery.unlockedMoves.includes(move.id)) {
    throw new Error(`Move not unlocked: ${move.id}`)
  }
  
  const equippedMoves = [...mastery.equippedMoves]
  equippedMoves[slotIndex] = move
  
  return {
    ...mastery,
    equippedMoves
  }
}

/** Unequip a move — sets slot to null. */
export function unequipMove(
  mastery: StoneMastery,
  slotIndex: number
): StoneMastery {
  if (slotIndex < 0 || slotIndex > 3) {
    throw new Error(`Invalid slot index: ${slotIndex}`)
  }
  
  const equippedMoves = [...mastery.equippedMoves]
  equippedMoves[slotIndex] = null
  
  return {
    ...mastery,
    equippedMoves
  }
}

/** Get total weight of equipped moves. */
export function equippedMoveWeight(mastery: StoneMastery): number {
  return mastery.equippedMoves.reduce(
    (total, move) => total + (move?.weight ?? 0), 
    0
  )
}

/** Gain stone XP — increases mastery level. */
export function gainStoneXp(
  mastery: StoneMastery,
  xp: number
): StoneMastery {
  const newXp = mastery.xp + xp
  const newLevel = stoneMasteryLevel(newXp)
  
  return {
    ...mastery,
    xp: newXp,
    level: newLevel
  }
}

/** Initialize stone mastery for a new form. */
export function initializeStoneMastery(
  formId: FormId,
  startingMoves: SpiritMove[]
): StoneMastery {
  const equippedMoves: (SpiritMove | null)[] = [null, null, null, null]
  
  // Base form starts with all 4 moves equipped
  if (formId === "base") {
    startingMoves.slice(0, 4).forEach((move, index) => {
      equippedMoves[index] = move
    })
  }
  
  return {
    formId,
    xp: 0,
    level: 0,
    unlockedMoves: startingMoves.map(m => m.id),
    equippedMoves
  }
}
```

## 9. 🎒 Channeler Item System

```typescript
/**
 * The channeler item system — items used by the channeler, not held by spirits.
 * 
 * Mechanics:
 * - Channeler equips 4 items by default (plus 4 moves)
 * - Items have weight (affects channeler speed)
 * - Can equip more via "item pouch" items (which themselves have weight)
 * - Items are ONE-USE per battle (unlike moves with declining accuracy)
 * - Heavy channeler = versatile or strong items
 * 
 * This replaces Pokémon's held item system with a more active, strategic system.
 */
import type { FormId, StatKey, CurseType, CelestialWeather, MoodTerrain } from "./types"

/** Item categories for channelers. */
export type ChannelerItemCategory =
  | "consumable"    // One-time use, immediately consumed
  | "pouch"         // Expands item slots (persistent for battle)
  | "talisman"      // Persistent passive effect while equipped
  | "relic"         // Powerful one-time use with lasting effect

/** Channeler item effects. */
export type ChannelerItemEffect =
  | { type: "heal", amount: number | "half-max" | "full" }
  | { type: "cure", curses: CurseType[] | "all" }
  | { type: "revive" } // Revive fainted spirit with 50% HP
  | { type: "stat-boost", stat: StatKey, stages: number, persistent: boolean }
  | { type: "weather-set", weather: CelestialWeather, turns: number }
  | { type: "terrain-set", terrain: MoodTerrain, turns: number }
  | { type: "accuracy-boost", amount: number, persistent: boolean }
  | { type: "speed-boost", amount: number, persistent: boolean }
  | { type: "priority-grant", turns: number } // Spirit moves first
  | { type: "protect-grant", turns: number }
  | { type: "cleanse" } // Remove all volatile effects
  | { type: "transform", formId: FormId } // Force transformation
  | { type: "curse-inflict", curse: CurseType, target: "opponent" }
  | { type: "move-boost", category: "physical" | "special" | "status", multiplier: number, turns: number }
  | { type: "damage-boost", multiplier: number, turns: number }
  | { type: "defense-boost", multiplier: number, turns: number }
  | { type: "item-pouch", additionalSlots: number } // Expands item capacity

/** One channeler item. */
export type ChannelerItem = {
  id: string
  name: string
  description: string
  category: ChannelerItemCategory
  weight: number
  effect: ChannelerItemEffect
  consumable: boolean // True if one-use
}

/** Channeler item slot tracking. */
export type ChannelerItemSlot = {
  item: ChannelerItem | null
  used: boolean // For consumable items
}

/** Channeler equipment state. */
export type ChannelerEquipment = {
  moveSlots: (ChannelerMoveSlot | null)[] // 4 by default
  itemSlots: (ChannelerItemSlot | null)[] // 4 by default, can expand
  baseItemSlots: number // 4
  maxItemSlots: number // Can increase with pouches
}

/** Initialize channeler equipment. */
export function initializeChannelerEquipment(
  moves: ChannelerMove[],
  items: ChannelerItem[]
): ChannelerEquipment {
  const moveSlots: (ChannelerMoveSlot | null)[] = [null, null, null, null]
  const itemSlots: (ChannelerItemSlot | null)[] = [null, null, null, null]
  
  // Equip moves
  moves.slice(0, 4).forEach((move, index) => {
    moveSlots[index] = {
      move,
      timesUsed: 0,
      currentAccuracy: move.baseAccuracy
    }
  })
  
  // Equip items
  items.slice(0, 4).forEach((item, index) => {
    itemSlots[index] = {
      item,
      used: false
    }
  })
  
  return {
    moveSlots,
    itemSlots,
    baseItemSlots: 4,
    maxItemSlots: 4
  }
}

/** Equip an item to a slot. */
export function equipItem(
  equipment: ChannelerEquipment,
  item: ChannelerItem,
  slotIndex: number
): ChannelerEquipment {
  if (slotIndex < 0 || slotIndex >= equipment.maxItemSlots) {
    throw new Error(`Invalid slot index: ${slotIndex}`)
  }
  
  const itemSlots = [...equipment.itemSlots]
  itemSlots[slotIndex] = { item, used: false }
  
  // If it's a pouch, expand capacity
  let maxItemSlots = equipment.maxItemSlots
  if (item.effect.type === "item-pouch") {
    maxItemSlots += item.effect.additionalSlots
  }
  
  return {
    ...equipment,
    itemSlots,
    maxItemSlots
  }
}

/** Use an item — returns effect and marks as used. */
export function useItem(
  equipment: ChannelerEquipment,
  slotIndex: number
): { effect: ChannelerItemEffect; equipment: ChannelerEquipment } | null {
  const slot = equipment.itemSlots[slotIndex]
  
  if (!slot || !slot.item || slot.used) {
    return null
  }
  
  // Mark as used
  const itemSlots = [...equipment.itemSlots]
  itemSlots[slotIndex] = { ...slot, used: true }
  
  return {
    effect: slot.item.effect,
    equipment: { ...equipment, itemSlots }
  }
}

/** Calculate total item weight. */
export function totalItemWeight(equipment: ChannelerEquipment): number {
  return equipment.itemSlots.reduce(
    (total, slot) => total + (slot?.item?.weight ?? 0),
    0
  )
}

/** Get available (unused) items. */
export function getAvailableItems(equipment: ChannelerEquipment): ChannelerItemSlot[] {
  return equipment.itemSlots.filter(
    slot => slot && slot.item && !slot.used
  ) as ChannelerItemSlot[]
}
```

## 10. ⚡ Ability System

```typescript
/**
 * The ability system — passive effects that change with form.
 * 
 * Mechanics:
 * - Each form has exactly one ability
 * - Abilities are passive (always active, no cost)
 * - Ability changes when spirit transforms
 * - Abilities provide strategic depth without active management
 */
import type { FormId, StatKey, CurseType, CelestialWeather, MoodTerrain } from "./types"

/** Ability triggers — when the ability's effect applies. */
export type AbilityTrigger =
  | "on-enter"        // When spirit enters battle or transforms into this form
  | "on-exit"         // When spirit leaves battle or transforms away
  | "on-attack"       // When spirit attacks
  | "on-defend"       // When spirit is attacked
  | "on-turn-start"   // At the start of each turn
  | "on-turn-end"     // At the end of each turn
  | "on-curse"        // When a curse is applied
  | "on-heal"         // When HP is restored
  | "on-weather"      // When weather changes
  | "on-terrain"      // When terrain changes
  | "passive"         // Always active (stat modifications, immunities)

/** Ability effect — what the ability does. */
export type AbilityEffect =
  | { type: "stat-mod", stat: StatKey, multiplier: number }
  | { type: "type-immunity", immuneTo: FormId }
  | { type: "curse-immunity", immuneTo: CurseType[] }
  | { type: "weather-immunity", immuneTo: CelestialWeather[] }
  | { type: "terrain-immunity", immuneTo: MoodTerrain[] }
  | { type: "damage-mod", category: "physical" | "special" | "all", multiplier: number }
  | { type: "accuracy-mod", amount: number }
  | { type: "speed-mod", amount: number }
  | { type: "priority-mod", amount: number }
  | { type: "heal-on-turn", fraction: number }
  | { type: "curse-boost", multiplier: number }
  | { type: "stability" } // Prevents stat reduction
  | { type: "weight-reduction", fraction: number } // Reduces weight penalty
  | { type: "transform-speed", bonus: number } // Transformation speed bonus

/** One ability. */
export type Ability = {
  id: string
  name: string
  description: string
  formId: FormId
  trigger: AbilityTrigger
  effect: AbilityEffect
}

/** The fox form abilities — one per form. */
export const FOX_ABILITIES: Record<FormId, Ability> = {
  base: {
    id: "adaptability",
    name: "Adaptability",
    description: "Boosts the power of moves that match the current form's type.",
    formId: "base",
    trigger: "passive",
    effect: { type: "damage-mod", category: "all", multiplier: 1.2 }
  },

  sol: {
    id: "solar-power",
    name: "Solar Power",
    description: "Increases Special Attack during intense sunlight, but loses HP each turn.",
    formId: "sol",
    trigger: "passive",
    effect: { type: "stat-mod", stat: "spa", multiplier: 1.5 }
  },

  luna: {
    id: "lunar-veil",
    name: "Lunar Veil",
    description: "Reduces damage from special moves under moonlight weather.",
    formId: "luna",
    trigger: "passive",
    effect: { type: "damage-mod", category: "special", multiplier: 0.75 }
  },

  mercury: {
    id: "swift-swim",
    name: "Liquid Metal",
    description: "Doubles Speed when weight is below 10 total.",
    formId: "mercury",
    trigger: "passive",
    effect: { type: "speed-mod", amount: 20 }
  },

  venus: {
    id: "natural-bulwark",
    name: "Natural Bulwark",
    description: "Reduces damage from physical moves and resists curses.",
    formId: "venus",
    trigger: "passive",
    effect: { type: "damage-mod", category: "physical", multiplier: 0.8 }
  },

  mars: {
    id: "berserker",
    name: "Bloodlust",
    description: "Increases Attack when HP is below 1/3, but takes more damage.",
    formId: "mars",
    trigger: "passive",
    effect: { type: "stat-mod", stat: "atk", multiplier: 1.5 }
  },

  jupiter: {
    id: "storm-bringer",
    name: "Storm Bringer",
    description: "Boosts Electric-type moves and can cause paralysis with contact moves.",
    formId: "jupiter",
    trigger: "on-attack",
    effect: { type: "damage-mod", category: "all", multiplier: 1.3 }
  },

  saturn: {
    id: "stone-guard",
    name: "Stone Guard",
    description: "Highly resistant to physical attacks and immune to critical hits.",
    formId: "saturn",
    trigger: "passive",
    effect: { type: "damage-mod", category: "physical", multiplier: 0.7 }
  },

  terra: {
    id: "earth-bound",
    name: "Earth Bound",
    description: "Immune to electric-type moves and takes reduced damage during meteor showers.",
    formId: "terra",
    trigger: "passive",
    effect: { type: "type-immunity", immuneTo: "jupiter" }
  }
}

/** Get the active ability for a spirit. */
export function getActiveAbility(currentForm: FormId): Ability {
  return FOX_ABILITIES[currentForm]
}

/** Apply ability effects to damage calculation. */
export function applyAbilityToDamage(
  ability: Ability,
  baseDamage: number,
  category: "physical" | "special"
): number {
  switch (ability.effect.type) {
    case "damage-mod":
      if (ability.effect.category === "all" || ability.effect.category === category) {
        return Math.floor(baseDamage * ability.effect.multiplier)
      }
      return baseDamage
    
    default:
      return baseDamage
  }
}
```

## 11. 🎲 Deterministic RNG System

```typescript
/**
 * The deterministic RNG system — seed-based pseudo-random number generation.
 * 
 * Mechanics:
 * - All randomness derives from a single seed
 * - Each call to the random function advances the state
 * - The same seed always produces the same sequence of "random" numbers
 * - This enables deterministic testing and replay
 */
export type Seed = number

/** The current seed state. */
let currentSeed: Seed = 0

/** Initialize the RNG with a seed. */
export function initializeRng(seed: Seed): void {
  currentSeed = seed
}

/** Get the current seed without advancing it. */
export function getCurrentSeed(): Seed {
  return currentSeed
}

/** Generate the next pseudo-random number in [min, max] inclusive. */
export function nextRandom(min: number, max: number): number {
  // Linear congruential generator for simplicity
  // In production, use a better PRNG like xoshiro or PCG
  const a = 1664525
  const c = 1013904223
  const m = 4294967296 // 2^32
  
  // Advance the seed
  currentSeed = (a * currentSeed + c) % m
  
  // Scale to [min, max]
  const range = max - min + 1
  const value = (currentSeed / m) * range + min
  
  return Math.floor(value)
}

/** Generate the next pseudo-random float in [0, 1). */
export function nextRandomFloat(): number {
  const a = 1664525
  const c = 1013904223
  const m = 4294967296
  
  currentSeed = (a * currentSeed + c) % m
  
  return currentSeed / m
}

/** Roll a percentage chance (0-100). */
export function rollPercentage(chance: number): boolean {
  return nextRandom(0, 100) <= chance
}

/** Roll a fractional chance (0.0-1.0). */
export function rollChance(chance: number): boolean {
  return nextRandomFloat() <= chance
}

/** Pick a random element from an array. */
export function pickRandom<T>(array: readonly T[]): T {
  const index = nextRandom(0, array.length - 1)
  return array[index]
}

/** Shuffle an array deterministically. */
export function shuffle<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = nextRandom(0, i)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Roll damage in [85%, 100%] range. */
export function damageRoll(): number {
  return nextRandom(85, 100) / 100
}
```

## 📋 Integration Checklist

```mermaid
flowchart TD
    A[Type Chart] --> B[Damage Formula]
    C[Curses] --> B
    D[Weather] --> B
    E[Terrain] --> B
    F[Abilities] --> B
    
    G[Spirit Moves] --> H[Battle Execution]
    I[Channeler Moves] --> H
    J[Items] --> H
    
    K[Stone Mastery] --> L[Form Management]
    M[Transformation] --> L
    
    N[Weight System] --> O[Speed Calculation]
    P[RNG System] --> Q[All Random Rolls]
    
    B --> H
    L --> H
    O --> H
    Q --> H
```

## 🎯 Design Principles Summary

1. **Hard Code Split**: Spirits have damage/setup/curse moves; Channelers have support/utility moves
2. **Weight Everywhere**: Every move and item has weight affecting speed
3. **Transformation as Strategy**: Preserves stat stages and curses (Baton Pass-like)
4. **One-Use Items**: Items are consumed on use (vs. moves with declining accuracy)
5. **Deterministic RNG**: All randomness from a single seed for testability
6. **Celestial Weather**: Astrological phenomena affecting battles
7. **Mood Terrains**: Emotional states as battlefield modifiers
8. **Wiccan Curses**: Witchcraft-themed status effects
9. **Form-Specific Abilities**: Each form has a unique passive ability
10. **Stone Mastery**: Separate XP track for move learning per form

These files provide a rich, extensible foundation. Would you like me to dive deeper into any specific system, or start writing the complete TypeScript implementations for particular subsystems?