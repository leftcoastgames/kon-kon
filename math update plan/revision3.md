# 🎯 Revised Type Chart with Mythological Depth

You're absolutely right — let me clarify the chart direction and completely redesign it with classical mythology as the foundation.

## Understanding the Chart Direction

```typescript
// TYPE_CHART[ATTACKER][DEFENDER] = effectiveness multiplier
// When ATTACKER uses a move against DEFENDER, damage is multiplied by this value

// Example: TYPE_CHART["jupiter"]["terra"] = 0.0
// Means: Jupiter attacks Terra → Terra is IMMUNE (takes 0 damage)

// Example: TYPE_CHART["terra"]["jupiter"] = 1.0
// Means: Terra attacks Jupiter → Jupiter takes normal damage
```

## Mythological Foundation

The classical planets map to Greco-Roman deities with rich interrelationships:

```mermaid
mindmap
  root((Classical Planets))
    Sol (Apollo)
      God of sun, prophecy, healing
      Stole from by Hermes
      Rejected love (Daphne)
    Luna (Artemis)
      Virgin huntress
      Immune to Aphrodite's power
      Eclipse relationship with Sol
    Mercury (Hermes)
      Trickster, messenger
      Stole Apollo's cattle
      Guided souls to underworld
    Venus (Aphrodite)
      Love conquers all
      Tamed Ares (Mars)
      Zeus susceptible to her power
    Mars (Ares)
      Brutal war god
      Disliked by Zeus
      Lover of Aphrodite
    Jupiter (Zeus)
      King of gods, thunder
      Overthrew Kronos (Saturn)
      Caught Hermes's tricks
    Saturn (Kronos)
      Time, restriction
      Devoured his children
      Gaia (Terra) was his mother
    Terra (Gaia)
      Primordial earth mother
      Most ancient power
      Birthed the Titans
```

## Revised Type Chart

```typescript
/**
 * The celestial type chart — mythology-informed effectiveness matrix.
 * 
 * Direction: TYPE_CHART[ATTACKER][DEFENDER] = multiplier when ATTACKER hits DEFENDER
 * 
 * Design Principles:
 * - No universal self-resistance (each type has unique self-interaction)
 * - Offensive types have many super-effective but are vulnerable
 * - Defensive types have many resistances but few offensive options
 * - Mythological relationships drive the matchups
 * - Some asymmetric relationships create strategic depth
 * 
 * Legend:
 * - 2.0: Super effective
 * - 1.5: Slightly effective (unique self-interactions)
 * - 1.0: Neutral
 * - 0.5: Not very effective
 * - 0.25: Double resisted
 * - 0.0: Immune (no damage)
 */
export type EffectivenessValue = 0 | 0.25 | 0.5 | 1 | 1.5 | 2 | 4

export const TYPE_CHART: Record<FormId, Partial<Record<FormId, EffectivenessValue>>> = {
  
  // ═══════════════════════════════════════════════════════════════
  // SOL (Apollo) — Offensive, Radiant
  // Sun dispels darkness, scorches earth, withers nature
  // But tricksters evade light, and restriction dims the sun
  // ═══════════════════════════════════════════════════════════════
  sol: {
    luna: 2.0,      // Sunlight dispels moonlight (Luna is weak to Sol)
    terra: 2.0,     // Sun scorches the earth
    venus: 2.0,     // Harsh sunlight withers nature
    saturn: 0.5,    // Restriction (eclipse) dims the sun's power
    mercury: 0.5,   // The trickster (Hermes) evades Apollo's light
    // Self: 1.0 — Sol vs Sol is neutral (no self-resistance)
    // Mythology: Apollo's light doesn't diminish another sun's power
  },

  // ═══════════════════════════════════════════════════════════════
  // LUNA (Artemis) — Fast, Utility
  // The moon eclipses the sun, calm overcomes rage
  // But earth absorbs lunar influence, and the virgin resists love
  // ═══════════════════════════════════════════════════════════════
  luna: {
    sol: 2.0,       // Moon eclipses the sun (Luna is strong vs Sol)
    mars: 2.0,      // Artemis's calm discipline overcomes Ares's rage
    terra: 0.5,     // The stable earth absorbs lunar influence (tides)
    venus: 0.5,     // Artemis, the virgin, resists Aphrodite's power
    // Self: 1.0 — Luna vs Luna is neutral
    // Mythology: Moon phases don't diminish each other
  },

  // ═══════════════════════════════════════════════════════════════
  // MERCURY (Hermes) — Fast, Offensive
  // The trickster stole from the sun, metal shapes earth
  // But the king catches the trickster, restriction binds swift feet
  // ═══════════════════════════════════════════════════════════════
  mercury: {
    sol: 2.0,       // Hermes stole Apollo's cattle (outwits the sun)
    terra: 2.0,     // Metal tools and cunning shape the earth
    jupiter: 0.5,   // Zeus eventually caught Hermes's tricks
    saturn: 0.5,    // Kronos's restriction binds the swift messenger
    // Self: 1.0 — Mercury vs Mercury is neutral
    // Mythology: Two tricksters are equally matched
  },

  // ═══════════════════════════════════════════════════════════════
  // VENUS (Aphrodite) — Balanced, Supportive
  // Love tames war, desire ensnares even the king of gods
  // But earth is the source of all nature
  // ═══════════════════════════════════════════════════════════════
  venus: {
    mars: 2.0,      // Love tames the god of war (Aphrodite tamed Ares)
    jupiter: 2.0,   // Even Zeus fell to Aphrodite's power (many affairs)
    terra: 0.5,     // Gaia is the source of all growth — can't be overcome
    // Self: 1.0 — Venus vs Venus is neutral
    // Mythology: Love doesn't diminish love
  },

  // ═══════════════════════════════════════════════════════════════
  // MARS (Ares) — Offensive, Physical
  // War ravages the land, destroys beauty, feeds on conflict
  // But the king disciplines the warrior, time outlasts violence
  // ═══════════════════════════════════════════════════════════════
  mars: {
    terra: 2.0,     // War ravages and scorches the land
    venus: 2.0,     // War can destroy love (despite their mythological affair)
    mars: 1.5,      // War feeds on conflict — mirrors intensify each other
    jupiter: 0.5,   // Zeus (Jupiter) disliked and disciplined Ares
    saturn: 0.5,    // Time (Saturn) outlasts brief violence
    // Self: 1.5 — UNIQUE: War feeds war, conflict begets more conflict
    // Mythology: Ares thrived on battle, growing stronger with each fight
  },

  // ═══════════════════════════════════════════════════════════════
  // JUPITER (Zeus) — Offensive, Special
  // The king's thunder overthrows his father, blinds the radiant
  // But earth grounds lightning, the trickster evades the king
  // ═══════════════════════════════════════════════════════════════
  jupiter: {
    saturn: 2.0,    // Zeus overthrew Kronos (son defeats father)
    sol: 2.0,       // Lightning from the heavens blinds the radiant
    luna: 2.0,      // Thunder disrupts the moon's tidal rhythms
    mercury: 0.5,   // The trickster (Hermes) evades Zeus's authority
    jupiter: 0.5,   // One storm disrupts another (Zeus vs Zeus)
    terra: 0.0,     // IMMUNE: The earth grounds all lightning
    // Self: 0.5 — UNIQUE: One storm cancels another
    // Mythology: Divine authority conflicts with itself
  },

  // ═══════════════════════════════════════════════════════════════
  // SATURN (Kronos) — Defensive, Restrictive
  // Time devours the swift, controls lunar cycles
  // But the son overthrew the father, and the mother is beyond his power
  // ═══════════════════════════════════════════════════════════════
  saturn: {
    mercury: 2.0,   // Time/restriction binds the swift trickster
    luna: 2.0,      // Time controls the moon's phases and cycles
    jupiter: 0.5,   // The father cannot overcome the son who defeated him
    terra: 0.5,     // Gaia (Terra) was Kronos's mother — she's beyond his power
    saturn: 0.25,   // Restriction upon restriction is heavily diminished
    // Self: 0.25 — UNIQUE: Restriction heavily resists restriction
    // Mythology: Kronos devoured his children — restriction upon itself
  },

  // ═══════════════════════════════════════════════════════════════
  // TERRA (Gaia) — Defensive, Foundation
  // The primordial mother — immune to lightning, absorbs many forces
  // But has almost no offensive capabilities (purely defensive)
  // ═══════════════════════════════════════════════════════════════
  terra: {
    // Terra has NO super-effective matchups — purely defensive
    mars: 0.5,      // The earth absorbs and outlasts war's destruction
    sol: 0.5,       // The earth grounds and absorbs solar energy
    luna: 0.5,      // The earth absorbs lunar influence (stable tides)
    saturn: 0.5,    // Gaia was Kronos's mother — she resists her son
    // Self: 1.0 — Earth vs Earth is neutral
    // Mythology: Gaia's power doesn't diminish itself
  },

  // ═══════════════════════════════════════════════════════════════
  // BASE — Adaptable, Neutral
  // The formless foundation — outmaneuvers rigidity, resists authority
  // But has no strong offensive or defensive properties
  // ═══════════════════════════════════════════════════════════════
  base: {
    mercury: 2.0,   // Adaptability and flexibility outmaneuver rigid metal
    jupiter: 0.5,   // Neutrality resists divine authority
    // All others: 1.0 (neutral) — Base is the "normal" type equivalent
    // Self: 1.0 — Neutral
  }
}

/** Get effectiveness — handles missing entries as neutral. */
export function getEffectiveness(attacker: FormId, defender: FormId): EffectivenessValue {
  return TYPE_CHART[attacker]?.[defender] ?? 1.0
}

/** Analyze the chart for balance verification. */
export function analyzeTypeChart(): void {
  const analysis: Record<FormId, {
    superEffective: number
    notVeryEffective: number
    immune: number
    resistedBy: number
    uniqueSelf: boolean
  }> = {} as any

  for (const form of Object.keys(TYPE_CHART) as FormId[]) {
    analysis[form] = {
      superEffective: 0,
      notVeryEffective: 0,
      immune: 0,
      resistedBy: 0,
      uniqueSelf: false
    }
  }

  for (const [attacker, matchups] of Object.entries(TYPE_CHART)) {
    const att = attacker as FormId
    
    for (const [defender, value] of Object.entries(matchups)) {
      const def = defender as FormId
      
      if (value === 0) analysis[att].immune++
      if (value >= 2) analysis[att].superEffective++
      if (value < 1 && value > 0) analysis[att].notVeryEffective++
      
      // Check if defender resists this attacker
      if (value < 1 && value > 0) analysis[def].resistedBy++
      
      // Check self-interaction
      if (att === def && value !== 1) analysis[att].uniqueSelf = true
    }
  }

  console.table(analysis)
}
```

## Chart Balance Analysis

```mermaid
graph LR
    subgraph Offensive["⚔️ Offensive Powerhouses"]
        MARS[Mars<br/>3 SE, 1 Immune vs]
        JUP[Jupiter<br/>3 SE, Immune vs Terra]
        SOL[Sol<br/>3 SE]
    end
    
    subgraph Defensive["🛡️ Defensive Walls"]
        TERRA[Terra<br/>4 Resist, 1 Immune]
        SAT[Saturn<br/>3 Resist, Double Self]
    end
    
    subgraph Balanced["⚖️ Balanced Forms"]
        LUNA[Luna<br/>2 SE, 2 Resist]
        MER[Mercury<br/>2 SE, 2 Resist]
        VEN[Venus<br/>2 SE, 1 Resist]
        BASE[Base<br/>1 SE, 1 Resist]
    end
    
    MARS -->|2.0x| TERRA
    MARS -->|2.0x| VEN
    JUP -->|2.0x| SAT
    JUP -->|0.0x| TERRA
    SOL -->|2.0x| LUNA
    SOL -->|2.0x| TERRA
    SOL -->|2.0x| VEN
```

## Key Mythological Relationships

```mermaid
flowchart TD
    ZEUS[Jupiter/Zeus] -->|overthrew| KRONOS[Saturn/Kronos]
    KRONOS -->|binds| HERMES[Mercury/Hermes]
    HERMES -->|stole from| APOLLO[Sol/Apollo]
    APOLLO -->|dispels| ARTEMIS[Luna/Artemis]
    ARTEMIS -->|resists| APHRODITE[Venus/Aphrodite]
    APHRODITE -->|tames| ARES[Mars/Ares]
    ARES -->|destroys| GAIA[Terra/Gaia]
    GAIA -->|grounds| ZEUS
    
    APHRODITE -->|ensnares| ZEUS
    ARES -->|destroys| APHRODITE
    
    ARTEMIS -->|calms| ARES
    KRONOS -->|controls| ARTEMIS
    GAIA -->|mother of| KRONOS
```

## Self-Interaction Summary

| Form | Self-Effectiveness | Mythological Reason |
|------|-------------------|-------------------|
| Sol | 1.0 (Neutral) | Sun vs Sun — neither diminishes |
| Luna | 1.0 (Neutral) | Moon phases coexist |
| Mercury | 1.0 (Neutral) | Two tricksters equally matched |
| Venus | 1.0 (Neutral) | Love doesn't diminish love |
| **Mars** | **1.5** | **War feeds on war** |
| **Jupiter** | **0.5** | **Storm disrupts storm** |
| **Saturn** | **0.25** | **Restriction heavily resists itself** |
| Terra | 1.0 (Neutral) | Earth vs Earth — no effect |
| Base | 1.0 (Neutral) | Neutral vs Neutral |

---

# 🌙 Revised Weather System with Transitions

```typescript
/**
 * The celestial weather system — astronomical phenomena with natural transitions.
 * 
 * Mechanics:
 * - Base duration: 3 turns
 * - At end of duration, roll 1d4:
 *   - 1: Transition to first progression
 *   - 2: Transition to second progression  
 *   - 3: Continue for 1 additional turn (then re-roll)
 *   - 4: End weather
 * - Channeler items can extend duration
 * - Channeler abilities can force immediate change
 */
import { nextRandom, type Seed } from "./rng"

export type CelestialWeather =
  | "full-moon"
  | "new-moon"
  | "solar-flare"
  | "solar-eclipse"
  | "mercury-retrograde"
  | "venus-transit"
  | "mars-opposition"
  | "jupiter-storm"
  | "saturn-rings"
  | "meteor-shower"
  | "comet-pass"
  | null

export type WeatherState = {
  type: CelestialWeather
  turnsRemaining: number
  totalTurnsElapsed: number
}

/** Base weather duration. */
export const BASE_WEATHER_DURATION = 3

/** Weather transition table — each weather has two possible progressions. */
export const WEATHER_TRANSITIONS: Record<Exclude<CelestialWeather, null>, [CelestialWeather, CelestialWeather]> = {
  // Lunar cycle
  "full-moon": ["new-moon", "solar-eclipse"],      // Moon wanes or eclipses sun
  "new-moon": ["full-moon", "comet-pass"],          // Moon waxes or neutral event
  
  // Solar activity
  "solar-flare": ["solar-eclipse", "comet-pass"],   // Flare leads to eclipse or calm
  "solar-eclipse": ["full-moon", "solar-flare"],    // After eclipse, moon full or sun returns
  
  // Planetary events
  "mercury-retrograde": ["comet-pass", "jupiter-storm"], // Retrograde ends or Jupiter aspects
  "venus-transit": ["comet-pass", "meteor-shower"],       // Transit ends or meteors follow
  "mars-opposition": ["saturn-rings", "meteor-shower"],   // Opposition to Saturn or meteors
  "jupiter-storm": ["saturn-rings", "comet-pass"],        // Jupiter-Saturn aspect or calm
  
  // Outer events
  "saturn-rings": ["comet-pass", "meteor-shower"],        // Rings fade or meteors
  "meteor-shower": ["comet-pass", null],                   // Meteors end or neutral
  
  // Neutral state can go anywhere
  "comet-pass": [null, null]                              // Comet passes, weather ends
}

/** Weather modifiers for damage and stats. */
export type WeatherModifier = {
  damageMult?: number
  defenseMult?: number
  accuracyMod?: number
  speedMod?: number
  priorityMod?: number
  curseResistMod?: number
}

export function getWeatherModifier(
  weather: CelestialWeather,
  formId: FormId
): WeatherModifier {
  switch (weather) {
    case "full-moon":
      return formId === "luna" 
        ? { damageMult: 1.5, defenseMult: 1.25 }
        : formId === "sol"
          ? { damageMult: 0.75 } // Sun weakened by full moon
          : {}
    
    case "new-moon":
      return formId === "luna"
        ? { damageMult: 0.5 }
        : { damageMult: 1.2 } // Darkness empowers others
    
    case "solar-flare":
      return formId === "sol"
        ? { damageMult: 1.5, accuracyMod: 10 }
        : formId === "luna"
          ? { damageMult: 0.5, defenseMult: 0.75 }
          : {}
    
    case "solar-eclipse":
      return formId === "luna"
        ? { damageMult: 1.5, defenseMult: 1.2 }
        : formId === "sol"
          ? { damageMult: 0.5, accuracyMod: -10 }
          : {}
    
    case "mercury-retrograde":
      return formId === "mercury"
        ? { damageMult: 1.4, speedMod: 20, accuracyMod: -15 }
        : {}
    
    case "venus-transit":
      return formId === "venus"
        ? { defenseMult: 1.5, damageMult: 1.2, curseResistMod: 0.2 }
        : {}
    
    case "mars-opposition":
      return formId === "mars"
        ? { damageMult: 1.5, accuracyMod: 10 }
        : { defenseMult: 0.85 } // All others weakened
    
    case "jupiter-storm":
      return formId === "jupiter"
        ? { damageMult: 1.5, priorityMod: 1 }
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

/** Weather transition roll at end of duration. */
export type WeatherTransitionResult = {
  newWeather: CelestialWeather
  newTurnsRemaining: number
  ended: boolean
}

export function rollWeatherTransition(
  currentWeather: WeatherState
): WeatherTransitionResult {
  if (currentWeather.type === null) {
    return { newWeather: null, newTurnsRemaining: 0, ended: true }
  }

  const roll = nextRandom(1, 4)
  const transitions = WEATHER_TRANSITIONS[currentWeather.type]
  
  switch (roll) {
    case 1: {
      // Transition to first progression
      const newWeather = transitions[0]
      return {
        newWeather,
        newTurnsRemaining: BASE_WEATHER_DURATION,
        ended: false
      }
    }
    
    case 2: {
      // Transition to second progression
      const newWeather = transitions[1]
      return {
        newWeather,
        newTurnsRemaining: BASE_WEATHER_DURATION,
        ended: false
      }
    }
    
    case 3: {
      // Continue for one more turn
      return {
        newWeather: currentWeather.type,
        newTurnsRemaining: 1, // One more turn, then re-roll
        ended: false
      }
    }
    
    case 4: {
      // End weather
      return {
        newWeather: null,
        newTurnsRemaining: 0,
        ended: true
      }
    }
    
    default:
      return { newWeather: null, newTurnsRemaining: 0, ended: true }
  }
}

/** Update weather at end of turn. */
export function updateWeather(
  weather: WeatherState,
  options?: {
    extendTurns?: number // From items
    forceTransition?: CelestialWeather // From abilities
    forceEnd?: boolean // From abilities
  }
): WeatherState {
  // Handle forced changes
  if (options?.forceEnd) {
    return { type: null, turnsRemaining: 0, totalTurnsElapsed: 0 }
  }
  
  if (options?.forceTransition) {
    return {
      type: options.forceTransition,
      turnsRemaining: BASE_WEATHER_DURATION,
      totalTurnsElapsed: 0
    }
  }
  
  // Handle extension from items
  if (options?.extendTurns) {
    return {
      ...weather,
      turnsRemaining: weather.turnsRemaining + options.extendTurns
    }
  }
  
  if (weather.type === null) return weather
  
  // Decrement turns
  const newTurnsRemaining = weather.turnsRemaining - 1
  const newTotalElapsed = weather.totalTurnsElapsed + 1
  
  if (newTurnsRemaining > 0) {
    return {
      ...weather,
      turnsRemaining: newTurnsRemaining,
      totalTurnsElapsed: newTotalElapsed
    }
  }
  
  // Duration expired — roll for transition
  const result = rollWeatherTransition({
    ...weather,
    turnsRemaining: 0,
    totalTurnsElapsed: newTotalElapsed
  })
  
  return {
    type: result.newWeather,
    turnsRemaining: result.newTurnsRemaining,
    totalTurnsElapsed: result.ended ? 0 : newTotalElapsed
  }
}

/** Initialize a new weather. */
export function initializeWeather(weather: CelestialWeather): WeatherState {
  if (weather === null) {
    return { type: null, turnsRemaining: 0, totalTurnsElapsed: 0 }
  }
  
  return {
    type: weather,
    turnsRemaining: BASE_WEATHER_DURATION,
    totalTurnsElapsed: 0
  }
}

/** Weather transition flow diagram. */
export function describeWeatherFlow(weather: CelestialWeather): string {
  if (weather === null) return "No weather"
  
  const transitions = WEATHER_TRANSITIONS[weather]
  const [first, second] = transitions
  
  const firstName = first ?? "End"
  const secondName = second ?? "End"
  
  return `${weather} → [1/4: ${firstName}] or [1/4: ${secondName}] or [1/4: Continue] or [1/4: End]`
}
```

## Weather Transition Map

```mermaid
flowchart TD
    subgraph Lunar["🌙 Lunar Cycle"]
        FM[Full Moon] -->|1/4| NM[New Moon]
        FM -->|1/4| SE[Solar Eclipse]
        NM -->|1/4| FM
        NM -->|1/4| CP[Comet Pass]
        SE -->|1/4| FM
        SE -->|1/4| SF[Solar Flare]
    end
    
    subgraph Solar["☀️ Solar Events"]
        SF -->|1/4| SE
        SF -->|1/4| CP
    end
    
    subgraph Planetary["🪐 Planetary Events"]
        MR[Mercury Retrograde] -->|1/4| CP
        MR -->|1/4| JS[Jupiter Storm]
        VT[Venus Transit] -->|1/4| CP
        VT -->|1/4| MS[Meteor Shower]
        MO[Mars Opposition] -->|1/4| SR[Saturn Rings]
        MO -->|1/4| MS
        JS -->|1/4| SR
        JS -->|1/4| CP
        SR -->|1/4| CP
        SR -->|1/4| MS
        MS -->|1/4| CP
        MS -->|1/4| END[End]
    end
    
    subgraph Neutral["☄️ Neutral"]
        CP -->|1/4| END
        CP -->|1/4| END2[End]
    end
    
    style FM fill:#e1f5fe
    style NM fill:#e1f5fe
    style SE fill:#fff3e0
    style SF fill:#fff3e0
    style MR fill:#f3e5f5
    style VT fill:#f3e5f5
    style MO fill:#ffebee
    style JS fill:#ffebee
    style SR fill:#e8f5e8
    style MS fill:#e8f5e8
    style CP fill:#f5f5f5
```

## Design Balance Summary

| Form | Super Effective | Not Very Effective | Immune To | Resisted By | Self |
|------|----------------|-------------------|-----------|-------------|------|
| **Mars** | 3 (Terra, Venus, Self) | 2 (Jupiter, Saturn) | 0 | 3 (Luna, Jupiter, Saturn) | **1.5x** |
| **Jupiter** | 3 (Saturn, Sol, Luna) | 2 (Mercury, Self) | 0 | 1 (Terra immune) | **0.5x** |
| **Sol** | 3 (Luna, Terra, Venus) | 2 (Saturn, Mercury) | 0 | 2 (Mercury, Saturn) | 1.0x |
| **Luna** | 2 (Sol, Mars) | 2 (Terra, Venus) | 0 | 2 (Sol, Saturn) | 1.0x |
| **Mercury** | 2 (Sol, Terra) | 2 (Jupiter, Saturn) | 0 | 2 (Jupiter, Saturn) | 1.0x |
| **Venus** | 2 (Mars, Jupiter) | 1 (Terra) | 0 | 2 (Luna, Terra) | 1.0x |
| **Saturn** | 2 (Mercury, Luna) | 3 (Jupiter, Terra, Self) | 0 | 2 (Jupiter, Terra) | **0.25x** |
| **Terra** | 0 | 4 (Mars, Sol, Luna, Saturn) | **Jupiter** | 3 (Mars, Sol, Luna) | 1.0x |
| **Base** | 1 (Mercury) | 1 (Jupiter) | 0 | 1 (Jupiter) | 1.0x |

This chart creates clear strategic identities:
- **Mars** is the ultimate physical attacker but is countered by authority and time
- **Jupiter** is devastating but completely walled by Terra
- **Terra** is the ultimate wall but can't threaten anything offensively
- **Saturn** is a defensive powerhouse that specifically counters speed
- **Base** is flexible but never spectacular

The unique self-interactions (Mars 1.5x, Jupiter 0.5x, Saturn 0.25x) add texture without universal self-resistance.