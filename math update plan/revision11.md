# 🎯 Comprehensive Gap Analysis

Let me go through everything we've designed and identify what's still missing.

## ✅ What We HAVE Built

```mermaid
mindmap
  root((Completed Systems))
    Core Stats
      Stat Caps 0-255
      Growth Curves
      HP Formula
      HP Transformation
    Type System
      9x9 Chart
      Mythology-Based
      Terra Immune to Jupiter
      Unique Self-Interactions
    Damage
      Base Formula
      Type Multipliers
      Stat Stages
      Penetration
    Design Concepts
      Curses
      Weather
      Terrain
      Channeler
      Weight System
      Stone Mastery
    Testing
      Battle Simulator
      Ecosystem Audit
      One-Hit KO Detection
      Win Rate Analysis
```

## ❌ What We're MISSING

Here's everything we discussed but haven't fully implemented:

---

### 🔴 Critical — Needed for Basic Battles

#### 1. **PP/Resource System for Spirit Moves**
We mentioned PP but never specified:
- How many uses per move?
- What happens when PP runs out?
- Is there a "Struggle" fallback?
- How PP restores (between battles? items?)

```typescript
// What we need:
interface MoveSlot {
  move: SpiritMove
  currentPp: number
  maxPp: number
}

// Questions to answer:
// - Base PP per move power? (100 power = 10 PP?)
// - PP restoration mechanics?
// - Struggle damage formula?
```

#### 2. **Priority System Implementation**
We listed priority values but never specified the turn resolution:

```typescript
// What we need:
type Priority = -3 | -2 | -1 | 0 | 1 | 2 | 3 | 4 | 5

// Turn order resolution:
// 1. Compare priority (higher goes first)
// 2. If same priority, compare speed
// 3. If same speed... coin flip? Deterministic?

// Questions:
// - What move types get what priorities?
// - How does this interact with channeler actions?
// - Does transformation have priority?
```

#### 3. **Weight Speed Calculation**
We said weight reduces speed but never specified the formula:

```typescript
// What we need:
// Option A: Subtractive
effectiveSpeed = baseSpeed - totalWeight

// Option B: Multiplicative  
effectiveSpeed = baseSpeed × (1 - weight/100)

// Option C: Diminishing returns
effectiveSpeed = baseSpeed × (1 / (1 + weight/50))

// Questions:
// - Can speed go below 1?
// - Does weight affect priority moves?
// - Channeler base speed is 200 — how much can weight reduce it?
```

#### 4. **Stat Stage Full Implementation**
We have the multiplier formula but need the complete system:

```typescript
// What we need:
interface StatStages {
  atk: number  // -6 to +6
  def: number
  spa: number
  spd: number
  spe: number
  accuracy: number
  evasion: number
  critical: number // 0 to +5
}

// Questions:
// - How are stages applied? (Move effect? Channeler action?)
// - Do stages reset on transformation? (We said NO — they persist)
// - How do stages interact with curse effects that also modify stats?
// - Stage caps and flooring
```

#### 5. **Battle Turn Structure**
The full turn resolution order:

```typescript
// What we need:
enum TurnPhase {
  StartOfTurn,      // Weather damage, curse damage, etc.
  ChannelerAction,  // Channeler acts (transform, item, support move)
  SpiritAction,     // Spirit acts (attack, setup move)
  EndOfTurn,        // Weather/terrain updates, curse damage
}

// Questions:
// - Can channeler and spirit act in the same turn?
// - Where does transformation fit?
// - How does the opponent's turn interleave?
// - What happens with priority moves?
```

#### 6. **Fainting & Battle End Conditions**

```typescript
// What we need:
// - Spirit HP reaches 0 → spirit faints
// - What happens next? Battle ends? Channeler can revive?
// - Win/loss conditions
// - What if both faint simultaneously?
// - Can the channeler be "defeated" somehow?
```

#### 7. **Complete Battle State**

```typescript
// What we need:
interface BattleState {
  turn: number
  weather: WeatherState
  terrain: TerrainState
  
  playerSpirit: {
    currentForm: FormId
    currentHp: number
    maxHp: number
    statStages: StatStages
    curses: Curse[]
    volatileEffects: VolatileEffect[]
    moveSlots: MoveSlot[] // Current form's moves
  }
  
  playerChanneler: {
    speed: number
    actionHistory: Record<string, number>
    itemSlots: ChannelerItemSlot[]
    moveSlots: ChannelerMoveSlot[]
  }
  
  opponentSpirit: { /* Same as player */ }
  opponentChanneler: { /* Same as player */ }
  
  log: BattleLogEntry[]
}
```

---

### 🟡 Important — Needed for Full Game

#### 8. **Curse System Implementation**
We designed curse types but need the full implementation:

```typescript
// Missing:
// - Curse application timing (on hit? separate action?)
// - Curse duration tracking
// - Curse damage calculation
// - Curse resistance formula
// - Cure mechanics
// - Interaction with form transformation (persists)
// - Visual/audio feedback hooks
```

#### 9. **Weather/Terrain Full Implementation**
```typescript
// Missing:
// - How weather is set (channeler move? item? ability?)
// - Weather transition roll timing
// - Weather damage calculation
// - Terrain setting and effects
// - Stacking rules (can weather + terrain coexist?)
// - Item effects that extend duration
```

#### 10. **Channeler Accuracy Decay Implementation**
```typescript
// Missing:
// - Exact decay formula per move type
// - Reset conditions (new battle? rest? items?)
// - UI feedback for current accuracy
// - Minimum accuracy floor
// - Interaction with weight (heavy = less accurate?)
```

#### 11. **Form Transformation Full Implementation**
```typescript
// Missing:
// - What exactly carries over (stat stages: YES, curses: YES)
// - What doesn't carry over (volatile effects? terrain?)
// - Move slot swapping logic
// - Ability change handling
// - HP percentage preservation calculation
// - Can't transform if... (cursed? fainted?)
```

#### 12. **Experience & Leveling**
```typescript
// Missing:
// - XP gain formula (defeat enemy, based on level difference?)
// - Level-up stat recalculation
// - XP for losing battles (partial?)
// - Multi-spirit XP distribution (if applicable)
// - Stone mastery XP vs overall level XP
```

#### 13. **Move Learning & Upgrade System**
```typescript
// Missing:
// - How new moves are learned (stone level? quests?)
// - Move upgrade mechanics
// - Move swap restrictions
// - Base form starting moves
// - Move compatibility across forms
```

#### 14. **Item System Implementation**
```typescript
// Missing:
// - Complete item list with effects
// - Item use timing (channeler's turn?)
// - One-use per battle enforcement
// - Item pouch capacity expansion
// - Item weight calculations
```

---

### 🟢 Nice to Have — Future Polish

#### 15. **Ability Implementation**
#### 16. **Curse Resistance Calculation**
#### 17. **Critical Hit Rate Determination**
#### 18. **Multiple Spirits/Party System**
#### 19. **Escape/Run Mechanics**
#### 20. **Multi-Battle Formats**

---

## 📊 Priority Matrix

```mermaid
quadrantChart
    title Implementation Priority
    x-axis "Low Urgency" --> "High Urgency"
    y-axis "Low Complexity" --> "High Complexity"
    "Turn Structure": [0.9, 0.8]
    "Battle State": [0.9, 0.7]
    "Stat Stages": [0.8, 0.5]
    "Priority System": [0.8, 0.3]
    "PP System": [0.7, 0.3]
    "Weight Speed": [0.7, 0.2]
    "Fainting": [0.6, 0.3]
    "Transformation": [0.5, 0.6]
    "Curses": [0.4, 0.8]
    "Weather/Terrain": [0.4, 0.7]
    "Channeler Decay": [0.3, 0.4]
    "XP/Leveling": [0.3, 0.5]
    "Move Learning": [0.2, 0.6]
    "Items": [0.2, 0.5]
```

## 🎯 Recommended Next Steps

Based on dependency order, I'd suggest tackling these in sequence:

### Phase 1: Core Battle Loop (Can't play without these)
1. **Battle Turn Structure** — How a turn actually resolves
2. **Priority System** — Turn order within a phase
3. **PP/Resource System** — Move usage limits
4. **Weight Speed Formula** — Finalize the math
5. **Fainting & Battle End** — Win/loss conditions
6. **Complete Battle State** — The data structure that runs it all

### Phase 2: The Transformation Hook (Core to your game's identity)
7. **Form Transformation Implementation** — The full mechanic
8. **Stat Stage Persistence** — How stages carry through transforms
9. **Move Slot Swapping** — How the moveset changes

### Phase 3: The Support Layer
10. **Channeler Accuracy Decay** — Your unique anti-spam mechanic
11. **Curse System** — Status effects
12. **Weather/Terrain** — Environmental effects

### Phase 4: Progression
13. **XP & Leveling**
14. **Move Learning**
15. **Item System**

---

## 🤔 Questions to Resolve Before Implementation

1. **Turn Structure**: Can the channeler AND spirit both act in one turn? Or is it "choose one action per turn"?

2. **PP Design**: 
   - Should stronger moves have less PP? (100 power = 5 PP, 50 power = 15 PP?)
   - Or flat PP across all moves?

3. **Weight Formula**: 
   - Subtractive (Speed 200 - Weight 50 = 150)?
   - Or multiplicative (Speed 200 × (1 - 50/100) = 100)?
   - What feels right for your game?

4. **Transformation Cost**: 
   - Spirit loses their turn — is that the ONLY cost?
   - Or does it also consume some resource (PP? Channeler accuracy?)

5. **Battle Format**: 
   - Is it always 1v1 (one spirit vs one spirit)?
   - Or can enemies have multiple spirits?
   - How does the channeler factor into enemy teams?

What would you like to tackle first? I'd recommend starting with the **Battle Turn Structure** since everything else depends on knowing how a turn actually flows.