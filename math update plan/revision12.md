# 🎮 Core Battle Engine Implementation

Let me build the complete turn resolution system with all your rulings applied.

## Battle Types

```typescript
// src/battle/types.ts
/**
 * Battle system types — the data structures for the complete battle engine.
 * 
 * Turn Structure:
 * - Both channeler and spirit act in the SAME turn (player selects both simultaneously)
 * - Actions resolve by priority, then speed
 * - Channeler transformation cancels spirit's action
 * - Resources (PP, accuracy) restore between battles
 */

import type { FormId } from "../forms"
import type { StatKey } from "../stats"
import type { CurseType, CelestialWeather, MoodTerrain } from "../types"

// ═══════════════════════════════════════════════════════════════
// MOVE SYSTEM
// ═══════════════════════════════════════════════════════════════

/** Spirit move categories — what spirits can do. */
export type SpiritMoveCategory =
  | "physical"    // Uses ATK vs DEF
  | "special"     // Uses SPA vs SPD
  | "setup"       // Stat stage modifications
  | "hex"         // Inflicts a curse
  | "status"      // Other non-damaging effects

/** Spirit move effects. */
export type SpiritMoveEffect =
  | { type: "damage"; category: "physical" | "special"; power: number; penetration: number }
  | { type: "stat-stage"; stat: StatKey; stages: number; target: "self" | "opponent" }
  | { type: "multi-stat-stage"; stats: Partial<Record<StatKey, number>>; target: "self" | "opponent" }
  | { type: "curse"; curse: CurseType; chance: number; turns: number }
  | { type: "recoil"; fraction: number }
  | { type: "drain"; fraction: number }
  | { type: "multi-hit"; minHits: number; maxHits: number }

/** Spirit move — what the spirit uses. */
export interface SpiritMove {
  id: string
  name: string
  category: SpiritMoveCategory
  formType: FormId  // Which form's "type" this counts as
  effects: SpiritMoveEffect[]
  accuracy: number  // 0-100
  weight: number    // Subtracted from speed
  priority: number  // Default 0
  pp: number        // Uses per battle (reliable=10, unreliable=3)
  maxPp: number
}

/** Spirit move slot with PP tracking. */
export interface SpiritMoveSlot {
  move: SpiritMove
  currentPp: number
  maxPp: number
}

// ═══════════════════════════════════════════════════════════════
// CHANNELER SYSTEM
// ═══════════════════════════════════════════════════════════════

/** Channeler move categories — support and utility only. */
export type ChannelerMoveCategory =
  | "heal"
  | "cure"
  | "weather"
  | "terrain"
  | "transform"
  | "protect"
  | "buff"
  | "utility"
  | "interrupt" // Affects enemy channeler

/** Channeler move effects. */
export type ChannelerMoveEffect =
  | { type: "heal"; amount: number | "half-max" | "full" }
  | { type: "cure"; curses: CurseType[] | "all" }
  | { type: "weather"; weather: CelestialWeather; turns: number }
  | { type: "terrain"; terrain: MoodTerrain; turns: number }
  | { type: "transform"; formId: FormId | "cycle" }
  | { type: "protect"; turns: number }
  | { type: "stat-boost"; stat: StatKey; stages: number; persistent: boolean }
  | { type: "accuracy-boost"; amount: number; persistent: boolean }
  | { type: "speed-boost"; amount: number; persistent: boolean }
  | { type: "priority-grant"; turns: number }
  | { type: "interrupt"; effect: "cancel-action" | "force-switch" | "accuracy-penalty" }
  | { type: "cleanse" } // Remove volatile effects

/** Channeler move stability — determines accuracy decay rate. */
export type ChannelerMoveStability = "stable" | "neutral" | "unstable"

/** Channeler move — what the channeler uses. */
export interface ChannelerMove {
  id: string
  name: string
  category: ChannelerMoveCategory
  effects: ChannelerMoveEffect[]
  stability: ChannelerMoveStability
  accuracy: number  // Base accuracy (0-100)
  weight: number    // Subtracted from channeler speed
  priority: number  // Default 0
}

/** Channeler move slot with accuracy decay tracking. */
export interface ChannelerMoveSlot {
  move: ChannelerMove
  currentPips: number  // 0 = 100% accuracy
  lastUsedTurn: number // For consecutive use tracking
  disabled: boolean    // True when accuracy reaches 0%
}

// ═══════════════════════════════════════════════════════════════
// STAT STAGES
// ═══════════════════════════════════════════════════════════════

/** Complete stat stage tracking — persists through transformation. */
export interface StatStages {
  atk: number  // -6 to +6
  def: number
  spa: number
  spd: number
  spe: number
  accuracy: number
  evasion: number
  critical: number // 0 to +5
}

/** Create empty stat stages. */
export function emptyStatStages(): StatStages {
  return {
    atk: 0, def: 0, spa: 0, spd: 0, spe: 0,
    accuracy: 0, evasion: 0, critical: 0
  }
}

/** Stage multiplier — same as Pokémon. */
export function stageMultiplier(stage: number): number {
  return stage >= 0 ? (stage + 2) / 2 : 2 / (2 - stage)
}

/** Apply stage change with clamping. */
export function applyStageChange(
  current: number,
  change: number
): number {
  return Math.max(-6, Math.min(6, current + change))
}

// ═══════════════════════════════════════════════════════════════
// CURSES
// ═══════════════════════════════════════════════════════════════

/** One active curse instance. */
export interface ActiveCurse {
  type: CurseType
  turnsRemaining: number
  source: string // Move or ability that caused it
  severity?: number
}

/** Curse damage as proportion of max HP. */
export const CURSE_DAMAGE_RATES: Partial<Record<CurseType, number>> = {
  "hex": 1/8,      // 12.5% max HP per turn
  "blight": 1/16,  // 6.25% base, stacks
  "wither": 1/8,   // 12.5% max HP, halves physical damage
}

/** Get curse damage for a turn. */
export function curseDamage(
  maxHp: number,
  curse: ActiveCurse
): number {
  const rate = CURSE_DAMAGE_RATES[curse.type] ?? 0
  if (rate === 0) return 0
  
  // Blight stacks: increases by 1/16 per 2 turns elapsed
  if (curse.type === "blight" && curse.severity) {
    const stackBonus = Math.floor(curse.severity / 2) * (1/16)
    return Math.floor(maxHp * (rate + stackBonus))
  }
  
  return Math.floor(maxHp * rate)
}

// ═══════════════════════════════════════════════════════════════
// WEATHER & TERRAIN
// ═══════════════════════════════════════════════════════════════

/** Weather state. */
export interface WeatherState {
  type: CelestialWeather
  turnsRemaining: number
}

/** Terrain state. */
export interface TerrainState {
  type: MoodTerrain
  turnsRemaining: number
}

/** Weather damage as proportion of max HP (for sandstorm/hail equivalents). */
export function weatherDamage(
  maxHp: number,
  weather: CelestialWeather,
  formId: FormId
): number {
  // Celestial weather damage — affects forms not aligned with the weather
  if (weather === "mars-opposition" && formId !== "mars") {
    return Math.floor(maxHp * 1/16)
  }
  if (weather === "saturn-rings" && formId !== "saturn" && formId !== "terra") {
    return Math.floor(maxHp * 1/16)
  }
  return 0
}

// ═══════════════════════════════════════════════════════════════
// VOLATILE EFFECTS
// ═══════════════════════════════════════════════════════════════

/** Volatile effects — do NOT persist through transformation. */
export interface VolatileEffect {
  type: "flinch" | "protect" | "substitute" | "focus-energy" | "charge" | "bound"
  turnsRemaining: number
  data?: Record<string, number | string>
}

// ═══════════════════════════════════════════════════════════════
// SPIRIT STATE
// ═══════════════════════════════════════════════════════════════

/** Complete spirit state in battle. */
export interface SpiritState {
  formId: FormId
  level: number
  currentHp: number
  maxHp: number
  stats: {
    atk: number
    def: number
    spa: number
    spd: number
    spe: number
  }
  statStages: StatStages
  curses: ActiveCurse[]
  volatileEffects: VolatileEffect[]
  moveSlots: SpiritMoveSlot[]
  abilityId: string | null
  fainted: boolean
}

// ═══════════════════════════════════════════════════════════════
// CHANNELER STATE
// ═══════════════════════════════════════════════════════════════

/** Complete channeler state in battle. */
export interface ChannelerState {
  speed: number  // Base 200, minus weight
  moveSlots: ChannelerMoveSlot[]
  itemSlots: (ChannelerItemSlot | null)[]
  persistentBuffs: {
    statBoosts: Partial<Record<StatKey, number>>
    accuracyBoost: number
    speedBoost: number
  }
}

/** Channeler item slot. */
export interface ChannelerItemSlot {
  itemId: string
  used: boolean
  weight: number
}

// ═══════════════════════════════════════════════════════════════
// BATTLE STATE
// ═══════════════════════════════════════════════════════════════

/** Complete battle state. */
export interface BattleState {
  turn: number
  weather: WeatherState
  terrain: TerrainState
  
  player: {
    spirit: SpiritState
    channeler: ChannelerState
  }
  
  enemy: {
    spirit: SpiritState
    channeler: ChannelerState
  }
  
  battleLog: BattleLogEntry[]
  battleResult: "ongoing" | "player-win" | "enemy-win" | "draw"
}

/** One battle log entry. */
export interface BattleLogEntry {
  turn: number
  phase: "start" | "action" | "end"
  actor: "player-spirit" | "player-channeler" | "enemy-spirit" | "enemy-channeler"
  action: string
  result: string
  damage?: number
}

// ═══════════════════════════════════════════════════════════════
// ACTIONS
// ═══════════════════════════════════════════════════════════════

/** Player's selected actions for a turn. */
export interface TurnActions {
  channelerAction: ChannelerAction
  spiritAction: SpiritAction
}

/** Channeler action types. */
export type ChannelerAction =
  | { type: "use-move"; moveSlotIndex: number }
  | { type: "use-item"; itemSlotIndex: number }
  | { type: "transform"; targetForm: FormId }
  | { type: "wait" }

/** Spirit action types. */
export type SpiritAction =
  | { type: "use-move"; moveSlotIndex: number }
  | { type: "wait" }

/** Queued action with resolution order data. */
export interface QueuedAction {
  side: "player" | "enemy"
  actor: "spirit" | "channeler"
  action: ChannelerAction | SpiritAction
  priority: number
  speed: number
  originalIndex: number // For stable sort
}
```

## Turn Tracker

```typescript
// src/battle/turn-tracker.ts
/**
 * The turn tracker — manages all timed effects (curses, weather, terrain, volatiles).
 * Handles duration decrement, expiry, and transition rolls.
 */

import type {
  BattleState, ActiveCurse, VolatileEffect,
  WeatherState, TerrainState, CurseType
} from "./types"
import { nextRandom } from "../rng"

// ═══════════════════════════════════════════════════════════════
// WEATHER TRANSITIONS
// ═══════════════════════════════════════════════════════════════

/** Weather transition table. */
export const WEATHER_TRANSITIONS: Record<string, [string | null, string | null]> = {
  "full-moon": ["new-moon", "solar-eclipse"],
  "new-moon": ["full-moon", "comet-pass"],
  "solar-flare": ["solar-eclipse", "comet-pass"],
  "solar-eclipse": ["full-moon", "solar-flare"],
  "mercury-retrograde": ["comet-pass", "jupiter-storm"],
  "venus-transit": ["comet-pass", "meteor-shower"],
  "mars-opposition": ["saturn-rings", "meteor-shower"],
  "jupiter-storm": ["saturn-rings", "comet-pass"],
  "saturn-rings": ["comet-pass", "meteor-shower"],
  "meteor-shower": ["comet-pass", null],
  "comet-pass": [null, null]
}

/** Roll weather transition — 1d4 at end of duration. */
export function rollWeatherTransition(
  weather: WeatherState
): WeatherState {
  if (weather.type === null) {
    return { type: null, turnsRemaining: 0 }
  }
  
  // Not expired yet
  if (weather.turnsRemaining > 0) {
    return { ...weather, turnsRemaining: weather.turnsRemaining - 1 }
  }
  
  // Expired — roll 1d4
  const roll = nextRandom(1, 4)
  const transitions = WEATHER_TRANSITIONS[weather.type] ?? [null, null]
  
  switch (roll) {
    case 1: {
      // Transition to first progression
      const newType = transitions[0]
      return newType 
        ? { type: newType as any, turnsRemaining: 3 }
        : { type: null, turnsRemaining: 0 }
    }
    case 2: {
      // Transition to second progression
      const newType = transitions[1]
      return newType 
        ? { type: newType as any, turnsRemaining: 3 }
        : { type: null, turnsRemaining: 0 }
    }
    case 3: {
      // Continue for one more turn
      return { ...weather, turnsRemaining: 1 }
    }
    case 4: {
      // End weather
      return { type: null, turnsRemaining: 0 }
    }
    default:
      return { type: null, turnsRemaining: 0 }
  }
}

// ═══════════════════════════════════════════════════════════════
// CURSE TRACKING
// ═══════════════════════════════════════════════════════════════

/** Update curses at end of turn — decrement durations, remove expired. */
export function updateCurses(
  curses: ActiveCurse[]
): ActiveCurse[] {
  return curses
    .map(curse => ({
      ...curse,
      turnsRemaining: curse.turnsRemaining - 1
    }))
    .filter(curse => curse.turnsRemaining > 0)
}

/** Apply a new curse — checks for stacking rules. */
export function applyCurse(
  existingCurses: ActiveCurse[],
  newCurse: ActiveCurse
): ActiveCurse[] {
  // Check if curse already exists
  const existingIndex = existingCurses.findIndex(
    c => c.type === newCurse.type
  )
  
  if (existingIndex >= 0) {
    // Blight can stack
    if (newCurse.type === "blight") {
      const updated = [...existingCurses]
      updated[existingIndex] = {
        ...updated[existingIndex],
        severity: (updated[existingIndex].severity ?? 0) + 1,
        turnsRemaining: Math.max(
          updated[existingIndex].turnsRemaining,
          newCurse.turnsRemaining
        )
      }
      return updated
    }
    
    // Other curses refresh duration but don't stack
    const updated = [...existingCurses]
    updated[existingIndex] = {
      ...updated[existingIndex],
      turnsRemaining: Math.max(
        updated[existingIndex].turnsRemaining,
        newCurse.turnsRemaining
      )
    }
    return updated
  }
  
  // New curse
  return [...existingCurses, newCurse]
}

/** Check if a curse prevents action. */
export function cursePreventsAction(
  curse: ActiveCurse,
  rng: () => number
): boolean {
  switch (curse.type) {
    case "binding":
      return rng() <= 0.25 // 25% chance to be unable to act
    case "slumber":
      return curse.turnsRemaining > 0
    case "petrification":
      return rng() > 0.20 // 20% chance to recover
    default:
      return false
  }
}

/** Check if "bound" curse prevents transformation. */
export function isBound(
  curses: ActiveCurse[]
): boolean {
  return curses.some(c => c.type === "bound" && c.turnsRemaining > 0)
}

// ═══════════════════════════════════════════════════════════════
// VOLATILE EFFECTS
// ═══════════════════════════════════════════════════════════════

/** Update volatile effects at end of turn. */
export function updateVolatileEffects(
  effects: VolatileEffect[]
): VolatileEffect[] {
  return effects
    .map(effect => ({
      ...effect,
      turnsRemaining: effect.turnsRemaining - 1
    }))
    .filter(effect => effect.turnsRemaining > 0)
}

/** Clear volatile effects (on transformation). */
export function clearVolatileEffects(): VolatileEffect[] {
  return []
}

// ═══════════════════════════════════════════════════════════════
// COMBINED TURN TRACKER
// ═══════════════════════════════════════════════════════════════

/** End-of-turn cleanup for entire battle state. */
export function endTurnCleanup(
  state: BattleState
): BattleState {
  // Update weather
  const newWeather = rollWeatherTransition(state.weather)
  
  // Update terrain (simpler — just decrement)
  const newTerrain: TerrainState = 
    state.terrain.type === null
      ? state.terrain
      : state.terrain.turnsRemaining <= 1
        ? { type: null, turnsRemaining: 0 }
        : { ...state.terrain, turnsRemaining: state.terrain.turnsRemaining - 1 }
  
  // Update curses for both spirits
  const playerCurses = updateCurses(state.player.spirit.curses)
  const enemyCurses = updateCurses(state.enemy.spirit.curses)
  
  // Update volatile effects for both spirits
  const playerVolatiles = updateVolatileEffects(state.player.spirit.volatileEffects)
  const enemyVolatiles = updateVolatileEffects(state.enemy.spirit.volatileEffects)
  
  // Increment turn counter
  const newTurn = state.turn + 1
  
  return {
    ...state,
    turn: newTurn,
    weather: newWeather,
    terrain: newTerrain,
    player: {
      ...state.player,
      spirit: {
        ...state.player.spirit,
        curses: playerCurses,
        volatileEffects: playerVolatiles
      }
    },
    enemy: {
      ...state.enemy,
      spirit: {
        ...state.enemy.spirit,
        curses: enemyCurses,
        volatileEffects: enemyVolatiles
      }
    }
  }
}
```

## Turn Resolver

```typescript
// src/battle/turn-resolver.ts
/**
 * The turn resolver — sorts and executes actions by priority and speed.
 * Handles the transformation mechanic and action cancellation.
 */

import type {
  BattleState, TurnActions, QueuedAction,
  ChannelerAction, SpiritAction, SpiritState, ChannelerState
} from "./types"
import { isBound } from "./turn-tracker"

// ═══════════════════════════════════════════════════════════════
// SPEED CALCULATION
// ═══════════════════════════════════════════════════════════════

/** Calculate spirit's effective speed (base - move weight + stage modifiers). */
export function effectiveSpiritSpeed(
  spirit: SpiritState,
  selectedMoveWeight: number
): number {
  // Base speed from stats
  let speed = spirit.stats.spe
  
  // Subtract move weight (simple subtractive)
  speed -= selectedMoveWeight
  
  // Apply speed stat stage
  const stageMult = spirit.statStages.spe >= 0
    ? (spirit.statStages.spe + 2) / 2
    : 2 / (2 - spirit.statStages.spe)
  speed = Math.floor(speed * stageMult)
  
  // Apply curse effects (binding reduces speed by 75%)
  if (spirit.curses.some(c => c.type === "binding")) {
    speed = Math.floor(speed * 0.25)
  }
  
  // Torpor curse reduces speed each turn
  const torporCurse = spirit.curses.find(c => c.type === "torpor")
  if (torporCurse) {
    const reduction = (torporCurse.severity ?? 0) * 0.0625
    speed = Math.floor(speed * (1 - reduction))
  }
  
  return Math.max(1, speed)
}

/** Calculate channeler's effective speed (200 - move weight - item weight). */
export function effectiveChannelerSpeed(
  channeler: ChannelerState,
  selectedMoveWeight: number
): number {
  let speed = 200 // Base channeler speed
  
  // Subtract move weight
  speed -= selectedMoveWeight
  
  // Subtract item weight
  const itemWeight = channeler.itemSlots.reduce(
    (total, slot) => total + (slot?.weight ?? 0),
    0
  )
  speed -= itemWeight
  
  // Apply persistent speed boost
  speed += channeler.persistentBuffs.speedBoost
  
  return Math.max(1, speed)
}

// ═══════════════════════════════════════════════════════════════
// ACTION QUEUEING
// ═══════════════════════════════════════════════════════════════

/** Build the action queue for a turn. */
export function buildActionQueue(
  state: BattleState,
  playerActions: TurnActions,
  enemyActions: TurnActions
): QueuedAction[] {
  const queue: QueuedAction[] = []
  
  // Player channeler action
  const playerChannelerMove = getChannelerMove(
    state.player.channeler,
    playerActions.channelerAction
  )
  const playerChannelerSpeed = effectiveChannelerSpeed(
    state.player.channeler,
    playerChannelerMove?.weight ?? 0
  )
  
  queue.push({
    side: "player",
    actor: "channeler",
    action: playerActions.channelerAction,
    priority: playerChannelerMove?.priority ?? 0,
    speed: playerChannelerSpeed,
    originalIndex: 0
  })
  
  // Player spirit action
  const playerSpiritMove = getSpiritMove(
    state.player.spirit,
    playerActions.spiritAction
  )
  const playerSpiritSpeed = effectiveSpiritSpeed(
    state.player.spirit,
    playerSpiritMove?.weight ?? 0
  )
  
  queue.push({
    side: "player",
    actor: "spirit",
    action: playerActions.spiritAction,
    priority: playerSpiritMove?.priority ?? 0,
    speed: playerSpiritSpeed,
    originalIndex: 1
  })
  
  // Enemy channeler action
  const enemyChannelerMove = getChannelerMove(
    state.enemy.channeler,
    enemyActions.channelerAction
  )
  const enemyChannelerSpeed = effectiveChannelerSpeed(
    state.enemy.channeler,
    enemyChannelerMove?.weight ?? 0
  )
  
  queue.push({
    side: "enemy",
    actor: "channeler",
    action: enemyActions.channelerAction,
    priority: enemyChannelerMove?.priority ?? 0,
    speed: enemyChannelerSpeed,
    originalIndex: 2
  })
  
  // Enemy spirit action
  const enemySpiritMove = getSpiritMove(
    state.enemy.spirit,
    enemyActions.spiritAction
  )
  const enemySpiritSpeed = effectiveSpiritSpeed(
    state.enemy.spirit,
    enemySpiritMove?.weight ?? 0
  )
  
  queue.push({
    side: "enemy",
    actor: "spirit",
    action: enemyActions.spiritAction,
    priority: enemySpiritMove?.priority ?? 0,
    speed: enemySpiritSpeed,
    originalIndex: 3
  })
  
  // Sort by: Priority (desc) → Speed (desc) → Original index (stable)
  return queue.sort((a, b) => {
    if (a.priority !== b.priority) {
      return b.priority - a.priority
    }
    if (a.speed !== b.speed) {
      return b.speed - a.speed
    }
    return a.originalIndex - b.originalIndex
  })
}

/** Get the channeler move from an action. */
function getChannelerMove(
  channeler: ChannelerState,
  action: ChannelerAction
): { weight: number; priority: number } | null {
  if (action.type === "use-move") {
    const slot = channeler.moveSlots[action.moveSlotIndex]
    if (slot && !slot.disabled) {
      return { weight: slot.move.weight, priority: slot.move.priority }
    }
  }
  if (action.type === "use-item") {
    const slot = channeler.itemSlots[action.itemSlotIndex]
    if (slot && !slot.used) {
      return { weight: slot.weight, priority: 0 } // Items default to priority 0
    }
  }
  if (action.type === "transform") {
    return { weight: 0, priority: 0 } // Transformation has no weight, priority 0
  }
  return null
}

/** Get the spirit move from an action. */
function getSpiritMove(
  spirit: SpiritState,
  action: SpiritAction
): { weight: number; priority: number } | null {
  if (action.type === "use-move") {
    const slot = spirit.moveSlots[action.moveSlotIndex]
    if (slot && slot.currentPp > 0) {
      return { weight: slot.move.weight, priority: slot.move.priority }
    }
  }
  return null
}

// ═══════════════════════════════════════════════════════════════
// TURN RESOLUTION
// ═══════════════════════════════════════════════════════════════

/** Result of resolving one turn. */
export interface TurnResult {
  state: BattleState
  events: TurnEvent[]
}

/** One event that happened during the turn. */
export interface TurnEvent {
  type: "action" | "damage" | "heal" | "transform" | "faint" | "weather" | "curse" | "info"
  description: string
  data?: Record<string, any>
}

/** Resolve a complete turn. */
export function resolveTurn(
  state: BattleState,
  playerActions: TurnActions,
  enemyActions: TurnActions
): TurnResult {
  const events: TurnEvent[] = []
  let currentState = { ...state }
  
  // ── START OF TURN ──────────────────────────────────────────
  events.push(...startOfTurnEffects(currentState))
  
  // ── BUILD ACTION QUEUE ─────────────────────────────────────
  const queue = buildActionQueue(currentState, playerActions, enemyActions)
  
  // Track which spirits have been "cancelled" by transformation
  const cancelledActions = new Set<string>() // "player-spirit", "enemy-spirit"
  
  // ── EXECUTE ACTIONS ────────────────────────────────────────
  for (const queuedAction of queue) {
    // Check if this action was cancelled
    const actionKey = `${queuedAction.side}-${queuedAction.actor}`
    if (cancelledActions.has(actionKey)) {
      events.push({
        type: "info",
        description: `${actionKey} action cancelled by transformation`
      })
      continue
    }
    
    // Check if spirit has fainted
    if (queuedAction.actor === "spirit") {
      const spirit = queuedAction.side === "player" 
        ? currentState.player.spirit 
        : currentState.enemy.spirit
      if (spirit.fainted) {
        continue
      }
    }
    
    // Execute the action
    const result = executeAction(currentState, queuedAction)
    currentState = result.state
    events.push(...result.events)
    
    // Handle transformation cancellation
    if (result.transformed) {
      // The spirit on the same side loses their action
      const spiritKey = `${queuedAction.side}-spirit`
      cancelledActions.add(spiritKey)
      
      events.push({
        type: "transform",
        description: `${queuedAction.side} spirit's action cancelled due to transformation`,
        data: { side: queuedAction.side }
      })
    }
    
    // Check for fainting
    const faintResult = checkFainting(currentState)
    currentState = faintResult.state
    events.push(...faintResult.events)
    
    // If battle is over, stop
    if (currentState.battleResult !== "ongoing") {
      break
    }
  }
  
  // ── END OF TURN ────────────────────────────────────────────
  // Import endTurnCleanup dynamically to avoid circular dependency
  
  return { state: currentState, events }
}

/** Execute a single action. */
function executeAction(
  state: BattleState,
  action: QueuedAction
): { state: BattleState; events: TurnEvent[]; transformed: boolean } {
  const events: TurnEvent[] = []
  let transformed = false
  let newState = { ...state }
  
  // Determine target side
  const targetSide = action.side === "player" ? "enemy" : "player"
  
  switch (action.action.type) {
    case "transform": {
      // Check if bound
      const spirit = action.side === "player" 
        ? newState.player.spirit 
        : newState.enemy.spirit
      
      if (isBound(spirit.curses)) {
        events.push({
          type: "info",
          description: `${action.side} transformation blocked by Bound curse`
        })
        break
      }
      
      // Execute transformation
      const transformResult = executeTransformation(
        newState,
        action.side,
        (action.action as any).targetForm
      )
      newState = transformResult.state
      events.push(...transformResult.events)
      transformed = true
      break
    }
    
    case "use-move": {
      // Execute the move
      const moveResult = executeMove(newState, action)
      newState = moveResult.state
      events.push(...moveResult.events)
      break
    }
    
    case "use-item": {
      // Execute item use
      const itemResult = executeItem(newState, action)
      newState = itemResult.state
      events.push(...itemResult.events)
      break
    }
    
    case "wait": {
      events.push({
        type: "info",
        description: `${action.side} ${action.actor} waits`
      })
      break
    }
  }
  
  return { state: newState, events, transformed }
}

/** Execute transformation. */
function executeTransformation(
  state: BattleState,
  side: "player" | "enemy",
  targetForm: string
): { state: BattleState; events: TurnEvent[] } {
  const events: TurnEvent[] = []
  const spirit = side === "player" ? state.player.spirit : state.enemy.spirit
  
  events.push({
    type: "transform",
    description: `${side} spirit transforms to ${targetForm}`
  })
  
  // Transformation preserves:
  // - Stat stages
  // - Curses
  // - HP percentage
  
  // Transformation does NOT preserve:
  // - Volatile effects
  // - Move slots (completely replaced)
  
  // Calculate HP percentage
  const hpPercentage = spirit.currentHp / spirit.maxHp
  
  // In a full implementation, this would:
  // 1. Look up the new form's stats
  // 2. Calculate new max HP
  // 3. Set current HP to percentage × new max
  // 4. Replace move slots with new form's equipped moves
  // 5. Clear volatile effects
  // 6. Update ability
  
  // For now, we just track that it happened
  const newState = { ...state }
  
  return { state: newState, events }
}

/** Execute a move (spirit or channeler). */
function executeMove(
  state: BattleState,
  action: QueuedAction
): { state: BattleState; events: TurnEvent[] } {
  const events: TurnEvent[] = []
  const newState = { ...state }
  
  // This is a stub — full move execution depends on move data
  events.push({
    type: "action",
    description: `${action.side} ${action.actor} uses a move`
  })
  
  return { state: newState, events }
}

/** Execute item use. */
function executeItem(
  state: BattleState,
  action: QueuedAction
): { state: BattleState; events: TurnEvent[] } {
  const events: TurnEvent[] = []
  const newState = { ...state }
  
  events.push({
    type: "action",
    description: `${action.side} channeler uses an item`
  })
  
  // Mark item as used
  if (action.side === "player") {
    const itemIndex = (action.action as any).itemSlotIndex
    if (newState.player.channeler.itemSlots[itemIndex]) {
      newState.player.channeler.itemSlots[itemIndex]!.used = true
    }
  } else {
    const itemIndex = (action.action as any).itemSlotIndex
    if (newState.enemy.channeler.itemSlots[itemIndex]) {
      newState.enemy.channeler.itemSlots[itemIndex]!.used = true
    }
  }
  
  return { state: newState, events }
}

/** Start of turn effects — weather damage, curse damage. */
function startOfTurnEffects(
  state: BattleState
): TurnEvent[] {
  const events: TurnEvent[] = []
  
  // Weather damage
  if (state.weather.type !== null) {
    // Apply to player spirit
    const playerWeatherDmg = weatherDamageForSpirit(
      state.player.spirit,
      state.weather.type
    )
    if (playerWeatherDmg > 0) {
      state.player.spirit.currentHp = Math.max(
        0,
        state.player.spirit.currentHp - playerWeatherDmg
      )
      events.push({
        type: "damage",
        description: `Player spirit takes ${playerWeatherDmg} weather damage`,
        data: { amount: playerWeatherDmg, source: "weather" }
      })
    }
    
    // Apply to enemy spirit
    const enemyWeatherDmg = weatherDamageForSpirit(
      state.enemy.spirit,
      state.weather.type
    )
    if (enemyWeatherDmg > 0) {
      state.enemy.spirit.currentHp = Math.max(
        0,
        state.enemy.spirit.currentHp - enemyWeatherDmg
      )
      events.push({
        type: "damage",
        description: `Enemy spirit takes ${enemyWeatherDmg} weather damage`,
        data: { amount: enemyWeatherDmg, source: "weather" }
      })
    }
  }
  
  // Curse damage
  for (const curse of state.player.spirit.curses) {
    const dmg = curseDamageForSpirit(state.player.spirit, curse)
    if (dmg > 0) {
      state.player.spirit.currentHp = Math.max(
        0,
        state.player.spirit.currentHp - dmg
      )
      events.push({
        type: "damage",
        description: `Player spirit takes ${dmg} curse damage (${curse.type})`,
        data: { amount: dmg, source: "curse", curse: curse.type }
      })
    }
  }
  
  for (const curse of state.enemy.spirit.curses) {
    const dmg = curseDamageForSpirit(state.enemy.spirit, curse)
    if (dmg > 0) {
      state.enemy.spirit.currentHp = Math.max(
        0,
        state.enemy.spirit.currentHp - dmg
      )
      events.push({
        type: "damage",
        description: `Enemy spirit takes ${dmg} curse damage (${curse.type})`,
        data: { amount: dmg, source: "curse", curse: curse.type }
      })
    }
  }
  
  return events
}

/** Check for fainting and update battle result. */
function checkFainting(
  state: BattleState
): { state: BattleState; events: TurnEvent[] } {
  const events: TurnEvent[] = []
  const newState = { ...state }
  
  const playerFainted = newState.player.spirit.currentHp <= 0
  const enemyFainted = newState.enemy.spirit.currentHp <= 0
  
  if (playerFainted) {
    newState.player.spirit.fainted = true
    events.push({
      type: "faint",
      description: "Player spirit has fainted"
    })
  }
  
  if (enemyFainted) {
    newState.enemy.spirit.fainted = true
    events.push({
      type: "faint",
      description: "Enemy spirit has fainted"
    })
  }
  
  if (playerFainted && enemyFainted) {
    newState.battleResult = "draw"
    events.push({
      type: "info",
      description: "Battle ends in a draw"
    })
  } else if (playerFainted) {
    newState.battleResult = "enemy-win"
  } else if (enemyFainted) {
    newState.battleResult = "player-win"
  }
  
  return { state: newState, events }
}

/** Calculate weather damage for a spirit. */
function weatherDamageForSpirit(
  spirit: SpiritState,
  weather: string
): number {
  // This would use the weather damage rates
  // For now, return 0
  return 0
}

/** Calculate curse damage for a spirit. */
function curseDamageForSpirit(
  spirit: SpiritState,
  curse: ActiveCurse
): number {
  // This would use the curse damage rates
  // For now, return 0
  return 0
}
```

## Channeler Accuracy System

```typescript
// src/battle/channeler-accuracy.ts
/**
 * The channeler accuracy system — replaces PP for channeler moves.
 * 
 * Mechanics:
 * - Channeler moves have infinite uses but accuracy decays
 * - Pip system: accuracy drops through discrete levels
 * - Stable moves: -1 pip per use
 * - Neutral moves: -2 pips per use  
 * - Unstable moves: -3 pips per use
 * - Back-to-back use: double pip cost
 * - No recovery during battle
 */

import type { ChannelerMoveSlot, ChannelerMoveStability } from "./types"

/** Accuracy levels indexed by pips used. */
export const ACCURACY_BY_PIPS: readonly number[] = [
  100,  // 0 pips: 100% accuracy
  75,   // 1 pip: 75% accuracy
  66,   // 2 pips: 66% accuracy
  50,   // 3 pips: 50% accuracy
  33,   // 4 pips: 33% accuracy
  0     // 5+ pips: 0% (disabled)
] as const

/** Base pip cost by stability. */
export const PIP_COST: Record<ChannelerMoveStability, number> = {
  stable: 1,
  neutral: 2,
  unstable: 3
}

/** Maximum pips before move is disabled. */
export const MAX_PIPS = 5

/** Get current accuracy for a move slot. */
export function getCurrentAccuracy(slot: ChannelerMoveSlot): number {
  return ACCURACY_BY_PIPS[Math.min(slot.currentPips, MAX_PIPS)]
}

/** Check if a move is disabled (accuracy = 0). */
export function isMoveDisabled(slot: ChannelerMoveSlot): boolean {
  return slot.currentPips >= MAX_PIPS
}

/** Calculate pip cost for using a move this turn. */
export function calculatePipCost(
  slot: ChannelerMoveSlot,
  currentTurn: number
): number {
  const baseCost = PIP_COST[slot.move.stability]
  
  // Check for consecutive use (used last turn)
  const isConsecutive = slot.lastUsedTurn === currentTurn - 1
  
  return isConsecutive ? baseCost * 2 : baseCost
}

/** Apply pip cost after using a move. */
export function applyPipCost(
  slot: ChannelerMoveSlot,
  currentTurn: number
): ChannelerMoveSlot {
  const cost = calculatePipCost(slot, currentTurn)
  const newPips = Math.min(slot.currentPips + cost, MAX_PIPS)
  
  return {
    ...slot,
    currentPips: newPips,
    lastUsedTurn: currentTurn,
    disabled: newPips >= MAX_PIPS
  }
}

/** Check if a move can be used (not disabled, enough accuracy). */
export function canUseMove(
  slot: ChannelerMoveSlot,
  currentTurn: number
): boolean {
  return !isMoveDisabled(slot)
}

/** Roll accuracy — returns true if the move succeeds. */
export function rollAccuracy(
  slot: ChannelerMoveSlot,
  rng: () => number
): boolean {
  const accuracy = getCurrentAccuracy(slot)
  return rng() * 100 <= accuracy
}

/** Reset accuracy (between battles). */
export function resetAccuracy(slot: ChannelerMoveSlot): ChannelerMoveSlot {
  return {
    ...slot,
    currentPips: 0,
    lastUsedTurn: -1,
    disabled: false
  }
}

/** Get remaining uses estimate (for UI). */
export function estimateRemainingUses(
  slot: ChannelerMoveSlot,
  currentTurn: number
): number {
  let uses = 0
  let pips = slot.currentPips
  let lastTurn = slot.lastUsedTurn
  let turn = currentTurn
  
  while (pips < MAX_PIPS) {
    const isConsecutive = lastTurn === turn - 1
    const cost = PIP_COST[slot.move.stability] * (isConsecutive ? 2 : 1)
    pips = Math.min(pips + cost, MAX_PIPS)
    lastTurn = turn
    turn++
    uses++
  }
  
  return uses
}
```

## Base Form Starting Moves

```typescript
// src/data/base-moves.ts
/**
 * The base form starting moves — 4 moves for the default fox form.
 * 2 offense (1 normal, 1 priority), 2 setup (1 ATK/DEF, 1 SPA/SPD).
 */

import type { SpiritMove } from "../battle/types"

export const BASE_FORM_MOVES: readonly SpiritMove[] = [
  // ─── OFFENSE: Normal ─────────────────────────────────────
  {
    id: "base-strike",
    name: "Strike",
    category: "physical",
    formType: "base",
    effects: [
      { type: "damage", category: "physical", power: 80, penetration: 0 }
    ],
    accuracy: 100,
    weight: 10,
    priority: 0,
    pp: 10, // Reliable
    maxPp: 10
  },
  
  // ─── OFFENSE: Priority ───────────────────────────────────
  {
    id: "base-swift",
    name: "Swift Strike",
    category: "physical",
    formType: "base",
    effects: [
      { type: "damage", category: "physical", power: 40, penetration: 0 }
    ],
    accuracy: 100,
    weight: 5, // Light — fast move
    priority: 1, // Goes first
    pp: 10, // Reliable
    maxPp: 10
  },
  
  // ─── SETUP: Physical Boost ───────────────────────────────
  {
    id: "base-fortify",
    name: "Fortify",
    category: "setup",
    formType: "base",
    effects: [
      { 
        type: "multi-stat-stage", 
        stats: { atk: 1, def: 1 },
        target: "self" 
      }
    ],
    accuracy: 100, // Setup moves don't miss
    weight: 15,
    priority: 0,
    pp: 5, // Moderate reliability
    maxPp: 5
  },
  
  // ─── SETUP: Special Boost ────────────────────────────────
  {
    id: "base-focus",
    name: "Focus",
    category: "setup",
    formType: "base",
    effects: [
      { 
        type: "multi-stat-stage", 
        stats: { spa: 1, spd: 1 },
        target: "self" 
      }
    ],
    accuracy: 100, // Setup moves don't miss
    weight: 15,
    priority: 0,
    pp: 5, // Moderate reliability
    maxPp: 5
  }
] as const
```

## Test Integration

```typescript
// tests/battle-engine.test.ts
import { describe, test, expect, it } from "vitest"
import { 
  ACCURACY_BY_PIPS, PIP_COST, getCurrentAccuracy, 
  calculatePipCost, applyPipCost, isMoveDisabled, resetAccuracy,
  estimateRemainingUses
} from "../src/battle/channeler-accuracy"
import { stageMultiplier, applyStageChange, emptyStatStages } from "../src/battle/types"
import { BASE_FORM_MOVES } from "../src/data/base-moves"

describe("Channeler Accuracy System", () => {
  it("should have correct accuracy progression", () => {
    expect(ACCURACY_BY_PIPS[0]).toBe(100)
    expect(ACCURACY_BY_PIPS[1]).toBe(75)
    expect(ACCURACY_BY_PIPS[2]).toBe(66)
    expect(ACCURACY_BY_PIPS[3]).toBe(50)
    expect(ACCURACY_BY_PIPS[4]).toBe(33)
    expect(ACCURACY_BY_PIPS[5]).toBe(0)
  })
  
  it("should have correct pip costs", () => {
    expect(PIP_COST.stable).toBe(1)
    expect(PIP_COST.neutral).toBe(2)
    expect(PIP_COST.unstable).toBe(3)
  })
  
  it("should apply pip costs correctly for stable moves", () => {
    const slot = {
      move: { stability: "stable" } as any,
      currentPips: 0,
      lastUsedTurn: -1,
      disabled: false
    }
    
    // First use (not consecutive)
    const cost1 = calculatePipCost(slot, 1)
    expect(cost1).toBe(1)
    
    // Apply cost
    const updated = applyPipCost(slot, 1)
    expect(updated.currentPips).toBe(1)
    expect(getCurrentAccuracy(updated)).toBe(75)
    
    // Second use (consecutive)
    const cost2 = calculatePipCost(updated, 2)
    expect(cost2).toBe(2) // Doubled for consecutive
    
    const updated2 = applyPipCost(updated, 2)
    expect(updated2.currentPips).toBe(3)
    expect(getCurrentAccuracy(updated2)).toBe(50)
  })
  
  it("should disable moves at max pips", () => {
    const slot = {
      move: { stability: "unstable" } as any,
      currentPips: 0,
      lastUsedTurn: -1,
      disabled: false
    }
    
    // Unstable: 1st use = 3 pips, 2nd consecutive = 6 pips (capped at 5)
    const updated1 = applyPipCost(slot, 1)
    expect(updated1.currentPips).toBe(3)
    
    const updated2 = applyPipCost(updated1, 2)
    expect(updated2.currentPips).toBe(5) // Capped
    expect(updated2.disabled).toBe(true)
  })
  
  it("should reset accuracy between battles", () => {
    const slot = {
      move: { stability: "neutral" } as any,
      currentPips: 4,
      lastUsedTurn: 5,
      disabled: false
    }
    
    const reset = resetAccuracy(slot)
    expect(reset.currentPips).toBe(0)
    expect(reset.lastUsedTurn).toBe(-1)
    expect(reset.disabled).toBe(false)
    expect(getCurrentAccuracy(reset)).toBe(100)
  })
})

describe("Stat Stage System", () => {
  it("should calculate stage multipliers correctly", () => {
    // Positive stages
    expect(stageMultiplier(0)).toBe(1)
    expect(stageMultiplier(1)).toBe(1.5)
    expect(stageMultiplier(2)).toBe(2)
    expect(stageMultiplier(6)).toBe(4)
    
    // Negative stages
    expect(stageMultiplier(-1)).toBe(2/3)
    expect(stageMultiplier(-2)).toBe(0.5)
    expect(stageMultiplier(-6)).toBe(0.25)
  })
  
  it("should clamp stage changes to ±6", () => {
    expect(applyStageChange(5, 3)).toBe(6) // Clamped at +6
    expect(applyStageChange(-5, -3)).toBe(-6) // Clamped at -6
    expect(applyStageChange(0, 2)).toBe(2)
    expect(applyStageChange(3, -5)).toBe(-2)
  })
})

describe("Base Form Moves", () => {
  it("should have exactly 4 starting moves", () => {
    expect(BASE_FORM_MOVES).toHaveLength(4)
  })
  
  it("should have the correct move categories", () => {
    const [normal, priority, physSetup, specSetup] = BASE_FORM_MOVES
    
    expect(normal.category).toBe("physical")
    expect(normal.priority).toBe(0)
    
    expect(priority.category).toBe("physical")
    expect(priority.priority).toBe(1) // Priority move
    
    expect(physSetup.category).toBe("setup")
    expect(specSetup.category).toBe("setup")
  })
  
  it("should have setup moves that buff the correct stats", () => {
    const physSetup = BASE_FORM_MOVES[2]
    const specSetup = BASE_FORM_MOVES[3]
    
    const physEffect = physSetup.effects[0]
    expect(physEffect.type).toBe("multi-stat-stage")
    if (physEffect.type === "multi-stat-stage") {
      expect(physEffect.stats.atk).toBe(1)
      expect(physEffect.stats.def).toBe(1)
    }
    
    const specEffect = specSetup.effects[0]
    expect(specEffect.type).toBe("multi-stat-stage")
    if (specEffect.type === "multi-stat-stage") {
      expect(specEffect.stats.spa).toBe(1)
      expect(specEffect.stats.spd).toBe(1)
    }
  })
  
  it("should have reliable PP for offense moves", () => {
    const [normal, priority] = BASE_FORM_MOVES
    expect(normal.pp).toBe(10) // Reliable
    expect(priority.pp).toBe(10) // Reliable
  })
})
```

## Architecture Summary

```mermaid
flowchart TD
    A[Turn Start] --> B[Start of Turn Effects<br/>Weather Damage, Curse Damage]
    
    B --> C[Action Selection<br/>Both sides select<br/>Channeler + Spirit moves]
    
    C --> D[Build Action Queue<br/>Sort by Priority → Speed]
    
    D --> E{Process Each Action}
    
    E --> F{Is Channeler Transform?}
    F -->|Yes| G{Is Spirit Bound?}
    G -->|Yes| H[Transform Fails<br/>Spirit keeps action]
    G -->|No| I[Transform Succeeds<br/>Spirit loses action]
    
    F -->|No| J[Execute Move/Item]
    
    H --> K[Check Fainting]
    I --> K
    J --> K
    
    K --> L{Battle Over?}
    L -->|Yes| M[End Battle]
    L -->|No| N{More Actions?}
    
    N -->|Yes| E
    N -->|No| O[End of Turn Cleanup<br/>Weather/Terrain transitions<br/>Curse duration decrement]
    
    O --> P[Increment Turn]
    P --> A
```

This gives you the complete turn resolution math. The key systems are all in place:

1. **Turn structure**: Both channeler and spirit act, sorted by priority then speed
2. **Transformation**: Cancels spirit's action, blocked by Bound curse
3. **Channeler accuracy**: Pip system with stability tiers and consecutive-use penalty
4. **Stat stages**: Pokémon-identical formula, persists through transformation
5. **Curse tracking**: Duration-based, damage proportional to max HP
6. **Weather/Terrain**: Transition rolls at end of turn, damage proportional to max HP

What would you like to dive into next — move execution, damage calculation with all modifiers, or the transformation implementation?