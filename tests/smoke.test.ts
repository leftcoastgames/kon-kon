/**
 * The harness canary.
 * Produces: proof the /tests wiring, the relative imports, and the runner itself work.
 * Consumes: axis (core/input).
 */
import { describe, it, expect } from "vitest"
import { axis } from "../src/core/input"

describe("axis", () => {
  it("returns -1 when only the negative direction is held", () => {
    expect(axis(true, false)).toBe(-1)
  })
  it("returns 0 when nothing is held", () => {
    expect(axis(false, false)).toBe(0)
  })
  it("returns 1 when only the positive direction is held", () => {
    expect(axis(false, true)).toBe(1)
  })
})