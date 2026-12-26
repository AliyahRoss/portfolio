// *********************************************************************************************************************
// Imports *************************************************************************************************************
// *********************************************************************************************************************

import { describe, expect, test } from "vitest"
import { newBoardState, pressButton, reset, runStep, type BoardState } from "./boardProgram"

// *********************************************************************************************************************
// Tests ***************************************************************************************************************
// *********************************************************************************************************************

const firstState = newBoardState()

describe("the lights", () => {
	test("green switches eight times a second", () => {
		const seen = [1, 2, 3, 4].map((steps) => run(firstState, steps).lights.green)
		expect(seen).toEqual([true, false, true, false])
	})

	test("yellow handles its five requests, one second each, and then rests", () => {
		expect(run(firstState, 39).lights.yellow).toBe(true)
		expect(run(firstState, 40).lights.yellow).toBe(false)
		expect(run(firstState, 80).lights.yellow).toBe(false)
	})

	test("blue and the long job behind red take turns", () => {
		expect(run(firstState, 7).lights).toMatchObject({ blue: true, red: false })
		expect(run(firstState, 20).lights).toMatchObject({ blue: false, red: false })
		expect(run(firstState, 48).lights).toMatchObject({ blue: true, red: true })
		expect(run(firstState, 96).lights).toMatchObject({ blue: true, red: false })
	})
})

describe("the buttons", () => {
	const quiet = run(firstState, 60)

	test("1 turns red on and switches yellow", () => {
		const pressed = pressButton({ ...quiet, lights: { ...quiet.lights, red: false } }, 1)
		expect(pressed.lights).toMatchObject({ red: true, yellow: true })
		expect(run(pressed, 5).lights.yellow).toBe(true)
		expect(pressButton(pressed, 1).lights).toMatchObject({ red: true, yellow: false })
	})

	test("2 turns red off and lights yellow for one second", () => {
		const pressed = pressButton(quiet, 2)
		expect(pressed.lights.red).toBe(false)
		expect(run(pressed, 1).lights.yellow).toBe(true)
		expect(run(pressed, 8).lights.yellow).toBe(true)
		expect(run(pressed, 9).lights.yellow).toBe(false)
	})

	test("4 stops green and 3 starts it again", () => {
		const stopped = pressButton(quiet, 4)
		expect(run(stopped, 1).lights.green).toBe(run(stopped, 2).lights.green)
		const started = pressButton(stopped, 3)
		expect(run(started, 1).lights.green).not.toBe(run(started, 2).lights.green)
	})

	test("1 and 2 leave red alone for a while", () => {
		const late = run(firstState, 47)
		expect(run(pressButton(late, 1), 30).lights.red).toBe(true)
		expect(run(pressButton(late, 2), 30).lights.red).toBe(false)
	})

	test("the notes say what is about to change", () => {
		expect(pressButton(quiet, 1).note).toContain("Red and yellow turn on")
		expect(pressButton(pressButton(quiet, 1), 1).note).toContain("yellow turns off")
		expect(pressButton(pressButton(quiet, 4), 4).note).toContain("already stopped")
	})

	test.each([1, 2, 3, 4, 5, 6])("%i says what it does", (button) => {
		expect(pressButton(firstState, button).note).not.toBe("")
	})

	test("the reset switch starts everything over", () => {
		expect(reset()).toMatchObject({ isBlinking: true, lights: firstState.lights, step: 0 })
	})
})

// *********************************************************************************************************************
// Internal functions **************************************************************************************************
// *********************************************************************************************************************

/**
 * @param state - The board
 * @param steps - How many steps
 * @returns The board after that
 */
function run(state: BoardState, steps: number) {
	let next = state
	for (let step = 0; step < steps; step++) next = runStep(next)
	return next
}
