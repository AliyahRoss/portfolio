// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { expect, test } from "vitest"
import { catchUp, ease, limit, mix, wrap, writeNumber } from "./numbers"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

test("keeps a number inside its range", () => {
	expect(limit(5, 1, 10)).toBe(5)
	expect(limit(-3, 1, 10)).toBe(1)
	expect(limit(12, 1, 10)).toBe(10)
})

test("eases from 0 to 1, and stays there", () => {
	expect(ease(2, 4, 1)).toBe(0)
	expect(ease(2, 4, 3)).toBeCloseTo(0.5)
	expect(ease(2, 4, 9)).toBe(1)
})

test("finds a number in between", () => {
	expect(mix(10, 20, 0.25)).toBe(12.5)
})

test("catches up equally far in one long step and in two short ones", () => {
	const rest = (1 - catchUp(3, 0.1)) ** 2
	expect(1 - catchUp(3, 0.2)).toBeCloseTo(rest)
})

test("starts over at the end of a range, in both directions", () => {
	expect(wrap(12, 10)).toBe(2)
	expect(wrap(-3, 10)).toBe(7)
})

test("writes long numbers with commas", () => {
	expect(writeNumber(1250)).toBe("1,250")
})
