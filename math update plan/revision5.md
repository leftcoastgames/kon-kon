# 📊 Stat Identity vs. Type Chart Alignment Analysis

Let me cross-reference your stat spreads against the type chart identities to see where they align and where they diverge.

## Stat Identity Analysis

```typescript
/** Extract strategic identity from stat spread */
function analyzeStatIdentity(caps: StatCaps) {
  const bst = Object.values(caps).reduce((a, b) => a + b, 0)
  const physicalOffense = caps.atk
  const specialOffense = caps.spa
  const physicalDefense = caps.def
  const specialDefense = caps.spd
  const speed = caps.spe
  
  // Determine archetype based on stat distribution
  const isGlassCannon = (physicalDefense < 130 || specialDefense < 140) && 
                        (physicalOffense > 170 || specialOffense > 170)
  const isWall = physicalDefense > 160 && specialDefense > 160
  const isFast = speed > 180
  const isBalanced = !isGlassCannon && !isWall
  
  return { bst, physicalOffense, specialOffense, physicalDefense, specialDefense, speed, 
           isGlassCannon, isWall, isFast, isBalanced }
}
```

## Complete Comparison

```mermaid
quadrantChart
    title Stat Identity vs Type Chart Identity
    x-axis "Type Chart: Defensive" --> "Type Chart: Offensive"
    y-axis "Stats: Defensive" --> "Stats: Offensive"
    "Terra": [0.1, 0.2]
    "Saturn": [0.2, 0.3]
    "Venus": [0.8, 0.2]
    "Base": [0.5, 0.5]
    "Luna": [0.6, 0.6]
    "Sol": [0.8, 0.7]
    "Mercury": [0.5, 0.8]
    "Jupiter": [0.4, 0.9]
    "Mars": [0.9, 0.9]
```

## Detailed Form-by-Form Analysis

| Form | Stats Say | Type Chart Says | Alignment | Issue |
|------|-----------|----------------|-----------|-------|
| **Terra** | Physical Wall<br/>(DEF 200, SPD 160) | Wall<br/>(3 resist, 1 immune) | ✅ **MATCH** | Perfect defensive identity |
| **Saturn** | Balanced Wall<br/>(DEF 175, SPD 175) | Wall<br/>(3 resist, heavy self-resist) | ✅ **MATCH** | Perfect defensive identity |
| **Mars** | Glass Cannon<br/>(ATK 200, DEF 110, SPD 135) | Glass Cannon<br/>(0 resist, 2 weak) | ✅ **MATCH** | Perfect offensive identity |
| **Base** | Balanced/Fast<br/>(150/140/150/140/170) | Neutral<br/>(0 weak, 1 resist) | ✅ **MATCH** | Safe, flexible identity |
| **Venus** | Defensive Special<br/>(DEF 145, SPD 165) | Glass Cannon<br/>(0 resist, 3 weak) | ❌ **MISMATCH** | Stats say tank, chart says fragile |
| **Sol** | Special Bulky<br/>(SPD 165, SPA 175) | Glass Cannon<br/>(0 resist, 3 weak) | ⚠️ **PARTIAL** | Decent special bulk, no resistances |
| **Jupiter** | Glass Cannon<br/>(SPA 200, DEF 120, SPD 140) | Balanced<br/>(2 resist, 1 weak) | ❌ **MISMATCH** | Stats say fragile, chart gives comfort |
| **Mercury** | Fast/Fragile<br/>(ATK 180, DEF 120, SPE 200) | Balanced<br/>(1 resist, 1 weak) | ⚠️ **PARTIAL** | Low defenses, but relatively balanced chart |
| **Luna** | Fast/Special Bulky<br/>(SPD 165, SPE 190) | Balanced<br/>(1 resist, 3 weak) | ⚠️ **PARTIAL** | Good special bulk, but weak to 3 things |

## The Core Problem: Venus

**Venus has the biggest mismatch:**
- **Stats**: 145 DEF (4th highest), 165 SPD (tied 2nd highest) → Defensive special attacker
- **Type Chart**: 0 resistances, 3 weaknesses (Sol, Mars, Terra) → Glass cannon

This is completely backwards. Venus should be one of the most defensively comfortable forms based on stats.

## Suggested Revisions

```typescript
/**
 * Revised type chart entries to better match stat identities.
 * Changes marked with // REVISED comments.
 */
export const REVISED_TYPE_CHART: Record<FormId, Partial<Record<FormId, EffectivenessValue>>> = {

  // ═══════════════════════════════════════════════════════════════
  // VENUS — REVISED to match defensive stats
  // Was: Glass cannon (no resistances, 3 weaknesses)
  // Now: Defensive with one clear weakness
  // ═══════════════════════════════════════════════════════════════
  
  // When VENUS attacks:
  venus: {
    mars: 2.0,      // Venus → Mars: 2.0x (Mars weak to Venus — love tames war)
    jupiter: 2.0,   // Venus → Jupiter: 2.0x (Jupiter weak to Venus — desire ensnares Zeus)
    // REVISED: Remove "terra: 0.5" — Venus can now harm Terra normally
    // REVISED: Remove "luna: 0.5" — Venus can now harm Luna normally
    // Venus → Venus: 1.0 (neutral)
    // Venus → Sol: 1.0 (neutral — was 2.0, now balanced)
    // Venus → Mercury: 1.0 (neutral)
    // Venus → Saturn: 1.0 (neutral)
    // Venus → Base: 1.0 (neutral)
  },

  // When others attack VENUS:
  // (These are entries in OTHER rows where venus is the defender)
  // REVISED: Mars → Venus: 2.0 (KEEP — war destroys beauty)
  // REVISED: Sol → Venus: 1.0 (CHANGED from 2.0 — nature endures sunlight)
  // REVISED: Terra → Venus: 1.0 (CHANGED from 2.0 — nature and earth are allies)
  // NEW: Luna → Venus: 0.5 (Venus resists Luna — gentle moonlight doesn't harm nature)
  // NEW: Mercury → Venus: 0.5 (Venus resists Mercury — the trickster can't easily harm love)

  // ═══════════════════════════════════════════════════════════════
  // JUPITER — REVISED to match glass cannon stats
  // Was: Balanced (2 resistances, 1 weakness)
  // Now: More fragile, fewer resistances
  // ═══════════════════════════════════════════════════════════════
  
  // When JUPITER attacks:
  jupiter: {
    saturn: 2.0,    // Jupiter → Saturn: 2.0x (KEEP — Zeus overthrew Kronos)
    sol: 2.0,       // Jupiter → Sol: 2.0x (KEEP — lightning blinds the radiant)
    luna: 2.0,      // Jupiter → Luna: 2.0x (KEEP — thunder disrupts tides)
    terra: 0.0,     // Jupiter → Terra: 0.0x (KEEP — IMMUNE: earth grounds lightning)
    // REVISED: Remove "mercury: 0.5" — Mercury no longer resists Jupiter
    jupiter: 0.5,   // Jupiter → Jupiter: 0.5x (KEEP — one storm disrupts another)
    base: 0.5,      // Jupiter → Base: 0.5x (KEEP — Base resists Jupiter)
    // Jupiter → Venus: 1.0 (neutral)
    // Jupiter → Mars: 1.0 (neutral)
  },

  // When others attack JUPITER:
  // REVISED: Mercury → Jupiter: 2.0 (CHANGED from 0.5 — the trickster outwits the king)
  // Venus → Jupiter: 2.0 (KEEP — desire ensnares Zeus)

  // ═══════════════════════════════════════════════════════════════
  // MERCURY — REVISED to match fragile stats
  // Was: Balanced (1 resistance, 1 weakness)
  // Now: More fragile, more weaknesses
  // ═══════════════════════════════════════════════════════════════
  
  // When MERCURY attacks:
  mercury: {
    sol: 2.0,       // Mercury → Sol: 2.0x (KEEP — Hermes stole from Apollo)
    terra: 2.0,     // Mercury → Terra: 2.0x (KEEP — metal shapes earth)
    // REVISED: Remove "jupiter: 0.5" — Jupiter no longer resists Mercury
    // REVISED: Remove "saturn: 0.5" — Saturn still resists, keep this
    saturn: 0.5,    // Mercury → Saturn: 0.5x (KEEP — Saturn resists Mercury)
    // Mercury → Venus: 1.0 (neutral)
    // Mercury → Mercury: 1.0 (neutral)
    // Mercury → Luna: 1.0 (neutral)
    // Mercury → Mars: 1.0 (neutral)
    // Mercury → Base: 1.0 (neutral)
  },

  // When others attack MERCURY:
  // REVISED: Jupiter → Mercury: 2.0 (CHANGED from 0.5 — Zeus catches the trickster)
  // Saturn → Mercury: 2.0 (KEEP — time binds the swift)
  // NEW: Venus → Mercury: 0.5 (Mercury resists Venus — actually this should be Venus resists Mercury... wait)
}
```

## Revised Complete Chart

```typescript
export const FINAL_TYPE_CHART: Record<FormId, Partial<Record<FormId, EffectivenessValue>>> = {

  // ═══════════════════════════════════════════════════════════════
  // When SOL attacks:
  // Identity: Special offense, moderate special defense
  // Offense: Strong vs Luna/Terra/Venus, resisted by Saturn/Mercury
  // Defense: Weak to Luna/Mercury/Jupiter, no resistances
  // ═══════════════════════════════════════════════════════════════
  sol: {
    luna: 2.0,      // Sol → Luna: 2.0x (Luna weak to Sol)
    terra: 2.0,     // Sol → Terra: 2.0x (Terra weak to Sol) — NOTE: Terra is wall but weak to Sol
    venus: 1.0,     // REVISED: Sol → Venus: 1.0x (neutral — nature endures sunlight)
    saturn: 0.5,    // Sol → Saturn: 0.5x (Saturn resists Sol)
    mercury: 0.5,   // Sol → Mercury: 0.5x (Mercury resists Sol)
    // Others: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When LUNA attacks:
  // Identity: Fast, special offense, decent special defense
  // Offense: Strong vs Sol/Mars, resisted by Terra/Saturn
  // Defense: Weak to Sol/Jupiter/Saturn, resists Venus
  // ═══════════════════════════════════════════════════════════════
  luna: {
    sol: 2.0,       // Luna → Sol: 2.0x (Sol weak to Luna)
    mars: 2.0,      // Luna → Mars: 2.0x (Mars weak to Luna)
    terra: 0.5,     // Luna → Terra: 0.5x (Terra resists Luna)
    saturn: 0.5,    // Luna → Saturn: 0.5x (Saturn resists Luna)
    venus: 0.5,     // REVISED: Luna → Venus: 0.5x (Venus resists Luna)
    // Others: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When MERCURY attacks:
  // Identity: Fast physical offense, fragile
  // Offense: Strong vs Sol/Terra, resisted by Saturn
  // Defense: Weak to Jupiter/Saturn, no resistances
  // ═══════════════════════════════════════════════════════════════
  mercury: {
    sol: 2.0,       // Mercury → Sol: 2.0x (Sol weak to Mercury)
    terra: 2.0,     // Mercury → Terra: 2.0x (Terra weak to Mercury)
    saturn: 0.5,    // Mercury → Saturn: 0.5x (Saturn resists Mercury)
    // REVISED: Removed "jupiter: 0.5" — Jupiter no longer resists Mercury
    // Others: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When VENUS attacks:
  // Identity: Defensive special attacker
  // Offense: Strong vs Mars/Jupiter, neutral vs most
  // Defense: Weak to Mars, resists Luna/Mercury
  // ═══════════════════════════════════════════════════════════════
  venus: {
    mars: 2.0,      // Venus → Mars: 2.0x (Mars weak to Venus — love tames war)
    jupiter: 2.0,   // Venus → Jupiter: 2.0x (Jupiter weak to Venus — desire ensnares Zeus)
    // REVISED: Removed "terra: 0.5" — Venus can now harm Terra normally
    // REVISED: Removed "luna: 0.5" — Venus can now harm Luna normally
    // Others: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When MARS attacks:
  // Identity: Physical glass cannon
  // Offense: Strong vs Terra/Venus, slightly strong vs self
  // Defense: Weak to Luna/Venus, no resistances
  // ═══════════════════════════════════════════════════════════════
  mars: {
    terra: 2.0,     // Mars → Terra: 2.0x (Terra weak to Mars)
    venus: 2.0,     // Mars → Venus: 2.0x (Venus weak to Mars — war destroys beauty)
    mars: 1.5,      // Mars → Mars: 1.5x (UNIQUE — war feeds war)
    jupiter: 0.5,   // Mars → Jupiter: 0.5x (Jupiter resists Mars)
    saturn: 0.5,    // Mars → Saturn: 0.5x (Saturn resists Mars)
    // Others: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When JUPITER attacks:
  // Identity: Special glass cannon
  // Offense: Strong vs Saturn/Sol/Luna, IMMUNE vs Terra
  // Defense: Weak to Venus/Mercury, resists self/Base
  // ═══════════════════════════════════════════════════════════════
  jupiter: {
    saturn: 2.0,    // Jupiter → Saturn: 2.0x (Saturn weak to Jupiter)
    sol: 2.0,       // Jupiter → Sol: 2.0x (Sol weak to Jupiter)
    luna: 2.0,      // Jupiter → Luna: 2.0x (Luna weak to Jupiter)
    terra: 0.0,     // Jupiter → Terra: 0.0x (Terra IMMUNE to Jupiter)
    mercury: 2.0,   // REVISED: Jupiter → Mercury: 2.0x (Mercury weak to Jupiter — Zeus catches trickster)
    jupiter: 0.5,   // Jupiter → Jupiter: 0.5x (UNIQUE — one storm disrupts another)
    base: 0.5,      // Jupiter → Base: 0.5x (Base resists Jupiter)
    // Others: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When SATURN attacks:
  // Identity: Defensive wall
  // Offense: Strong vs Mercury/Luna, resisted by Jupiter/Terra
  // Defense: Weak to Jupiter, resists Mars/Mercury/Self
  // ═══════════════════════════════════════════════════════════════
  saturn: {
    mercury: 2.0,   // Saturn → Mercury: 2.0x (Mercury weak to Saturn)
    luna: 2.0,      // Saturn → Luna: 2.0x (Luna weak to Saturn)
    jupiter: 0.5,   // Saturn → Jupiter: 0.5x (Jupiter resists Saturn)
    terra: 0.5,     // Saturn → Terra: 0.5x (Terra resists Saturn)
    saturn: 0.25,   // Saturn → Saturn: 0.25x (UNIQUE — heavily resists itself)
    // Others: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When TERRA attacks:
  // Identity: Physical wall with some offense
  // Offense: Strong vs Venus only
  // Defense: Weak to Sol/Mercury/Mars, resists Luna/Venus/Saturn, IMMUNE to Jupiter
  // ═══════════════════════════════════════════════════════════════
  terra: {
    venus: 2.0,     // Terra → Venus: 2.0x (Venus weak to Terra — earth controls foundation)
    // REVISED: Remove "venus: 2.0" — wait, this should stay since Venus is now more defensive
    // Actually, if Venus is defensive, maybe Terra shouldn't be super effective against it
    // Let me reconsider...
    
    // Actually, keeping terra: { venus: 2.0 } makes sense because:
    // 1. Terra is a wall that can threaten Venus specifically
    // 2. This gives Terra SOME offensive presence
    // 3. It creates an interesting dynamic where the wall can threaten the tank
    
    venus: 2.0,     // Terra → Venus: 2.0x (KEEP — earth controls nature's foundation)
    // Others: 1.0 (neutral)
  },

  // ═══════════════════════════════════════════════════════════════
  // When BASE attacks:
  // Identity: Balanced, fast, safe
  // Offense: No special matchups
  // Defense: No weaknesses, resists Jupiter
  // ═══════════════════════════════════════════════════════════════
  base: {
    // All: 1.0 (neutral) — Base is the "Normal" equivalent
  }
}
```

## Revised Defensive Profiles

| Form | Weak To | Resists | Immune To | Matches Stats? |
|------|---------|---------|-----------|---------------|
| **Terra** | Sol, Mercury, Mars | Luna, Venus, Saturn | Jupiter | ✅ Wall identity |
| **Saturn** | Jupiter | Mars, Mercury, Self (0.25x) | — | ✅ Wall identity |
| **Mars** | Luna, Venus | Nothing | — | ✅ Glass cannon |
| **Base** | Nothing | Jupiter | — | ✅ Safe/neutral |
| **Venus** | Mars | Luna, Mercury | — | ✅ NOW matches defensive stats |
| **Sol** | Luna, Mercury, Jupiter | Nothing | — | ⚠️ High SPD but no resistances |
| **Jupiter** | Venus, Mercury | Self (0.5x), Base | — | ✅ NOW matches glass cannon |
| **Mercury** | Jupiter, Saturn | Nothing | — | ✅ NOW matches fragile stats |
| **Luna** | Sol, Jupiter, Saturn | Venus | — | ⚠️ Good SPD, only 1 resistance |

## Remaining Minor Tensions

**Sol (165 SPD, no resistances):**
- Sol has the 2nd highest SpD but takes full damage from all special sources
- This can work: high SpD gives baseline bulk, but no type advantage
- Alternative: Add one special resistance (e.g., resists Luna 0.5x)

**Luna (165 SPD, 190 SPE, only 1 resistance):**
- Luna has good special bulk and speed, but is weak to 3 things
- The speed helps it outpace threats before they hit
- The Venus resistance helps against special attackers

**Verdict:** The revised chart much better matches your stat identities. The major fix was Venus — it now properly reflects its defensive stats with 2 resistances and only 1 weakness (Mars).

Would you like me to make additional adjustments to Sol or Luna to give them more defensive presence, or are you happy with the current balance where their stats provide bulk without type resistances?