# 🔧 Corrected Type Chart

You're absolutely right — I was reading the chart backwards. Let me be crystal clear about the direction:

```typescript
// TYPE_CHART[ATTACKER][DEFENDER] = value
// When ATTACKER hits DEFENDER, damage × value

// Example: TYPE_CHART["mars"]["terra"] = 2.0
// → Mars attacks Terra, Terra takes 2.0x damage
// → Terra is WEAK to Mars (Mars has the advantage)

// Example: TYPE_CHART["jupiter"]["terra"] = 0.0  
// → Jupiter attacks Terra, Terra takes 0x damage
// → Terra is IMMUNE to Jupiter (Jupiter is walled)

// The KEY distinction:
// If I write sol: { luna: 2.0 } — that's SOL being strong against LUNA
// If I write luna: { sol: 0.5 } — that's LUNA being weak when attacking SOL
// These are DIFFERENT relationships!
```

## The Corrected Chart

```typescript
/**
 * The celestial type chart — mythology-informed effectiveness matrix.
 * 
 * DIRECTION: TYPE_CHART[ATTACKER][DEFENDER] = multiplier when ATTACKER hits DEFENDER
 * 
 * To find what a form is WEAK to: look for entries where that form is the DEFENDER with value > 1.0
 * To find what a form RESISTS: look for entries where that form is the DEFENDER with value < 1.0
 * To find what a form is IMMUNE to: look for entries where that form is the DEFENDER with value = 0.0
 * 
 * Mythological basis: Greco-Roman planetary deities
 */
export type EffectivenessValue = 0 | 0.25 | 0.5 | 1 | 1.5 | 2 | 4

export const TYPE_CHART: Record<FormId, Partial<Record<FormId, EffectivenessValue>>> = {

  // ═══════════════════════════════════════════════════════════════
  // When SOL (Apollo) attacks:
  // The sun's radiance dispels darkness, scorches earth, withers nature
  // But tricksters evade light, and restriction dims the sun
  // ═══════════════════════════════════════════════════════════════
  sol: {
    luna: 2.0,      // Sol → Luna: 2.0x (Luna is weak to Sol's radiance)
    terra: 2.0,     // Sol → Terra: 2.0x (Terra is weak to Sol's scorching heat)
    venus: 2.0,     // Sol → Venus: 2.0x (Venus is weak to Sol's withering light)
    saturn: 0.5,    // Sol → Saturn: 0.5x (Saturn resists Sol — restriction dims the sun)
    mercury: 0.5,   // Sol → Mercury: 0.5x (Mercury resists Sol — the trickster evades light)
    // Sol → Sol: 1.0 (neutral)
    // Sol → Jupiter: 1.0 (neutral)  
    // Sol → Mars: 1.0 (neutral)
    // Sol → Base: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When LUNA (Artemis) attacks:
  // The moon eclipses the sun, the huntress's calm overcomes the warrior's rage
  // But earth absorbs tidal forces, and time controls lunar cycles
  // ═══════════════════════════════════════════════════════════════
  luna: {
    sol: 2.0,       // Luna → Sol: 2.0x (Sol is weak to Luna — moon eclipses sun)
    mars: 2.0,      // Luna → Mars: 2.0x (Mars is weak to Luna — calm overcomes rage)
    terra: 0.5,     // Luna → Terra: 0.5x (Terra resists Luna — earth absorbs tides)
    saturn: 0.5,    // Luna → Saturn: 0.5x (Saturn resists Luna — time controls cycles)
    // Luna → Luna: 1.0 (neutral)
    // Luna → Mercury: 1.0 (neutral)
    // Luna → Venus: 1.0 (neutral)
    // Luna → Jupiter: 1.0 (neutral)
    // Luna → Base: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When MERCURY (Hermes) attacks:
  // The trickster stole from the sun, metal tools shape the earth
  // But the king catches the trickster, restriction binds swift feet
  // ═══════════════════════════════════════════════════════════════
  mercury: {
    sol: 2.0,       // Mercury → Sol: 2.0x (Sol is weak to Mercury — Hermes stole from Apollo)
    terra: 2.0,     // Mercury → Terra: 2.0x (Terra is weak to Mercury — metal shapes earth)
    jupiter: 0.5,   // Mercury → Jupiter: 0.5x (Jupiter resists Mercury — Zeus caught Hermes)
    saturn: 0.5,    // Mercury → Saturn: 0.5x (Saturn resists Mercury — restriction binds the swift)
    // Mercury → Mercury: 1.0 (neutral)
    // Mercury → Luna: 1.0 (neutral)
    // Mercury → Venus: 1.0 (neutral)
    // Mercury → Mars: 1.0 (neutral)
    // Mercury → Base: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When VENUS (Aphrodite) attacks:
  // Love tames the god of war, desire ensnares even the king of gods
  // But earth is the source of all nature, and the virgin resists love
  // ═══════════════════════════════════════════════════════════════
  venus: {
    mars: 2.0,      // Venus → Mars: 2.0x (Mars is weak to Venus — love tames war)
    jupiter: 2.0,   // Venus → Jupiter: 2.0x (Jupiter is weak to Venus — desire ensnares Zeus)
    terra: 0.5,     // Venus → Terra: 0.5x (Terra resists Venus — earth is the source of nature)
    luna: 0.5,      // Venus → Luna: 0.5x (Luna resists Venus — Artemis resists love)
    // Venus → Venus: 1.0 (neutral)
    // Venus → Sol: 1.0 (neutral)
    // Venus → Saturn: 1.0 (neutral)
    // Venus → Mercury: 1.0 (neutral)
    // Venus → Base: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When MARS (Ares) attacks:
  // War ravages the land, destroys beauty, feeds on conflict itself
  // But the king disciplines the warrior, time outlasts brief violence
  // ═══════════════════════════════════════════════════════════════
  mars: {
    terra: 2.0,     // Mars → Terra: 2.0x (Terra is weak to Mars — war ravages the land)
    venus: 2.0,     // Mars → Venus: 2.0x (Venus is weak to Mars — war destroys beauty)
    mars: 1.5,      // Mars → Mars: 1.5x (UNIQUE — war feeds war, conflict intensifies)
    jupiter: 0.5,   // Mars → Jupiter: 0.5x (Jupiter resists Mars — Zeus disciplines Ares)
    saturn: 0.5,    // Mars → Saturn: 0.5x (Saturn resists Mars — time outlasts violence)
    // Mars → Sol: 1.0 (neutral)
    // Mars → Luna: 1.0 (neutral)
    // Mars → Mercury: 1.0 (neutral)
    // Mars → Base: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When JUPITER (Zeus) attacks:
  // The king's thunder overthrows his father, blinds the radiant, disrupts the tides
  // But earth grounds all lightning, the trickster evades authority
  // ═══════════════════════════════════════════════════════════════
  jupiter: {
    saturn: 2.0,    // Jupiter → Saturn: 2.0x (Saturn is weak to Jupiter — Zeus overthrew Kronos)
    sol: 2.0,       // Jupiter → Sol: 2.0x (Sol is weak to Jupiter — lightning blinds the radiant)
    luna: 2.0,      // Jupiter → Luna: 2.0x (Luna is weak to Jupiter — thunder disrupts tides)
    terra: 0.0,     // Jupiter → Terra: 0.0x (Terra is IMMUNE — earth grounds all lightning)
    mercury: 0.5,   // Jupiter → Mercury: 0.5x (Mercury resists Jupiter — trickster evades authority)
    jupiter: 0.5,   // Jupiter → Jupiter: 0.5x (UNIQUE — one storm disrupts another)
    base: 0.5,      // Jupiter → Base: 0.5x (Base resists Jupiter — neutrality resists authority)
    // Jupiter → Venus: 1.0 (neutral)
    // Jupiter → Mars: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When SATURN (Kronos) attacks:
  // Time devours the swift, controls the lunar cycles
  // But the son overthrew the father, and the mother is beyond his power
  // ═══════════════════════════════════════════════════════════════
  saturn: {
    mercury: 2.0,   // Saturn → Mercury: 2.0x (Mercury is weak to Saturn — time/restriction binds the swift)
    luna: 2.0,      // Saturn → Luna: 2.0x (Luna is weak to Saturn — time controls lunar cycles)
    jupiter: 0.5,   // Saturn → Jupiter: 0.5x (Jupiter resists Saturn — son overcame father)
    terra: 0.5,     // Saturn → Terra: 0.5x (Terra resists Saturn — Gaia was beyond Kronos)
    saturn: 0.25,   // Saturn → Saturn: 0.25x (UNIQUE — restriction upon restriction is heavily diminished)
    // Saturn → Mars: 1.0 (neutral)
    // Saturn → Sol: 1.0 (neutral)
    // Saturn → Venus: 1.0 (neutral)
    // Saturn → Base: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When TERRA (Gaia) attacks:
  // The primordial mother controls the foundation nature depends upon
  // But has almost no offensive presence — her power is in enduring
  // ═══════════════════════════════════════════════════════════════
  terra: {
    venus: 2.0,     // Terra → Venus: 2.0x (Venus is weak to Terra — earth controls nature's foundation)
    // Terra → everything else: 1.0 (neutral)
    // Terra → Terra: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When BASE attacks:
  // The formless foundation — pure neutral, no special properties
  // ═══════════════════════════════════════════════════════════════
  base: {
    // Base → everything: 1.0 (neutral)
    // Base is the "Normal" type equivalent — no offensive presence
  }
}
```

## Defensive Profiles (Reading the Chart Correctly)

```typescript
/**
 * Read the chart from the DEFENDER's perspective to understand their defensive profile.
 * 
 * To find what X is weak to: search all rows for "X: value > 1.0"
 * To find what X resists: search all rows for "X: value < 1.0"
 * To find what X is immune to: search all rows for "X: value = 0.0"
 */

export function getDefensiveProfile(form: FormId) {
  const weaknesses: { attacker: FormId; multiplier: number }[] = []
  const resistances: { attacker: FormId; multiplier: number }[] = []
  const immunities: { attacker: FormId }[] = []

  for (const [attacker, matchups] of Object.entries(TYPE_CHART)) {
    const value = (matchups as Record<string, EffectivenessValue>)[form]
    
    if (value === undefined) continue
    
    if (value === 0) {
      immunities.push({ attacker: attacker as FormId })
    } else if (value > 1) {
      weaknesses.push({ attacker: attacker as FormId, multiplier: value })
    } else if (value < 1) {
      resistances.push({ attacker: attacker as FormId, multiplier: value })
    }
  }

  return { weaknesses, resistances, immunities }
}

// Example: What is TERRA weak to?
// Search all rows for "terra: value > 1.0":
// - sol: { terra: 2.0 }  → Terra is weak to Sol
// - mercury: { terra: 2.0 } → Terra is weak to Mercury  
// - mars: { terra: 2.0 }  → Terra is weak to Mars
// Result: Terra is weak to Sol, Mercury, and Mars

// What does TERRA resist?
// Search all rows for "terra: value < 1.0":
// - luna: { terra: 0.5 }   → Terra resists Luna
// - venus: { terra: 0.5 }  → Terra resists Venus
// - saturn: { terra: 0.5 } → Terra resists Saturn
// - jupiter: { terra: 0.0 } → Terra is IMMUNE to Jupiter
// Result: Terra resists Luna, Venus, Saturn, and is IMMUNE to Jupiter
```

## Complete Defensive Analysis

| Form | Weak To (takes 2.0x) | Resists (takes 0.5x or less) | Immune To (takes 0x) | Self-Interaction |
|------|---------------------|----------------------------|--------------------|-----------------|
| **Sol** | Luna, Mercury, Jupiter | Nothing | Nothing | 1.0 (neutral) |
| **Luna** | Sol, Jupiter, Saturn | Venus | Nothing | 1.0 (neutral) |
| **Mercury** | Saturn | Jupiter | Nothing | 1.0 (neutral) |
| **Venus** | Sol, Mars, Terra | Nothing | Nothing | 1.0 (neutral) |
| **Mars** | Luna, Venus | Nothing | Nothing | **1.5** (weak to self) |
| **Jupiter** | Venus | Mercury, **Self** | Nothing | **0.5** (resists self) |
| **Saturn** | Jupiter | Mars, Mercury, **Self** | Nothing | **0.25** (heavily resists self) |
| **Terra** | Sol, Mercury, Mars | Luna, Venus, Saturn | **Jupiter** | 1.0 (neutral) |
| **Base** | Nothing | Jupiter | Nothing | 1.0 (neutral) |

## Complete Offensive Analysis

| Form | Super Effective (deals 2.0x) | Resisted By (deals 0.5x) | Walled By (deals 0x) | Self-Interaction |
|------|---------------------------|------------------------|--------------------|-----------------|
| **Sol** | Luna, Terra, Venus | Saturn, Mercury | Nothing | 1.0 (neutral) |
| **Luna** | Sol, Mars | Terra, Saturn | Nothing | 1.0 (neutral) |
| **Mercury** | Sol, Terra | Jupiter, Saturn | Nothing | 1.0 (neutral) |
| **Venus** | Mars, Jupiter | Terra, Luna | Nothing | 1.0 (neutral) |
| **Mars** | Terra, Venus, **Self** | Jupiter, Saturn | Nothing | **1.5** (strong vs self) |
| **Jupiter** | Saturn, Sol, Luna | Mercury, **Self**, Base | **Terra** | **0.5** (weak vs self) |
| **Saturn** | Mercury, Luna | Jupiter, Terra, **Self** | Nothing | **0.25** (heavily weak vs self) |
| **Terra** | Venus | Nothing | Nothing | 1.0 (neutral) |
| **Base** | Nothing | Nothing | Nothing | 1.0 (neutral) |

## Strategic Identity Summary

```mermaid
quadrantChart
    title Form Strategic Identities
    x-axis "Pure Defense" --> "Pure Offense"
    y-axis "Many Weaknesses" --> "Few Weaknesses"
    "Terra": [0.1, 0.7]
    "Saturn": [0.25, 0.8]
    "Base": [0.5, 0.9]
    "Jupiter": [0.7, 0.4]
    "Luna": [0.5, 0.5]
    "Mercury": [0.6, 0.5]
    "Sol": [0.8, 0.2]
    "Venus": [0.7, 0.2]
    "Mars": [0.9, 0.1]
```

**Archetypes:**
- **Glass Cannons** (Sol, Venus, Mars): Devastating offense, no resistances, multiple weaknesses
- **Walls** (Terra, Saturn): Multiple resistances, minimal offense, few weaknesses  
- **Balanced** (Luna, Mercury, Jupiter): Moderate offense and defense
- **Safe/Neutral** (Base): No weaknesses, one resistance, no offensive presence

## Mythological Relationship Map

```mermaid
flowchart TD
    subgraph Offense["⚔️ Who Beats Whom (2.0x)"]
        SOL -->|dispels| LUNA
        SOL -->|scorches| TERRA
        SOL -->|withers| VENUS
        
        LUNA -->|eclipses| SOL
        LUNA -->|calms| MARS
        
        MERCURY -->|steals from| SOL
        MERCURY -->|shapes| TERRA
        
        VENUS -->|tames| MARS
        VENUS -->|ensnares| JUPITER
        
        MARS -->|ravages| TERRA
        MARS -->|destroys| VENUS
        
        JUPITER -->|overthrew| SATURN
        JUPITER -->|blinds| SOL
        JUPITER -->|disrupts| LUNA
        
        SATURN -->|binds| MERCURY
        SATURN -->|controls| LUNA
        
        TERRA -->|foundation| VENUS
    end
    
    subgraph Immunity["🛡️ Immunities"]
        TERRA -.->|grounds| JUPITER
    end
```

## Verification Function

```typescript
/** Verify the chart is balanced — every form should have strengths and weaknesses. */
export function verifyChartBalance(): void {
  const forms = Object.keys(TYPE_CHART) as FormId[]
  
  for (const form of forms) {
    const { weaknesses, resistances, immunities } = getDefensiveProfile(form)
    
    console.log(`\n${form.toUpperCase()}:`)
    console.log(`  Weak to: ${weaknesses.map(w => `${w.attacker} (${w.multiplier}x)`).join(", ") || "NONE"}`)
    console.log(`  Resists: ${resistances.map(r => `${r.attacker} (${r.multiplier}x)`).join(", ") || "NONE"}`)
    console.log(`  Immune to: ${immunities.map(i => i.attacker).join(", ") || "NONE"}`)
    
    // Count offensive presence
    const offense = TYPE_CHART[form]
    const superEffective = Object.entries(offense).filter(([_, v]) => (v as number) > 1).length
    const resisted = Object.entries(offense).filter(([_, v]) => (v as number) < 1).length
    
    console.log(`  Super effective: ${superEffective} matchups`)
    console.log(`  Resisted by: ${resisted} matchups`)
  }
}
```

This chart now has clear directional consistency and mythological grounding. Each form has a distinct strategic identity — no universal self-resistance, and the relationships create interesting rock-paper-scissors dynamics.